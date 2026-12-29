export const AUDIO_SPEEDS = [0.8, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5] as const;

export type SleepTimerMode = 'off' | 'minutes' | 'end';
export type SleepTimerPreset = 'off' | 15 | 30 | 45 | 60 | 'end';

export const SLEEP_TIMER_PRESETS: readonly {
  value: SleepTimerPreset;
  label: string;
}[] = [
  { value: 'off', label: 'Off' },
  { value: 15, label: '15 min' },
  { value: 30, label: '30 min' },
  { value: 45, label: '45 min' },
  { value: 60, label: '60 min' },
  { value: 'end', label: 'End of track' },
];

export function formatAudioTime(seconds: number): string {
  const safe =
    Number.isFinite(seconds) && seconds > 0 ? Math.floor(seconds) : 0;
  const hours = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) {
    return `${hours}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function formatRemainingTime(current: number, duration: number): string {
  if (!Number.isFinite(duration) || duration <= 0) return '0:00';
  const remaining = Math.max(
    0,
    duration - (Number.isFinite(current) && current > 0 ? current : 0),
  );
  return `-${formatAudioTime(remaining)}`;
}

export function nextAudioSpeed(current: number): number {
  const index = AUDIO_SPEEDS.findIndex((value) => value > current + 0.001);
  return index === -1 ? AUDIO_SPEEDS[0] : AUDIO_SPEEDS[index]!;
}

export function formatSleepCountdown(
  mode: SleepTimerMode,
  remainingSeconds: number,
): string {
  if (mode === 'off') return 'Off';
  if (mode === 'end') return 'End of track';
  return formatAudioTime(remainingSeconds);
}
