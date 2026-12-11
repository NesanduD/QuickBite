import React from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useAppDispatch, useAppSelector } from '../../app/hooks';
import { toggleFavourite } from '../favourites/favouritesSlice';
import { ExploreStackParamList } from './RestaurantListScreen';
import { colors, radius, spacing } from '../../theme/tokens';

type Props = NativeStackScreenProps<ExploreStackParamList, 'RestaurantDetail'>;

export function RestaurantDetailScreen({ route, navigation }: Props) {
  const { restaurantId } = route.params;
  const dispatch = useAppDispatch();
  const restaurant = useAppSelector(state =>
    state.restaurants.items.find(item => item.id === restaurantId),
  );
  const isFavourite = useAppSelector(state => state.favourites.ids.includes(restaurantId));

  if (!restaurant) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundText}>Restaurant not found.</Text>
        <Pressable style={styles.backFallbackBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backFallbackText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.heroWrapper}>
        <Image source={{ uri: restaurant.image }} style={styles.heroImage} resizeMode="cover" />

        <Pressable style={styles.iconOverlayLeft} onPress={() => navigation.goBack()} hitSlop={8}>
          <Feather name="arrow-left" size={20} color={colors.textPrimary} />
        </Pressable>

        <Pressable
          style={styles.iconOverlayRight}
          onPress={() => {
            void dispatch(toggleFavourite(restaurant.id));
          }}
          hitSlop={8}>
          <Feather
            name="heart"
            size={20}
            color={isFavourite ? colors.danger : colors.textPrimary}
          />
        </Pressable>
      </View>

      <View style={styles.detailsCard}>
        <View style={styles.topRow}>
          <View style={styles.categoryTag}>
            <Text style={styles.categoryTagText}>{restaurant.category}</Text>
          </View>
          <View style={styles.ratingBox}>
            <Feather name="star" size={15} color={colors.star} />
            <Text style={styles.ratingValue}>{restaurant.rating.toFixed(1)}</Text>
          </View>
        </View>

        <Text style={styles.title}>{restaurant.name}</Text>
        <Text style={styles.cuisine}>{restaurant.cuisine}</Text>

        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Feather name="clock" size={15} color={colors.primary} />
            <Text style={styles.statText}>{restaurant.deliveryTime}</Text>
          </View>
          <View style={styles.statChip}>
            <Feather name="truck" size={15} color={colors.primary} />
            <Text style={styles.statText}>{restaurant.deliveryFee}</Text>
          </View>
        </View>

        <View style={styles.addressRow}>
          <Feather name="map-pin" size={16} color={colors.textSecondary} />
          <Text style={styles.addressText}>{restaurant.address}</Text>
        </View>

        <Text style={styles.sectionTitle}>Popular Menu</Text>

        {restaurant.menu.map(item => (
          <View key={item.id} style={styles.menuItem}>
            <View style={styles.menuInfo}>
              <View style={styles.menuTitleRow}>
                <Text style={styles.menuName}>{item.name}</Text>
                {item.popular ? (
                  <View style={styles.popularBadge}>
                    <Text style={styles.popularText}>Popular</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.menuDesc}>{item.description}</Text>
            </View>
            <Text style={styles.menuPrice}>${item.price.toFixed(2)}</Text>
          </View>
        ))}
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
    gap: spacing.md,
  },
  notFoundText: {
    fontSize: 16,
    color: colors.textSecondary,
  },
  backFallbackBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
  },
  backFallbackText: {
    color: colors.white,
    fontWeight: '700',
  },
  heroWrapper: {
    position: 'relative',
    height: 240,
    backgroundColor: colors.primaryLight,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  iconOverlayLeft: {
    position: 'absolute',
    top: spacing.xl,
    left: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  iconOverlayRight: {
    position: 'absolute',
    top: spacing.xl,
    right: spacing.lg,
    width: 40,
    height: 40,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
  },
  detailsCard: {
    marginTop: -spacing.lg,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg * 1.2,
    borderTopRightRadius: radius.lg * 1.2,
    padding: spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  categoryTag: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.full,
  },
  categoryTagText: {
    color: colors.primaryDark,
    fontSize: 12,
    fontWeight: '700',
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FEF3C7',
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cuisine: {
    fontSize: 14,
    color: colors.textSecondary,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
    paddingBottom: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  addressText: {
    flex: 1,
    fontSize: 13,
    color: colors.textSecondary,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    gap: spacing.md,
  },
  menuInfo: {
    flex: 1,
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  menuName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  popularBadge: {
    backgroundColor: colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.sm,
  },
  popularText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  menuDesc: {
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 4,
    lineHeight: 18,
  },
  menuPrice: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
});