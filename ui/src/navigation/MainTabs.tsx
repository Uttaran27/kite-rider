import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SymbolView, SymbolViewProps } from 'expo-symbols';

import { HeaderBrandTitle } from '../components/HeaderBrandTitle';
import { HeaderMenuButton } from '../components/HeaderMenuButton';
import { HomeScreen } from '../features/dashboard/HomeScreen';
import { DeliveriesScreen } from '../features/deliveries/DeliveriesScreen';
import { EarningsChartScreen } from '../features/earnings/EarningsChartScreen';
import { EarningsScreen } from '../features/earnings/EarningsScreen';
import { ProfileScreen } from '../features/profile/ProfileScreen';
import { colors } from '../theme';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

function tabIcon(name: SymbolViewProps['name']) {
  return ({ color, size }: { color: string; size: number }) => (
    <SymbolView name={name} tintColor={color} size={size} />
  );
}

function headerTitle(screenName: string) {
  return () => <HeaderBrandTitle screenName={screenName} />;
}

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.success,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerTitleAlign: 'left',
        headerLeft: () => null,
        headerRight: () => <HeaderMenuButton />,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          headerTitle: headerTitle('Home'),
          tabBarLabel: 'Home',
          tabBarIcon: tabIcon({ ios: 'house', android: 'home', web: 'home' }),
        }}
      />
      <Tab.Screen
        name="Deliveries"
        component={DeliveriesScreen}
        options={{
          headerTitle: headerTitle('Deliveries'),
          tabBarIcon: tabIcon({
            ios: 'shippingbox',
            android: 'local_shipping',
            web: 'local_shipping',
          }),
        }}
      />
      <Tab.Screen
        name="Earnings"
        component={EarningsScreen}
        options={{
          headerTitle: headerTitle('Earnings'),
          tabBarIcon: tabIcon({ ios: 'indianrupeesign', android: 'payments', web: 'payments' }),
        }}
      />
      <Tab.Screen
        name="Chart"
        component={EarningsChartScreen}
        options={{
          headerTitle: headerTitle('Chart'),
          tabBarLabel: 'Chart',
          tabBarIcon: tabIcon({ ios: 'chart.bar', android: 'bar_chart', web: 'bar_chart' }),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerTitle: headerTitle('Profile'),
          tabBarIcon: tabIcon({ ios: 'person.crop.circle', android: 'person', web: 'person' }),
        }}
      />
    </Tab.Navigator>
  );
}
