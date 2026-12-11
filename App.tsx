import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { Provider } from 'react-redux';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { store } from './src/app/store';
import { useAppDispatch } from './src/app/hooks';
import { hydrateAuth } from './src/features/auth/authSlice';
import { hydrateFavourites } from './src/features/favourites/favouritesSlice';
import { AppNavigator } from './src/navigation/AppNavigator';

function RootContent() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    void dispatch(hydrateAuth());
    void dispatch(hydrateFavourites());
  }, [dispatch]);

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <StatusBar style="dark" />
        <AppNavigator />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <RootContent />
    </Provider>
  );
}