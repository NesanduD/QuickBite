import React, { useMemo } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { CompositeNavigationProp, NavigatorScreenParams } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleFavourite } from './favouritesSlice';
import { ExploreStackParamList } from '../restaurants/RestaurantListScreen';
import { RestaurantCard } from '../../components/RestaurantCard';
import { colors, radius, spacing } from '../../theme/tokens';

export type MainTabParamList = {
  ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
  FavouritesTab: undefined;
  ProfileTab: undefined;
};

type FavouritesNavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'FavouritesTab'>,
  NativeStackNavigationProp<ExploreStackParamList>
>;

interface Props {
  navigation: FavouritesNavProp;
}

export function FavouritesScreen({ navigation }: Props) {
  const dispatch = useAppDispatch();
  const restaurants = useAppSelector(state => state.restaurants.items);
  const favouriteIds = useAppSelector(state => state.favourites.ids);

  const favouriteRestaurants = useMemo(
    () => restaurants.filter(r => favouriteIds.includes(r.id)),
    [restaurants, favouriteIds],
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.title}>Saved Favourites</Text>
        <Text style={styles.countBadge}>{favouriteRestaurants.length} saved</Text>
      </View>

      <FlatList
        data={favouriteRestaurants}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconCircle}>
              <Feather name="heart" size={32} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>No favourites yet</Text>
            <Text style={styles.emptySubtitle}>
              Tap the heart icon on any restaurant card to save it here across app restarts.
            </Text>
            <Pressable
              style={styles.exploreBtn}
              onPress={() => navigation.navigate('ExploreTab', { screen: 'RestaurantList' })}
            >
              <Text style={styles.exploreBtnText}>Browse Restaurants</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => (
          <RestaurantCard
            restaurant={item}
            isFavourite
            onPress={() =>
              navigation.navigate('ExploreTab', {
                screen: 'RestaurantDetail',
                params: { restaurantId: item.id },
              })
            }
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
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xl,
    paddingBottom: spacing.md,
  },
  title: {
    fontSize: 24,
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
    paddingVertical: spacing.xxl * 1.5,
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
  exploreBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  exploreBtnText: {
    color: colors.white,
    fontSize: 15,
    fontWeight: '700',
  },
});