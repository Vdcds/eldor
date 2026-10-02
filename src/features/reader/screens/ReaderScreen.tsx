import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppButton, EmptyState, Screen } from '@/components/primitives';
import { useLibrary } from '@/services/localLibrary';
import { ReaderSession } from '../components/ReaderSession';
export function ReaderScreen() {
  const { documentId, page } = useLocalSearchParams<{
    documentId: string;
    page?: string;
  }>();
  const router = useRouter();
  const { items, loaded } = useLibrary();
  const item = items.find((value) => value.id === documentId);
  return (
    <Screen
      reader={Boolean(item)}
      padded={Boolean(!item)}
      edges={item ? [] : undefined}
    >
      {item ? (
        <ReaderSession
          key={`${item.id}:${page ?? 'resume'}`}
          item={item}
          start={page}
        />
      ) : (
        <>
          <EmptyState
            title={loaded ? 'Book not found' : 'Opening library…'}
            description={
              loaded
                ? 'Import this book to read it on your device.'
                : 'Your local files are being opened.'
            }
          />
          <AppButton
            label="My Library"
            onPress={() => router.replace('/library')}
          />
        </>
      )}
    </Screen>
  );
}
