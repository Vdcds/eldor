import { useEffect, useState } from 'react';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useFonts } from 'expo-font';
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { setReaderOrientation } from '@/features/reader/services/orientation';
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { DMSans_600SemiBold } from '@expo-google-fonts/dm-sans/600SemiBold';
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold';
import { Lora_500Medium } from '@expo-google-fonts/lora/500Medium';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Lora_700Bold } from '@expo-google-fonts/lora/700Bold';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AudioPlaybackProvider } from '@/features/audio/context/AudioPlaybackProvider';
import { IncomingFileBridge } from '@/features/imports/components/IncomingFileBridge';
import {
  checkForAppUpdate,
  maybeRequestUpdateNotificationsOnce,
} from '@/services/appUpdates';
import { initializeLibrary } from '@/services/localLibrary';
import { color, space } from '@/theme';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
    DMSans_400Regular,
    DMSans_500Medium,
    DMSans_600SemiBold,
    DMSans_700Bold,
    Lora_500Medium,
    Lora_600SemiBold,
    Lora_700Bold,
  });
  const [fontTimeout, setFontTimeout] = useState(false);

  useEffect(() => {
    void initializeLibrary().then(async () => {
      await maybeRequestUpdateNotificationsOnce();
      void checkForAppUpdate({ notify: true });
    });
    void setReaderOrientation(false).catch(() => {});
    const timer = setTimeout(() => setFontTimeout(true), 4000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (fontsLoaded || fontError || fontTimeout) void SplashScreen.hideAsync();
  }, [fontsLoaded, fontError, fontTimeout]);

  if (!fontsLoaded && !fontError && !fontTimeout) return null;
  if (fontError)
    return (
      <View style={styles.error}>
        <Text style={styles.errorTitle}>Eldor could not start.</Text>
        <Text style={styles.errorCopy}>Please close and reopen the app.</Text>
      </View>
    );

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <AudioPlaybackProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{ headerShown: false, contentStyle: styles.stack }}
          >
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="(onboarding)" />
            <Stack.Screen name="index" />
            <Stack.Screen name="series/[seriesId]" />
            <Stack.Screen name="reader/[documentId]" />
            <Stack.Screen name="downloads" />
            <Stack.Screen name="manga" />
            <Stack.Screen name="audiobook/[documentId]" />
            <Stack.Screen name="audiobooks" />
            <Stack.Screen name="settings/index" />
            <Stack.Screen name="settings/reader" />
            <Stack.Screen name="settings/appearance" />
          </Stack>
          <IncomingFileBridge />
        </AudioPlaybackProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  stack: { backgroundColor: color.background.primary },
  error: {
    flex: 1,
    justifyContent: 'center',
    padding: space[6],
    backgroundColor: color.background.primary,
  },
  errorTitle: { fontSize: 24, color: color.text.primary },
  errorCopy: { marginTop: space[2], fontSize: 16, color: color.text.secondary },
});
