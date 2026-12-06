import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import LoginScreen from './src/screens/LoginScreen';
import MainScreen from './src/screens/MainScreen';
import SectionDetailScreen from './src/screens/SectionDetailScreen';
import MyActivityScreen from './src/screens/MyActivityScreen';
import ScheduleScreen from './src/screens/ScheduleScreen';
import TrainerScreen from './src/screens/TrainerScreen';
import AdminScreen from './src/screens/AdminScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator>
      <Tab.Screen name="Секции" component={MainScreen} options={{ tabBarIcon: ({ color }) => <Ionicons name="list" size={24} color={color} /> }} />
      <Tab.Screen name="Мои занятия" component={MyActivityScreen} options={{ tabBarIcon: ({ color }) => <Ionicons name="calendar" size={24} color={color} /> }} />
      <Tab.Screen name="Тренер" component={TrainerScreen} options={{ tabBarIcon: ({ color }) => <Ionicons name="briefcase" size={24} color={color} /> }} />
      <Tab.Screen name="Админ" component={AdminScreen} options={{ tabBarIcon: ({ color }) => <Ionicons name="server" size={24} color={color} /> }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="SectionDetail" component={SectionDetailScreen} options={{ title: 'О секции' }} />
        <Stack.Screen name="Schedule" component={ScheduleScreen} options={{ title: 'Расписание' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
