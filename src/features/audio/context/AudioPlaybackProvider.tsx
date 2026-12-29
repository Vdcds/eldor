import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import {
  setAudioModeAsync,
  useAudioPlayer,
  useAudioPlayerStatus,
} from 'expo-audio';
import { recordAudioPosition } from '@/services/localLibrary';
import {
  nextAudioSpeed,
  type SleepTimerMode,
  type SleepTimerPreset,
} from '../utils/audioFormatting';

export type ActiveAudioTrack = {
  itemId: string;
  source: string;
  title: string;
  author: string;
  coverUri?: string;
  resumeAt: number;
};

type PlaybackStatus = {
  isLoaded: boolean;
  playing: boolean;
  currentTime: number;
  duration: number;
};

export type SleepTimerState = {
  mode: SleepTimerMode;
  preset: SleepTimerPreset;
  remainingSeconds: number;
};

type AudioPlaybackContextValue = {
  track: ActiveAudioTrack | null;
  status: PlaybackStatus;
  speed: number;
  sleepTimer: SleepTimerState;
  modeError: string;
  openTrack: (next: ActiveAudioTrack) => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  skip: (deltaSeconds: number) => void;
  setSpeed: (next: number) => void;
  cycleSpeed: () => void;
  setSleepTimer: (preset: SleepTimerPreset) => void;
  stop: () => void;
};

const emptyStatus: PlaybackStatus = {
  isLoaded: false,
  playing: false,
  currentTime: 0,
  duration: 0,
};

const emptySleepTimer: SleepTimerState = {
  mode: 'off',
  preset: 'off',
  remainingSeconds: 0,
};

const AudioPlaybackContext = createContext<AudioPlaybackContextValue | null>(
  null,
);

type Controls = {
  togglePlay: () => void;
  pause: () => void;
  seekTo: (seconds: number) => void;
  skip: (deltaSeconds: number) => void;
  setSpeed: (next: number) => void;
  flush: () => void;
};

function ActiveAudioEngine({
  track,
  speed,
  controlsRef,
  onStatus,
  onModeError,
}: {
  track: ActiveAudioTrack;
  speed: number;
  controlsRef: React.MutableRefObject<Controls | null>;
  onStatus: (status: PlaybackStatus) => void;
  onModeError: (message: string) => void;
}) {
  const player = useAudioPlayer(track.source, { updateInterval: 500 });
  const status = useAudioPlayerStatus(player);
  const restored = useRef(false);
  const current = useRef(0);
  const duration = Number.isFinite(status.duration) ? status.duration : 0;

  useEffect(() => {
    current.current = status.currentTime;
    onStatus({
      isLoaded: status.isLoaded,
      playing: status.playing,
      currentTime: status.currentTime,
      duration,
    });
  }, [
    duration,
    onStatus,
    status.currentTime,
    status.isLoaded,
    status.playing,
  ]);

  useEffect(() => {
    controlsRef.current = {
      togglePlay: () => {
        if (player.playing) player.pause();
        else player.play();
      },
      pause: () => {
        player.pause();
        if (restored.current)
          void recordAudioPosition(track.itemId, current.current, true);
      },
      seekTo: (seconds) => {
        const clamped = Math.max(
          0,
          duration > 0 ? Math.min(duration, seconds) : seconds,
        );
        void player.seekTo(clamped);
        void recordAudioPosition(track.itemId, clamped, true);
      },
      skip: (delta) => {
        const next = Math.max(
          0,
          duration > 0
            ? Math.min(duration, current.current + delta)
            : current.current + delta,
        );
        void player.seekTo(next);
        void recordAudioPosition(track.itemId, next, true);
      },
      setSpeed: (next) => {
        player.setPlaybackRate(next);
      },
      flush: () => {
        player.pause();
        if (restored.current)
          void recordAudioPosition(track.itemId, current.current, true);
      },
    };
    return () => {
      controlsRef.current = null;
    };
  }, [controlsRef, duration, player, track.itemId]);

  useEffect(() => {
    let active = true;
    onModeError('');
    void setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    })
      .then(() => {
        if (active) {
          player.setActiveForLockScreen(true, {
            title: track.title,
            artist: track.author || 'Audiobook',
            albumTitle: 'Eldor Library',
          });
        }
      })
      .catch(() => {
        if (active)
          onModeError('Background playback is unavailable on this build.');
      });
    return () => {
      active = false;
      player.pause();
      player.setActiveForLockScreen(false);
      if (restored.current)
        void recordAudioPosition(track.itemId, current.current, true);
    };
  }, [onModeError, player, track.author, track.itemId, track.title]);

  useEffect(() => {
    if (!status.isLoaded || restored.current) return;
    restored.current = true;
    player.setPlaybackRate(speed);
    if (track.resumeAt > 0) {
      void player.seekTo(
        Math.min(track.resumeAt, Math.max(0, duration - 3)),
      );
    }
  }, [duration, player, speed, status.isLoaded, track.resumeAt]);

  useEffect(() => {
    if (!restored.current) return;
    if (!status.playing) {
      if (current.current > 0)
        void recordAudioPosition(track.itemId, current.current, true);
      return;
    }
    const timer = setInterval(
      () => void recordAudioPosition(track.itemId, current.current),
      10000,
    );
    return () => clearInterval(timer);
  }, [status.playing, track.itemId]);

  return null;
}

export function AudioPlaybackProvider({ children }: { children: ReactNode }) {
  const [track, setTrack] = useState<ActiveAudioTrack | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>(emptyStatus);
  const [speed, setSpeedState] = useState(1);
  const [sleepTimer, setSleepTimerState] =
    useState<SleepTimerState>(emptySleepTimer);
  const [modeError, setModeError] = useState('');
  const controlsRef = useRef<Controls | null>(null);
  const sleepModeRef = useRef<SleepTimerMode>('off');

  useEffect(() => {
    sleepModeRef.current = sleepTimer.mode;
  }, [sleepTimer.mode]);

  const handleStatus = useCallback((next: PlaybackStatus) => {
    setStatus(next);
    if (
      sleepModeRef.current === 'end' &&
      next.duration > 0 &&
      next.currentTime >= next.duration - 0.6
    ) {
      sleepModeRef.current = 'off';
      controlsRef.current?.pause();
      setSleepTimerState(emptySleepTimer);
    }
  }, []);

  const openTrack = useCallback((next: ActiveAudioTrack) => {
    setTrack((current) => {
      if (current?.itemId === next.itemId && current.source === next.source) {
        return current;
      }
      setStatus(emptyStatus);
      return next;
    });
  }, []);

  const togglePlay = useCallback(() => {
    controlsRef.current?.togglePlay();
  }, []);

  const seekTo = useCallback((seconds: number) => {
    controlsRef.current?.seekTo(seconds);
  }, []);

  const skip = useCallback((deltaSeconds: number) => {
    controlsRef.current?.skip(deltaSeconds);
  }, []);

  const setSpeed = useCallback((next: number) => {
    setSpeedState(next);
    controlsRef.current?.setSpeed(next);
  }, []);

  const cycleSpeed = useCallback(() => {
    setSpeedState((current) => {
      const next = nextAudioSpeed(current);
      controlsRef.current?.setSpeed(next);
      return next;
    });
  }, []);

  const setSleepTimer = useCallback((preset: SleepTimerPreset) => {
    if (preset === 'off') {
      setSleepTimerState(emptySleepTimer);
    } else if (preset === 'end') {
      setSleepTimerState({ mode: 'end', preset, remainingSeconds: 0 });
    } else {
      setSleepTimerState({
        mode: 'minutes',
        preset,
        remainingSeconds: preset * 60,
      });
    }
  }, []);

  useEffect(() => {
    if (sleepTimer.mode !== 'minutes' || !status.playing) return;
    const timer = setInterval(() => {
      setSleepTimerState((current) => {
        if (current.mode !== 'minutes') return current;
        if (current.remainingSeconds <= 1) {
          controlsRef.current?.pause();
          return emptySleepTimer;
        }
        return { ...current, remainingSeconds: current.remainingSeconds - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [sleepTimer.mode, status.playing]);

  const stop = useCallback(() => {
    controlsRef.current?.flush();
    setTrack(null);
    setStatus(emptyStatus);
    setSleepTimerState(emptySleepTimer);
    setModeError('');
  }, []);

  const value = useMemo<AudioPlaybackContextValue>(
    () => ({
      track,
      status,
      speed,
      sleepTimer,
      modeError,
      openTrack,
      togglePlay,
      seekTo,
      skip,
      setSpeed,
      cycleSpeed,
      setSleepTimer,
      stop,
    }),
    [
      cycleSpeed,
      modeError,
      openTrack,
      seekTo,
      setSleepTimer,
      setSpeed,
      skip,
      sleepTimer,
      speed,
      status,
      stop,
      togglePlay,
      track,
    ],
  );

  return (
    <AudioPlaybackContext.Provider value={value}>
      {track ? (
        <ActiveAudioEngine
          key={`${track.itemId}:${track.source}`}
          track={track}
          speed={speed}
          controlsRef={controlsRef}
          onStatus={handleStatus}
          onModeError={setModeError}
        />
      ) : null}
      {children}
    </AudioPlaybackContext.Provider>
  );
}

export function useAudioPlayback() {
  const value = useContext(AudioPlaybackContext);
  if (!value)
    throw new Error('useAudioPlayback must be used inside AudioPlaybackProvider');
  return value;
}
