import * as Haptics from 'expo-haptics';
import { getLibrary } from './localLibrary';
export function selectionFeedback() { if (getLibrary().state.preferences.haptics) void Haptics.selectionAsync().catch(() => {}); }
export function successFeedback() { if (getLibrary().state.preferences.haptics) void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
