import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './navigation/AppNavigator';
import { useAuthStore } from './stores/authStore';

export default function App() {
  const loadTokenFromStorage = useAuthStore((state) => state.loadTokenFromStorage);

  useEffect(() => {
    loadTokenFromStorage();
  }, [loadTokenFromStorage]);

  return (
    <NavigationContainer>
      <AppNavigator />
    </NavigationContainer>
  );
}