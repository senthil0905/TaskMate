import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { ThemeProvider } from './src/context/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import { registerForPushNotificationsAsync, addNotificationListener, addNotificationResponseListener } from './src/services/pushNotificationService';

export default function App() {
  useEffect(() => {
    registerForPushNotificationsAsync();
    
    const notificationListener = addNotificationListener(notification => {
      console.log('Notification received:', notification);
    });
    
    const responseListener = addNotificationResponseListener(response => {
      console.log('Notification response:', response);
    });
    
    return () => {
      notificationListener.remove();
      responseListener.remove();
    };
  }, []);
  
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
