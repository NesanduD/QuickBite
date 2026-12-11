import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Recipe } from '../types';
import { AnimatedFavouriteButton } from '../../favourites/components/AnimatedFavouriteButton';
import { colors, radius, spacing } from '../../../theme/tokens';

interface RecipeCardProps {
  recipe: Recipe;
  isFavourite: boolean;
  onPress: () => void;
  onToggleFavourite: () => void;
}

export function RecipeCard({
  recipe,
  isFavourite,
  onPress,
  onToggleFavourite,
}: RecipeCardProps) {
  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  const badgeColors =
    recipe.difficulty === 'Easy'
      ? { bg: colors.successLight, text: colors.success }
      : recipe.difficulty === 'Medium'
        ? { bg: colors.warningLight, text: colors.warning }
        : { bg: colors.dangerLight, text: colors.danger };

  return (
    <Pressable
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${recipe.name}, ${recipe.difficulty}, ${totalMinutes} minutes`}>
      <Image source={{ uri: recipe.image }} style={styles.thumbnail} resizeMode="cover" />

      <View style={styles.content}>
        <View style={styles.badgeRow}>
          <View style={[styles.difficultyBadge, { backgroundColor: badgeColors.bg }]}>
            <Text style={[styles.difficultyText, { color: badgeColors.text }]}>
              {recipe.difficulty}
            </Text>
          </View>
          <Text style={styles.cuisineText} numberOfLines={1}>
            {recipe.cuisine}
          </Text>
        </View>

        <Text style={styles.title} numberOfLines={2}>
          {recipe.name}
        </Text>

        <View style={styles.timeRow}>
          <Feather name="clock" size={14} color={colors.primary} />
          <Text style={styles.timeText}>{totalMinutes} mins</Text>
        </View>
      </View>

      <AnimatedFavouriteButton isFavourite={isFavourite} onToggle={onToggleFavourite} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    minHeight: 104,
    gap: spacing.md,
  },
  cardPressed: {
    opacity: 0.92,
  },
  thumbnail: {
    width: 82,
    height: 82,
    borderRadius: radius.md,
    backgroundColor: colors.primaryLight,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    gap: spacing.xs,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  difficultyBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cuisineText: {
    fontSize: 12,
    color: colors.textSecondary,
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 21,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 2,
  },
  timeText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
});