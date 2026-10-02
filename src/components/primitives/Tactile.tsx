import { useState } from 'react';
import { Pressable, StyleSheet, type PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  ReduceMotion,
} from 'react-native-reanimated';
import { motion } from '@/theme';
import { selectionFeedback } from '@/services/feedback';
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
export function Tactile({
  style,
  onPressIn,
  onPressOut,
  onPress,
  ...props
}: PressableProps) {
  const [pressed, setPressed] = useState(false);
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));
  const resolvedStyle = StyleSheet.flatten(
    typeof style === 'function' ? style({ pressed, hovered: false }) : style,
  );
  return (
    <AnimatedPressable
      accessibilityRole="button"
      {...props}
      style={[resolvedStyle, animatedStyle]}
      onPressIn={(event) => {
        setPressed(true);
        scale.set(
          withTiming(0.97, {
            duration: motion.press,
            reduceMotion: ReduceMotion.System,
          }),
        );
        onPressIn?.(event);
      }}
      onPressOut={(event) => {
        setPressed(false);
        scale.set(
          withTiming(1, {
            duration: motion.fade,
            reduceMotion: ReduceMotion.System,
          }),
        );
        onPressOut?.(event);
      }}
      onPress={(event) => {
        selectionFeedback();
        onPress?.(event);
      }}
    />
  );
}
