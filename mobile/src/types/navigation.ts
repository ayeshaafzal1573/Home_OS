import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  VerifyOTP: { email: string };
  ResetPassword: { email: string; otp: string };
};

export type MainTabParamList = {
  Home: undefined;
  Expenses: undefined;
  Grocery: undefined;
  Tasks: undefined;
  Profile: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  Household: undefined;
  ChangePassword: undefined;
  Logout: undefined;
  UpdateProfile: undefined;
  NotificationCenter: undefined;
  Analytics: undefined;
  Documents: undefined;
};
