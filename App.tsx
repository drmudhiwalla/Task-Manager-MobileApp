import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider, useAuth } from './src/auth';
import { Loading } from './src/ui';
import LoginScreen from './src/screens/LoginScreen';
import StaffHome from './src/screens/staff/StaffHome';
import StaffTask from './src/screens/staff/StaffTask';
import CheckInCamera from './src/screens/staff/CheckInCamera';
import Checkout from './src/screens/staff/Checkout';
import ManagerHome from './src/screens/manager/ManagerHome';
import Tasks from './src/screens/manager/Tasks';
import TaskForm from './src/screens/manager/TaskForm';
import Staff from './src/screens/manager/Staff';
import Review from './src/screens/manager/Review';

const Stack = createNativeStackNavigator();

function Routes() {
  const { user, loading } = useAuth();
  if (loading) return <Loading />;
  return (
    <Stack.Navigator>
      {!user ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : user.role === 'manager' ? (
        <>
          <Stack.Screen name="Home" component={ManagerHome} options={{ title: 'Manager' }} />
          <Stack.Screen name="Tasks" component={Tasks} />
          <Stack.Screen name="TaskForm" component={TaskForm} options={{ title: 'Task' }} />
          <Stack.Screen name="Staff" component={Staff} />
          <Stack.Screen name="Review" component={Review} options={{ title: 'Daily review' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="StaffHome" component={StaffHome} options={{ title: 'My day' }} />
          <Stack.Screen name="StaffTask" component={StaffTask} options={{ title: 'Task' }} />
          <Stack.Screen name="Camera" component={CheckInCamera} options={{ title: 'Check-in photo' }} />
          <Stack.Screen name="Checkout" component={Checkout} options={{ title: 'Check out' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Routes />
        <StatusBar style="auto" />
      </NavigationContainer>
    </AuthProvider>
  );
}
