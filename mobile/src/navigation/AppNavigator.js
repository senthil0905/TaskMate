import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../context/AuthContext';
import { FullScreenLoader } from '../components/common/LoadingSpinner';
import { Linking } from 'react-native';

import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

const RootStack = createNativeStackNavigator();

// Deep linking configuration
const linking = {
  prefixes: ['taskmate://'],
  config: {
    screens: {
      Auth: {
        screens: {
          ResetPassword: 'reset-password',
        },
      },
    },
  },
};

export default function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) return <FullScreenLoader />;

  return (
    <NavigationContainer linking={linking}>
      <RootStack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          <RootStack.Screen name="Main" component={MainTabs} />
        ) : (
          <RootStack.Screen name="Auth" component={AuthStack} />
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
