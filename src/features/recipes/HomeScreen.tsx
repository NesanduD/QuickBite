import React, { useCallback, useEffect } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { fetchRecipes } from './recipesSlice';
import { toggleFavourite } from '../favourites/favouritesSlice';
import { logoutUser } from '../auth/authSlice';
import { RecipeCard } from './components/RecipeCard';
import { colors, radius, spacing } from '../../theme/tokens';

export type HomeStackParamList = {
  HomeFeed: undefined;
  RecipeDetails: { recipeId: number };
};

type Props = NativeStackScreenProps<HomeStackParamList, 'HomeFeed'>;

export function HomeScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { items, skip, total, status, error, hasMore } = useAppSelector(state => state.recipes);
  const favouriteItems = useAppSelector(state => state.favourites.items);
  const user = useAppSelector(state => state.auth.user);

  useEffect(() => {
    if (items.length === 0 && status === 'idle') {
      void dispatch(fetchRecipes({ skip: 0 }));
    }
  }, [dispatch, items.length, status]);

  const handleLoadMore = useCallback(() => {
    if (hasMore && status === 'idle') {
      void dispatch(fetchRecipes({ skip }));
    }
  }, [dispatch, hasMore, skip, status]);

  const handleRefresh = useCallback(() => {
    void dispatch(fetchRecipes({ skip: 0, isRefresh: true }));
  }, [dispatch]);

  const renderFooter = () => {
    if (status === 'loadingMore') {
      return (
        <View style={styles.footerContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
          <Text style={styles.footerText}>Loading more recipes...</Text>
        </View>
      );
    }

    if (!hasMore && items.length > 0) {
      return (
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>
            You&apos;ve reached the end ({items.length} of {total} recipes)
          </Text>
        </View>
      );
    }

    return null;
  };

  if (status === 'loading' && items.length === 0) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.stateSubtitle}>Loading quick recipes...</Text>
      </SafeAreaView>
    );
  }

  if (status === 'error' && items.length === 0) {
    return (
      <SafeAreaView style={styles.centered} edges={['top']}>
        <Feather name="wifi-off" size={36} color={colors.danger} />
        <Text style={styles.stateTitle}>Couldn&apos;t load recipes</Text>
        <Text style={styles.stateSubtitle}>{error ?? 'Please check your connection.'}</Text>
        <Pressable
          style={styles.retryBtn}
          onPress={() => {
            void dispatch(fetchRecipes({ skip: 0 }));
          }}>
          <Text style={styles.retryBtnText}>Retry</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerTextBlock}>
          <Text style={styles.greeting}>Hi, {user?.firstName ?? 'Chef'}</Text>
          <Text style={styles.subtitle}>Pick a fast recipe by time &amp; difficulty</Text>
        </View>

        <Pressable
          style={styles.logoutBtn}
          onPress={() => {
            void dispatch(logoutUser());
          }}
          accessibilityRole="button"
          accessibilityLabel="Sign out">
          <Feather name="log-out" size={18} color={colors.danger} />
        </Pressable>
      </View>

      {status === 'error' && items.length > 0 ? (
        <View style={styles.inlineErrorBanner}>
          <Text style={styles.inlineErrorText}>{error}</Text>
          <Pressable
            style={styles.inlineRetryTouch}
            onPress={() => {
              void dispatch(fetchRecipes({ skip }));
            }}>
            <Text style={styles.inlineRetryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={items}
        keyExtractor={item => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.4}
        refreshControl={
          <RefreshControl
            refreshing={status === 'refreshing'}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.centered}>
            <Feather name="book-open" size={36} color={colors.textMuted} />
            <Text style={styles.stateTitle}>No recipes found</Text>
            <Text style={styles.stateSubtitle}>Pull down to refresh the feed.</Text>
          </View>
        }
        renderItem={({ item }) => (
          <RecipeCard
            recipe={item}
            isFavourite={favouriteItems.some(fav => fav.id === item.id)}
            onPress={() => navigation.navigate('RecipeDetails', { recipeId: item.id })}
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
  header: {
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
  headerTextBlock: {
    flex: 1,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  logoutBtn: {
    minWidth: 48,
    minHeight: 48,
    borderRadius: radius.full,
    backgroundColor: colors.dangerLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.lg,
    gap: spacing.sm,
  },
  footerText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.background,
    gap: spacing.sm,
  },
  stateTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  stateSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    minHeight: 48,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
  inlineErrorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.dangerLight,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xs,
  },
  inlineErrorText: {
    flex: 1,
    fontSize: 13,
    color: colors.danger,
  },
  inlineRetryTouch: {
    minWidth: 48,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineRetryText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
  },
});