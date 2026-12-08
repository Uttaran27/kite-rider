import { NavigatorScreenParams } from '@react-navigation/native';

export type MainTabParamList = {
  Home: undefined;
  Deliveries: undefined;
  Earnings: undefined;
  Chart: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  /** Params let Register / Forgot password hand the user back with a message. */
  Login: { identifier?: string; notice?: string } | undefined;
  Register: undefined;
  ForgotPassword: { identifier?: string } | undefined;
  MainTabs: NavigatorScreenParams<MainTabParamList>;
  DeliveryDetails: { deliveryId: string };
  Settings: undefined;
};
