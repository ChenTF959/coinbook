import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Text } from 'react-native';

// ==================== 屏幕组件导入 ====================

import HomeScreen from '../screens/HomeScreen';
import StatsScreen from '../screens/StatsScreen';
import AccountScreen from '../screens/AccountScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SyncSettingsScreen from '../screens/SyncSettingsScreen';
import SyncResultScreen from '../screens/SyncResultScreen';
import LoginScreen from '../screens/LoginScreen';
import BillDetailScreen from '../screens/BillDetailScreen';

// ==================== Stack 导航 ====================

const HomeStack = createNativeStackNavigator();
const StatsStack = createNativeStackNavigator();
const AccountsStack = createNativeStackNavigator();
const ProfileStack = createNativeStackNavigator();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator>
      <HomeStack.Screen name="HomeMain" component={HomeScreen} options={{ title: '首页' }} />
      <HomeStack.Screen name="BillDetail" component={BillDetailScreen} options={{ title: '账单详情' }} />
      <HomeStack.Screen name="SyncResult" component={SyncResultScreen} options={{ title: '同步结果' }} />
    </HomeStack.Navigator>
  );
}

function StatsStackNavigator() {
  return (
    <StatsStack.Navigator>
      <StatsStack.Screen name="StatsMain" component={StatsScreen} options={{ title: '统计' }} />
    </StatsStack.Navigator>
  );
}

function AccountsStackNavigator() {
  return (
    <AccountsStack.Navigator>
      <AccountsStack.Screen name="AccountsMain" component={AccountScreen} options={{ title: '账户' }} />
    </AccountsStack.Navigator>
  );
}

function ProfileStackNavigator() {
  return (
    <ProfileStack.Navigator>
      <ProfileStack.Screen name="ProfileMain" component={ProfileScreen} options={{ title: '我的' }} />
      <ProfileStack.Screen name="SyncSettings" component={SyncSettingsScreen} options={{ title: '同步设置' }} />
      <ProfileStack.Screen name="Login" component={LoginScreen} options={{ title: '登录', headerShown: false }} />
    </ProfileStack.Navigator>
  );
}

// ==================== Tab 图标（简单文本占位） ====================

const tabIcons: Record<string, string> = {
  Home: '🏠',
  Stats: '📊',
  Accounts: '💳',
  Profile: '👤',
};

// ==================== 底部 Tab 导航 ====================

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          const icon = tabIcons[route.name] || '📄';
          return React.createElement(Text, { style: { color, fontSize: size } }, icon);
        },
        tabBarActiveTintColor: '#1677FF',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: {
          height: 56,
          paddingBottom: 6,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
        },
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeStackNavigator}
        options={{ tabBarLabel: '首页' }}
      />
      <Tab.Screen
        name="Stats"
        component={StatsStackNavigator}
        options={{ tabBarLabel: '统计' }}
      />
      <Tab.Screen
        name="Accounts"
        component={AccountsStackNavigator}
        options={{ tabBarLabel: '账户' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileStackNavigator}
        options={{ tabBarLabel: '我的' }}
      />
    </Tab.Navigator>
  );
}