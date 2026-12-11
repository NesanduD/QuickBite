import React, { useCallback, useEffect, useMemo } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import {
  Restaurant,
  setRestaurants,
  setRestaurantsError,
  setRestaurantsLoading,
  setSearchQuery,
  setSelectedCategory,
} from './restaurantsSlice';
import { toggleFavourite } from '../favourites/favouritesSlice';
import { fetchRestaurants } from '../../api/restaurantsApi';
import { RestaurantCard } from '../../components/RestaurantCard';
import { colors, radius, spacing } from '../../theme/tokens';

export type ExploreStackParamList = {
  RestaurantList: undefined;
  RestaurantDetail: { restaurantId: string };
};

type Props = NativeStackScreenProps<ExploreStackParamList, 'RestaurantList'>;

const CATEGORIES: Restaurant['category'][] = [
  'All',
  'Burgers',
  'Pizza',
  'Asian',
  'Healthy',
  'Desserts',
];

export function RestaurantListScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const { items, searchQuery, selectedCategory, loading, error } = useAppSelector(
    state => state.restaurants,
  );
  const favouriteIds = useAppSelector(state => state.favourites.ids);
  const user = useAppSelector(state => state.auth.user);

  const loadRestaurants = useCallback(async () => {
    dispatch(setRestaurantsLoading(true));
    try {
      const data = await fetchRestaurants();
      dispatch(setRestaurants(data));
    } catch (err) {
      dispatch(
        setRestaurantsError(err instanceof Error ? err.message : 'Unable to load restaurants'),
      );
    }
  }, [dispatch]);

  useEffect(() => {
    if (items.length === 0) {
      void loadRestaurants();
    }
  }, [items.length, loadRestaurants]);

  const filteredRestaurants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter(item => {
      const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.cuisine.toLowerCase().includes(q) ||
        item.menu.some(m => m.name.toLowerCase().includes(q));
      return matchesCategory && matchesQuery;
    });
  }, [items, searchQuery, selectedCategory]);

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      <Text style={styles.greeting}>
        Hi {user?.name ?? 'there'}, hungry?
      </Text>
      <Text style={styles.heading}>Discover restaurants nearby</Text>

      <View style={styles.searchBox}>
        <Feather name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search restaurants, cuisines, or dishes..."
          placeholderTextColor={colors.textMuted}
          value={searchQuery}
          onChangeText={text => dispatch(setSearchQuery(text))}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <Pressable onPress={() => dispatch(setSearchQuery(''))} hitSlop={8}>
            <Feather name="x-circle" size={17} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      <FlatList
        horizontal
        showsHorizontalScrollIndicator={false}
        data={CATEGORIES}
        keyExtractor={cat => cat}
        contentContainerStyle={styles.categoryList}
        renderItem={({ item: category }) => {
          const active = category === selectedCategory;
          return (
            <Pressable
              style={[styles.categoryChip, active && styles.categoryChipActive]}
              onPress={() => dispatch(setSelectedCategory(category))}>
              <Text style={[styles.categoryChipText, active && styles.categoryChipTextActive]}>
                {category}
              </Text>
            </Pressable>
          );
        }}
      />
    </View>
  );

  if (loading && items.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.helperText}>Loading fresh kitchens...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {error ? (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>{error}</Text>
          <Pressable onPress={() => void loadRestaurants()}>
            <Text style={styles.retryText}>Retry</Text>
          </Pressable>
        </View>
      ) : null}

      <FlatList
        data={filteredRestaurants}
        keyExtractor={item => item.id}
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={loading && items.length > 0}
            onRefresh={() => void loadRestaurants()}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Feather name="compass" size={36} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>No matching restaurants</Text>
            <Text style={styles.helperText}>
              Try clearing your search or switching to another category.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <RestaurantCard
            restaurant={item}
            isFavourite={favouriteIds.includes(item.id)}
            onPress={() => navigation.navigate('RestaurantDetail', { restaurantId: item.id })}
            onToggleFavourite={() => {
              void dispatch(toggleFavourite(item.id));
            }}
          />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    padding: spacing.xl,
    gap: spacing.sm,
  },
  listContent: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerBlock: {
    marginBottom: spacing.sm,
  },
  greeting: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.primary,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 2,
    marginBottom: spacing.lg,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 48,
    gap: spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.textPrimary,
  },
  categoryList: {
    paddingVertical: spacing.md,
    gap: spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  categoryChipTextActive: {
    color: colors.white,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEE2E2',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  errorBannerText: {
    color: colors.danger,
    fontSize: 13,
    flex: 1,
  },
  retryText: {
    color: colors.danger,
    fontWeight: '700',
    fontSize: 13,
    marginLeft: spacing.md,
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: spacing.xxl * 1.5,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  helperText: {
    fontSize: 14,
    color: colors.textSecondary,
    textAlign: 'center',
  },
});