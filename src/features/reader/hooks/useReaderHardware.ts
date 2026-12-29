import { useEffect, useRef } from 'react';
import { nativeFiles } from '@/services/nativeFiles';

export function useReaderHardware({
  keepAwake,
  volumePaging,
  onVolumeTurn,
}: {
  keepAwake: boolean;
  volumePaging: boolean;
  onVolumeTurn: (delta: -1 | 1) => void;
}) {
  const handler = useRef(onVolumeTurn);
  useEffect(() => {
    handler.current = onVolumeTurn;
  }, [onVolumeTurn]);

  useEffect(() => {
    if (!nativeFiles) return;
    nativeFiles.setKeepAwake(keepAwake);
    return () => {
      nativeFiles?.setKeepAwake(false);
    };
  }, [keepAwake]);

  useEffect(() => {
    if (!nativeFiles) return;
    nativeFiles.setVolumePagingEnabled(volumePaging);
    if (!volumePaging) return;
    const subscription = nativeFiles.addListener('onVolumeKey', (event) => {
      handler.current(event.direction === 'down' ? 1 : -1);
    });
    return () => {
      subscription.remove();
      nativeFiles?.setVolumePagingEnabled(false);
    };
  }, [volumePaging]);
}
