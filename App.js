// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from './src/context/AuthContext';
import { FavoritesProvider } from './src/context/FavoritesContext';
import { FiltersProvider } from './src/context/FiltersContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';

import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import HomeScreen from './src/screens/HomeScreen';
import SearchFilterScreen from './src/screens/SearchFilterScreen';
import PostPropertyScreen from './src/screens/PostPropertyScreen';
import FavoritesScreen from './src/screens/FavoritesScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import PropertyDetailScreen from './src/screens/PropertyDetailScreen';
import BookingScreen from './src/screens/BookingScreen';
import PaymentWebView from './src/screens/PaymentWebView';
import MyListingsScreen from './src/screens/MyListingsScreen';
import MyBookingsScreen from './src/screens/MyBookingsScreen';
import BoostListingsScreen from './src/screens/BoostListingsScreen';
import RefundRequestScreen from './src/screens/RefundRequestScreen';
import MyRefundsScreen from './src/screens/MyRefundsScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const tabBarBackgroundColor = isDarkMode ? '#14141C' : '#FFFFFF';
  const tabBarBorderColor = isDarkMode ? '#2A2A3A' : '#E5E7EB';
  const tabBarInactiveColor = isDarkMode ? '#808090' : '#9CA3AF';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;
          if (route.name === 'Home') iconName = focused ? 'home' : 'home-outline';
          else if (route.name === 'Search') iconName = focused ? 'search' : 'search-outline';
          else if (route.name === 'Post') iconName = focused ? 'add-circle' : 'add-circle-outline';
          else if (route.name === 'Favorites') iconName = focused ? 'heart' : 'heart-outline';
          else if (route.name === 'Profile') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#B59A7A',
        tabBarInactiveTintColor: tabBarInactiveColor,
        headerShown: false,
        tabBarStyle: {
          paddingBottom: 10,
          height: 70,
          backgroundColor: tabBarBackgroundColor,
          borderTopWidth: 1,
          borderTopColor: tabBarBorderColor,
        },
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
          color: isDarkMode ? '#F0F0F5' : '#111827',
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Search" component={SearchFilterScreen} />
      <Tab.Screen name="Post" component={PostPropertyScreen} />
      <Tab.Screen name="Favorites" component={FavoritesScreen} />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        // Pass any props if needed
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return null; // or a loading spinner
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </>
      ) : (
        <>
          <Stack.Screen name="Main" component={MainTabs} />
          <Stack.Screen name="PropertyDetail" component={PropertyDetailScreen} />
          <Stack.Screen name="Booking" component={BookingScreen} />
          <Stack.Screen name="PaymentWebView" component={PaymentWebView} />
          <Stack.Screen name="MyListings" component={MyListingsScreen} />
          <Stack.Screen name="MyBookings" component={MyBookingsScreen} />
          <Stack.Screen name="BoostListings" component={BoostListingsScreen} />
          <Stack.Screen name="RefundRequest" component={RefundRequestScreen} />
          <Stack.Screen name="MyRefunds" component={MyRefundsScreen} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <FiltersProvider>
            <FavoritesProvider>
              <NavigationContainer>
                <SafeAreaView style={{ flex: 1 }}>
                  <AppNavigator />
                </SafeAreaView>
              </NavigationContainer>
            </FavoritesProvider>
          </FiltersProvider>
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}