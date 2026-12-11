import React, { useEffect } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchRecipeById } from './recipesSlice';
import { toggleFavourite } from '../favourites/favouritesSlice';
import { AnimatedFavouriteButton } from '../favourites/components/AnimatedFavouriteButton';
import { HomeStackParamList } from './HomeScreen';
import { colors, radius, spacing } from '../../theme/tokens';

type Props = NativeStackScreenProps<HomeStackParamList, 'RecipeDetails'>;

export function RecipeDetailsScreen({ route, navigation }: Props) {
  const { recipeId } = route.params;
  const insets = useSafeAreaInsets();
  const dispatch = useAppDispatch();
  const { selectedRecipe, selectedStatus, selectedError } = useAppSelector(state => state.recipes);
  const favouriteItems = useAppSelector(state => state.favourites.items);

  useEffect(() => {
    void dispatch(fetchRecipeById(recipeId));
  }, [dispatch, recipeId]);

  const recipe = selectedRecipe?.id === recipeId ? selectedRecipe : null;
  const isFavourite = favouriteItems.some(item => item.id === recipeId);

  if (selectedStatus === 'loading' && !recipe) {
    return (
      <SafeAreaView style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.helperText}>Fetching recipe details...</Text>
      </SafeAreaView>
    );
  }

  if (selectedStatus === 'error' && !recipe) {
    return (
      <SafeAreaView style={styles.centered}>
        <Feather name="alert-circle" size={36} color={colors.danger} />
        <Text style={styles.errorTitle}>Failed to load recipe</Text>
        <Text style={styles.helperText}>{selectedError ?? 'Please try again.'}</Text>
        <View style={styles.errorActions}>
          <Pressable style={styles.secondaryBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.secondaryBtnText}>Back</Text>
          </Pressable>
          <Pressable
            style={styles.primaryBtn}
            onPress={() => {
              void dispatch(fetchRecipeById(recipeId));
            }}>
            <Text style={styles.primaryBtnText}>Retry</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!recipe) {
    return null;
  }

  const totalMinutes = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroWrapper}>
        <Image source={{ uri: recipe.image }} style={styles.heroImage} resizeMode="cover" />

        <Pressable
          style={[styles.backOverlay, { top: insets.top + spacing.sm }]}
          onPress={() => navigation.goBack()}
          accessibilityRole="button"
          accessibilityLabel="Go back">
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
        </Pressable>

        <View style={[styles.favOverlay, { top: insets.top + spacing.sm }]}>
          <AnimatedFavouriteButton
            isFavourite={isFavourite}
            onToggle={() => {
              void dispatch(toggleFavourite(recipe));
            }}
          />
        </View>
      </View>

      <View style={styles.sheet}>
        <Text style={styles.cuisineTag}>{recipe.cuisine}</Text>
        <Text style={styles.title}>{recipe.name}</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Feather name="clock" size={16} color={colors.primary} />
            <Text style={styles.statValue}>{totalMinutes} mins</Text>
            <Text style={styles.statLabel}>Total Time</Text>
          </View>

          <View style={styles.statBox}>
            <Feather name="users" size={16} color={colors.primary} />
            <Text style={styles.statValue}>{recipe.servings}</Text>
            <Text style={styles.statLabel}>Servings</Text>
          </View>

          <View style={styles.statBox}>
            <Feather name="zap" size={16} color={colors.primary} />
            <Text style={styles.statValue}>{recipe.caloriesPerServing}</Text>
            <Text style={styles.statLabel}>Calories</Text>
          </View>

          <View style={styles.statBox}>
            <Feather name="bar-chart-2" size={16} color={colors.primary} />
            <Text style={styles.statValue}>{recipe.difficulty}</Text>
            <Text style={styles.statLabel}>Difficulty</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>What You Need</Text>
        <View style={styles.cardBlock}>
          {recipe.ingredients.map((ingredient, index) => (
            <View key={`${ingredient}-${index}`} style={styles.ingredientRow}>
              <View style={styles.bulletDot} />
              <Text style={styles.ingredientText}>{ingredient}</Text>
            </View>
          ))}
        </View>

        <Text style={styles.sectionTitle}>How to Make It</Text>
        <View style={styles.stepsList}>
          {recipe.instructions.map((step, index) => (
            <View key={`step-${index}`} style={styles.stepRow}>
              <View style={styles.stepBadge}>
                <Text style={styles.stepNumber}>{index + 1}</Text>
              </View>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.sm,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  helperText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  errorActions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.md,
  },
  primaryBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryBtn: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: colors.textPrimary,
    fontWeight: '700',
    fontSize: 15,
  },
  heroWrapper: {
    position: 'relative',
    height: 250,
    backgroundColor: colors.primaryLight,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  backOverlay: {
    position: 'absolute',
    top: spacing.xl,
    left: spacing.lg,
    width: 48,
    height: 48,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  favOverlay: {
    position: 'absolute',
    top: spacing.xl,
    right: spacing.lg,
  },
  sheet: {
    marginTop: -spacing.lg,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg * 1.25,
    borderTopRightRadius: radius.lg * 1.25,
    padding: spacing.xl,
  },
  cuisineTag: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    lineHeight: 30,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  cardBlock: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.sm,
  },
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  bulletDot: {
    width: 7,
    height: 7,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
  },
  ingredientText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 20,
  },
  stepsList: {
    gap: spacing.md,
  },
  stepRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    backgroundColor: colors.background,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: radius.full,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  stepNumber: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  stepText: {
    flex: 1,
    fontSize: 14,
    color: colors.textPrimary,
    lineHeight: 21,
  },
});