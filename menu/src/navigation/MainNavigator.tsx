import React from 'react';
import { StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';

import {
  MainTabParamList,
  DashboardStackParamList,
  OrdersStackParamList,
  MenuStackParamList,
  TablesStackParamList,
  SettingsStackParamList,
} from './types';

import { DashboardScreen } from '@screens/dashboard/DashboardScreen';
import { OrdersScreen } from '@screens/orders/OrdersScreen';
import { OrderDetailScreen } from '@screens/orders/OrderDetailScreen';
import { MenuScreen } from '@screens/menu/MenuScreen';
import { MenuItemFormScreen } from '@screens/menu/MenuItemFormScreen';
import { CategoriesScreen } from '@screens/menu/CategoriesScreen';
import { TablesScreen } from '@screens/tables/TablesScreen';
import { QrDetailScreen } from '@screens/tables/QrDetailScreen';
import { SettingsScreen } from '@screens/settings/SettingsScreen';
import { EditProfileScreen } from '@screens/settings/EditProfileScreen';

import { colors, typography } from '@theme/index';

const DashboardStack = createNativeStackNavigator<DashboardStackParamList>();
const DashboardStackNav: React.FC = () => (
  <DashboardStack.Navigator>
    <DashboardStack.Screen name="Dashboard" component={DashboardScreen} options={{ title: 'Dashboard' }} />
  </DashboardStack.Navigator>
);

const OrdersStack = createNativeStackNavigator<OrdersStackParamList>();
const OrdersStackNav: React.FC = () => (
  <OrdersStack.Navigator>
    <OrdersStack.Screen name="OrdersList" component={OrdersScreen} options={{ title: 'Orders' }} />
    <OrdersStack.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Order' }} />
  </OrdersStack.Navigator>
);

const MenuStack = createNativeStackNavigator<MenuStackParamList>();
const MenuStackNav: React.FC = () => (
  <MenuStack.Navigator>
    <MenuStack.Screen name="MenuList" component={MenuScreen} options={{ title: 'Menu' }} />
    <MenuStack.Screen name="MenuItemForm" component={MenuItemFormScreen} options={{ title: 'Item' }} />
    <MenuStack.Screen name="Categories" component={CategoriesScreen} options={{ title: 'Categories' }} />
  </MenuStack.Navigator>
);

const TablesStack = createNativeStackNavigator<TablesStackParamList>();
const TablesStackNav: React.FC = () => (
  <TablesStack.Navigator>
    <TablesStack.Screen name="TablesList" component={TablesScreen} options={{ title: 'Tables' }} />
    <TablesStack.Screen name="QrDetail" component={QrDetailScreen} options={{ title: 'QR Code' }} />
  </TablesStack.Navigator>
);

const SettingsStack = createNativeStackNavigator<SettingsStackParamList>();
const SettingsStackNav: React.FC = () => (
  <SettingsStack.Navigator>
    <SettingsStack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    <SettingsStack.Screen name="EditProfile" component={EditProfileScreen} options={{ title: 'Profile' }} />
  </SettingsStack.Navigator>
);

const Tab = createBottomTabNavigator<MainTabParamList>();

const tabIcon =
  (name: string) =>
  ({ color, size }: { color: string; size: number }) =>
    <MaterialIcons name={name} color={color} size={size} />;

export const MainNavigator: React.FC = () => {
  return (
    <Tab.Navigator
      initialRouteName="OrdersTab"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
      }}
    >
      <Tab.Screen
        name="DashboardTab"
        component={DashboardStackNav}
        options={{ title: 'Home', tabBarIcon: tabIcon('home') }}
      />
      <Tab.Screen
        name="OrdersTab"
        component={OrdersStackNav}
        options={{ title: 'Orders', tabBarIcon: tabIcon('receipt-long') }}
      />
      <Tab.Screen
        name="MenuTab"
        component={MenuStackNav}
        options={{ title: 'Menu', tabBarIcon: tabIcon('restaurant-menu') }}
      />
      <Tab.Screen
        name="TablesTab"
        component={TablesStackNav}
        options={{ title: 'Tables', tabBarIcon: tabIcon('qr-code-2') }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNav}
        options={{ title: 'Settings', tabBarIcon: tabIcon('settings') }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    borderTopColor: colors.border,
    paddingTop: 4,
  },
  tabLabel: {
    fontSize: typography.size.xs,
    fontWeight: typography.weight.medium,
    marginBottom: 2,
  },
});
