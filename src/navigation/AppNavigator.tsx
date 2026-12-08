import {
  createNativeStackNavigator,
} from '@react-navigation/native-stack';

import AddHabitScreen from '../screens/AddHabitScreen';
import DashboardScreen from '../screens/DashboardScreen';
import EditHabitScreen from '../screens/EditHabitScreen';
import { RootStackParamList } from './navigationTypes';
import StatisticsScreen from '../screens/StatisticsScreen';

const Stack =
  createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#0F172A',
        },
        headerTintColor: '#F8FAFC',
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerShadowVisible: false,
        contentStyle: {
          backgroundColor: '#0F172A',
        },
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
  name="Statistics"
  component={StatisticsScreen}
  options={{
    headerShown: false,
  }}
/>

      <Stack.Screen
        name="AddHabit"
        component={AddHabitScreen}
        options={{
          headerShown: false,
        }}
      />

      <Stack.Screen
        name="EditHabit"
        component={EditHabitScreen}
        options={{
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}