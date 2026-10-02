import { useCallback, useEffect, useState } from 'react';
import { BackHandler } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { setReaderOrientation } from '../services/orientation';

export function useArtworkMode() {
  const [active, setActive] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    void setReaderOrientation(true).catch(() => {
      if (!cancelled) {
        setError(
          'Landscape is unavailable on this build. You can still pinch to zoom.',
        );
        setActive(false);
      }
    });
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      setActive(false);
      return true;
    });
    return () => {
      cancelled = true;
      back.remove();
      void setReaderOrientation(false).catch(() => {});
    };
  }, [active]);
  useFocusEffect(
    useCallback(
      () => () => {
        setActive(false);
        void setReaderOrientation(false).catch(() => {});
      },
      [],
    ),
  );
  return {
    active,
    error,
    dismissError: () => setError(''),
    enter: () => {
      setError('');
      setActive(true);
    },
    exit: () => setActive(false),
  };
}
