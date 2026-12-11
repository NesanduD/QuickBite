import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useAppSelector } from '../app/hooks';
import { AuthStackParamList, LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import {
  ExploreStackParamList,
  RestaurantListScreen,
} from '../features/restaurants/RestaurantListScreen';
import { RestaurantDetailScreen } from '../features/restaurants/RestaurantDetailScreen';
import { FavouritesScreen, MainTabParamList } from '../features/favourites/FavouritesScreen';
import { ProfileScreen } from '../features/auth/ProfileScreen';
import { colors } from '../theme/tokens';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function ExploreNavigator() {
  return (
    <ExploreStack.Navigator screenOptions={{ headerShown: false }}>
      <ExploreStack.Screen name="RestaurantList" component={RestaurantListScreen} />
      <ExploreStack.Screen name="RestaurantDetail" component={RestaurantDetailScreen} />
    </ExploreStack.Navigator>
  );
}

function MainTabsNavigator() {
  const favouriteCount = useAppSelector(state => state.favourites.ids.length);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: React.ComponentProps<typeof Feather>['name'] = 'compass';
          if (route.name === 'ExploreTab') {
            iconName = 'compass';
          } else if (route.name === 'FavouritesTab') {
            iconName = 'heart';
          } else if (route.name === 'ProfileTab') {
            iconName = 'user';
          }
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}>
      <Tab.Screen
        name="ExploreTab"
        component={ExploreNavigator}
        options={{ tabBarLabel: 'Explore' }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesScreen}
        options={{
          tabBarLabel: 'Favourites',
          tabBarBadge: favouriteCount > 0 ? favouriteCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.primary,
            color: colors.white,
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Profile' }}
      />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const { token, isHydrated } = useAppSelector(state => state.auth);

  if (!isHydrated) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return token ? <MainTabsNavigator /> : <AuthNavigator />;
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
});