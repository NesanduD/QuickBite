import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CompositeNavigationProp, NavigatorScreenParams } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleFavourite } from './favouritesSlice';
import { HomeStackParamList } from '../recipes/HomeScreen';
import { RecipeCard } from '../recipes/components/RecipeCard';
import { colors, radius, spacing } from '../../theme/tokens';

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  FavouritesTab: undefined;
};

type FavouritesNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'FavouritesTab'>,
  NativeStackNavigationProp<HomeStackParamList>
>;

interface Props {
  navigation: FavouritesNavProp;
}

export function FavouritesScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const favouriteRecipes = useAppSelector(state => state.favourites.items);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Saved Recipes</Text>
        <Text style={styles.countBadge}>{favouriteRecipes.length} saved</Text>
      </View>

      <FlatList
        data={favouriteRecipes}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Feather name="heart" size={30} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No saved recipes yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any recipe to keep it saved across app restarts.
            </Text>
            <Pressable
              style={styles.browseBtn}
              onPress={() => navigation.navigate('HomeTab', { screen: 'HomeFeed' })}>
              <Text style={styles.browseBtnText}>Browse Recipes</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            isFavourite
            onPress={() =>
              navigation.navigate('HomeTab', {
                screen: 'RecipeDetails',
                params: { recipeId: item.id },
              })
            }
            onToggleFavourite={() => {
              void dispatch(toggleFavourite(item));
            }}
          />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  countBadge: {
    backgroundColor: colors.primaryLight,
    color: colors.primaryDark,
    fontSize: 13,
    fontWeight: '700',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  listContent: {
    flexGrow: 1,
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.xxl,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: radius.full,
    backgroundColor: colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: spacing.xl,
  },
  browseBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  browseBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});