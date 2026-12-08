import { View } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { HeaderBackButton } from '../components/HeaderBackButton';
import { HeaderBrandTitle } from '../components/HeaderBrandTitle';
import { HeaderMenuButton } from '../components/HeaderMenuButton';
import { LoadingState } from '../components/LoadingState';
import { useAuth } from '../features/auth/AuthContext';
import { ForgotPasswordScreen } from '../features/auth/ForgotPasswordScreen';
import { LoginScreen } from '../features/auth/LoginScreen';
import { RegisterScreen } from '../features/auth/RegisterScreen';
import { DeliveryDetailsScreen } from '../features/deliveries/DeliveryDetailsScreen';
import { SettingsScreen } from '../features/profile/SettingsScreen';
import { colors } from '../theme';
import { MainTabs } from './MainTabs';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

function signedInHeader(screenName: string) {
  return {
    headerTintColor: colors.textPrimary,
    headerStyle: { backgroundColor: colors.surface },
    headerTitle: () => <HeaderBrandTitle screenName={screenName} />,
    headerTitleAlign: 'left' as const,
    headerLeft: () => <HeaderBackButton />,
    headerBackVisible: false,
    headerRight: () => <HeaderMenuButton />,
  };
}

export function RootNavigator() {
  const { isSignedIn, isRestoringSession } = useAuth();

  if (isRestoringSession) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <LoadingState message="Checking session…" />
      </View>
    );
  }

  return (
    <Stack.Navigator>
      {isSignedIn ? (
        <>
          <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
          <Stack.Screen
            name="DeliveryDetails"
            component={DeliveryDetailsScreen}
            options={signedInHeader('Delivery details')}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={signedInHeader('Settings')}
          />
        </>
      ) : (
        <>
          <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ headerShown: false }}
          />
        </>
      )}
    </Stack.Navigator>
  );
}
