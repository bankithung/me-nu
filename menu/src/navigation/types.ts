import { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type DashboardStackParamList = {
  Dashboard: undefined;
};

export type OrdersStackParamList = {
  OrdersList: undefined;
  OrderDetail: { orderId: string };
};

export type MenuStackParamList = {
  MenuList: undefined;
  MenuItemForm: { itemId?: string };
  Categories: undefined;
};

export type TablesStackParamList = {
  TablesList: undefined;
  QrDetail: { tableId: string };
};

export type SettingsStackParamList = {
  Settings: undefined;
  EditProfile: undefined;
};

export type MainTabParamList = {
  DashboardTab: NavigatorScreenParams<DashboardStackParamList>;
  OrdersTab: NavigatorScreenParams<OrdersStackParamList>;
  MenuTab: NavigatorScreenParams<MenuStackParamList>;
  TablesTab: NavigatorScreenParams<TablesStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
