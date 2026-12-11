import React, { useEffect } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { colors, radius } from '../../../theme/tokens';

interface AnimatedFavouriteButtonProps {
  isFavourite: boolean;
  onToggle: () => void;
  size?: number;
}

export function AnimatedFavouriteButton({
  isFavourite,
  onToggle,
  size = 20,
}: AnimatedFavouriteButtonProps) {
  const scale = useSharedValue(1);
  const activeProgress = useSharedValue(isFavourite ? 1 : 0);

  useEffect(() => {
    activeProgress.set(withTiming(isFavourite ? 1 : 0, { duration: 180 }));
  }, [isFavourite, activeProgress]);

  const animatedBadgeStyle = useAnimatedStyle(() => {
    const backgroundColor = interpolateColor(
      activeProgress.value,
      [0, 1],
      [colors.background, colors.dangerLight],
    );

    return {
      transform: [{ scale: scale.value }],
      backgroundColor,
    };
  });

  const handlePress = () => {
    scale.set(
      withSequence(
        withSpring(1.3, { damping: 8, stiffness: 320 }),
        withSpring(1, { damping: 12, stiffness: 240 }),
      ),
    );
    onToggle();
  };

  return (
    <Pressable
      onPress={handlePress}
      style={styles.touchTarget}
      accessibilityRole="button"
      accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}>
      <Animated.View style={[styles.circle, animatedBadgeStyle]}>
        <Feather
          name="heart"
          size={size}
          color={isFavourite ? colors.danger : colors.textSecondary}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  touchTarget: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circle: {
    width: 40,
    height: 40,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
});