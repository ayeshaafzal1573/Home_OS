import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Expenses: undefined;
  Bills: undefined;
  Grocery: undefined;
  Tasks: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
  Profile: undefined;
  Settings: undefined;
  Household: undefined;
  ChangePassword: undefined;
  Logout: undefined;
  UpdateProfile: undefined;
};
