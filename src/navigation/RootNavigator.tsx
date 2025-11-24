import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View, Text, StyleSheet } from 'react-native';
import { useAppContext } from '../context/AppContext';
import { LoginScreen } from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';
import { CaptureScreen } from '../screens/CaptureScreen';
import { DashboardScreen } from '../screens/DashboardScreen';
import { DiaryScreen } from '../screens/DiaryScreen';
import { palette } from '../theme';
import { Ionicons } from '@expo/vector-icons';
import type { AppTabParamList, RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<AppTabParamList>();

const TAB_ICONS: Record<keyof AppTabParamList, string> = {
  Dashboard: 'book',
  Registrar: 'camera',
  Diário: 'calendar',
};

function LoadingSplash(): React.JSX.Element {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={palette.accent} size="large" />
      <Text style={styles.loadingText}>Ativando sensores urbanos...</Text>
    </View>
  );
}

function AppTabs(): React.JSX.Element {
  return (
    <Tabs.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: { backgroundColor: '#0A1230', borderTopColor: '#18224A' },
        tabBarActiveTintColor: palette.accent,
        tabBarInactiveTintColor: palette.textSecondary,
        tabBarIcon: ({ color, size }) => {
          const iconName = TAB_ICONS[route.name as keyof AppTabParamList];
          return <Ionicons name={iconName} color={color} size={size} />;
        },
      })}
    >
      <Tabs.Screen name="Dashboard" component={DashboardScreen} />
      <Tabs.Screen name="Registrar" component={CaptureScreen} />
      <Tabs.Screen name="Diário" component={DiaryScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator(): React.JSX.Element {
  const { user, isLoading } = useAppContext();

  if (isLoading) {
    return <LoadingSplash />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {user ? (
        <Stack.Screen name="AppTabs" component={AppTabs} />
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#040B1D',
  },
  loadingText: {
    marginTop: 16,
    color: palette.textSecondary,
  },
});
