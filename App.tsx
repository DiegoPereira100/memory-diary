import 'react-native-gesture-handler';
import React, { useEffect } from 'react';
import { NavigationContainer, DefaultTheme, type Theme } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import * as NavigationBar from 'expo-navigation-bar';
import { AppProvider } from './src/context/AppContext';
import { RootNavigator } from './src/navigation/RootNavigator';

const navTheme: Theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: '#040B1D',
  },
};

export default function App(): React.JSX.Element {
  useEffect(() => {
    if (Platform.OS !== 'android') {
      return;
    }

    Promise.all([
      NavigationBar.setBackgroundColorAsync('#040B1D'),
      NavigationBar.setButtonStyleAsync('light'),
    ]).catch(() => {
      // Some devices may not allow overriding the navigation bar style
    });
  }, []);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer theme={navTheme}>
          <StatusBar style="light" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
