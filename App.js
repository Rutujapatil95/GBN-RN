import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from './Components/Screens/SplashScreen';
import LoginScreen from './Components/Screens/LoginScreen';
import RegisterScreen from './Components/Screens/RegisterScreen';
import GenerateScreen from './Components/Screens/GenerateScreen';
import PreviewScreen from './Components/Screens/PreviewScreen';
import StatusScreen from './Components/Screens/StatusScreen';
import AllProfilesScreen from './Components/Screens/AllProfilesScreen';
import ResetPasswordScreen from './Components/Screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator();

const linking = {
  prefixes: ['gbn://'],
  config: {
    screens: {
      ResetPassword: 'reset-password',
    },
  },
};

export default function App() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Generate" component={GenerateScreen} />
        <Stack.Screen name="Preview" component={PreviewScreen} />
        <Stack.Screen name="Status" component={StatusScreen} />
        <Stack.Screen name="AllProfiles" component={AllProfilesScreen} />
        <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
