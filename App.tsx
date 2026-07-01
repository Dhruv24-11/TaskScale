// import React, { useState, useEffect } from 'react';
// import axios from 'axios';
// import { View, Text, StyleSheet, StatusBar } from 'react-native';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import Icon from 'react-native-vector-icons/Ionicons';
// import Login from './screens/Login';
// import Register from './screens/Register';
// import NavTab from './screens/NavTab'; 
// import AllTasksScreen from './screens/AllTasksScreen';
// import TaskDetailScreen from './screens/TaskDetailScreen';
// import CompletedTasksScreen from './screens/CompletedTasksScreen';

// function AccountPlaceholder() { return <View style={{ flex: 1, backgroundColor: '#fcfcfc' }} />; }
// function SettingsPlaceholder() { return <View style={{ flex: 1, backgroundColor: '#fcfcfc' }} />; }
// function ProductsPlaceholder() { return <View style={{ flex: 1, backgroundColor: '#fcfcfc' }} />; }

// const Stack = createNativeStackNavigator();
// const Tab = createBottomTabNavigator();

// const BRAND_COLOR = '#210B2C';

// // This wrapper orchestrates your unchanged NavTab perfectly
// function AuthScreen() {
//   const [activeTab, setActiveTab] = useState<'Login' | 'Register'>('Login');

//   return (
//     <SafeAreaView style={styles.authContainer}>
//       <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
//       {/* Your component used without changes */}
//       <NavTab 
//         active={activeTab} 
//         onLogin={() => setActiveTab('Login')} 
//         onRegister={() => setActiveTab('Register')} 
//       />
      
//       <View style={styles.formViewFrame}>
//         {activeTab === 'Login' ? <Login /> : <Register />}
//       </View>
//     </SafeAreaView>
//   );
// }

// function TabHomeNavigator() {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         headerShown: false,
//         tabBarActiveTintColor: BRAND_COLOR,
//         tabBarInactiveTintColor: '#8E8E93',
//         tabBarStyle: {
//           backgroundColor: '#FFFFFF',
//           borderTopWidth: 0.5,
//           borderTopColor: '#E5E5E5',
//           height: 60,
//           paddingBottom: 8,
//           paddingTop: 8,
//         },
//         tabBarLabelStyle: {
//           fontSize: 11,
//           fontWeight: '500',
//         },
//         tabBarIcon: ({ color, size }) => {
//           let iconName = 'list';
//           if (route.name === 'HomeTasks') iconName = 'home-outline';
//           else if (route.name === 'AllTasks') iconName = 'clipboard-outline';
//           else if (route.name === 'Settings') iconName = 'settings-outline';
//           else if (route.name === 'Products') iconName = 'cube-outline';

//           return <Icon name={iconName} size={size - 2} color={color} />;
//         },
//       })}
//     >
//       <Tab.Screen 
//         name="HomeTasks" 
//         component={AccountPlaceholder} 
//         options={{ title: 'Account' }} 
//       />
//       <Tab.Screen 
//         name="AllTasks" 
//         component={AllTasksScreen} 
//         options={{ title: 'Tasks' }} 
//       />
//       <Tab.Screen 
//         name="Settings" 
//         component={SettingsPlaceholder} 
//         options={{ title: 'Settings' }} 
//       />
//       <Tab.Screen 
//         name="Products" 
//         component={ProductsPlaceholder} 
//         options={{ title: 'Products' }} 
//       />
//     </Tab.Navigator>
//   );
// }
// export default function App() {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Auth">
//         <Stack.Screen name="Auth" component={AuthScreen} />
//         <Stack.Screen name="Tabs" component={TabHomeNavigator} />
//         <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
//         <Stack.Screen name="CompletedTasks" component={CompletedTasksScreen} />
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// }

// const styles = StyleSheet.create({
//   authContainer: {
//     flex: 1,
//     backgroundColor: '#ffffff',
//   },
//   formViewFrame: {
//     flex: 1,
//   },
// });
// REACT QUERY
import "./global.css"
import React from 'react';
import {
  Text,
  View,
  ActivityIndicator,
  ScrollView,
  Image,
  RefreshControl,
} from 'react-native';

import {
  QueryClient,
  QueryClientProvider,
  useQuery,
} from '@tanstack/react-query';
import { SafeAreaView, SafeAreaProvider } from 'react-native-safe-area-context';

const queryClient = new QueryClient();

export default function App() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <Example />
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

function Example() {
  const { isPending, error, data, refetch, isRefetching } = useQuery({
    queryKey: ['repoData'],
    queryFn: () =>
      fetch('https://api.github.com/repos/TanStack/query').then((res) =>
        res.json()
      ),
  });

  // ─── Loading State ──────────────────────────────────────────
  if (isPending) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-gray-50">
        <ActivityIndicator size="large" color="#FF4154" />
        <Text className="mt-3 text-sm text-gray-500 font-medium">
          Loading Extended Repo Data...
        </Text>
      </SafeAreaView>
    );
  }

  // ─── Error State ────────────────────────────────────────────
  if (error) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-gray-50 p-5">
        <View className="bg-red-50 border border-red-200 rounded-xl p-4 w-full">
          {/* FIXED: Changed color-red-700 to text-red-700 */}
          <Text className="text-red-700 text-base font-bold mb-1">✗ Request Failed</Text>
          {/* FIXED: Changed color-red-900 to text-red-900 */}
          <Text className="text-red-900 text-xs font-mono">{error.message}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const createdDate = new Date(data.created_at).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView
        contentContainerStyle={{ padding: 20 }}
        className="space-y-4"
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#FF4154" />
        }
      >
        {/* Main Header Profile Card */}
        <View className="flex-row items-center bg-slate-900 rounded-2xl p-5 mb-4">
          {data.owner?.avatar_url && (
            <Image 
              source={{ uri: data.owner.avatar_url }} 
              /* FIXED: Changed width-14 to w-14 */
              className="w-14 h-14 rounded-full bg-slate-700 mr-4" 
            />
          )}
          <View className="flex-1">
            <Text className="text-xl font-bold text-white">{data.name}</Text>
            <Text className="text-sm text-slate-400 mt-0.5">by {data.owner?.login}</Text>
          </View>
        </View>

        {/* About Info Section */}
        <View className="bg-white rounded-2xl p-4 border border-gray-200 mb-4">
          <Text className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
            About
          </Text>
          <Text className="text-sm text-gray-800 leading-5 mb-4">
            {data.description || 'No description provided.'}
          </Text>
          
          <View className="flex-row justify-between py-2 border-t border-gray-100">
            <Text className="text-sm text-gray-500">Primary Language:</Text>
            <Text className="text-sm font-semibold text-gray-900">{data.language || 'N/A'}</Text>
          </View>
          <View className="flex-row justify-between py-2 border-t border-gray-100">
            <Text className="text-sm text-gray-500">Created On:</Text>
            <Text className="text-sm font-semibold text-gray-900">{createdDate}</Text>
          </View>
        </View>

        {/* Analytics Grid */}
        <Text className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 pl-1">
          Repository Statistics
        </Text>
        
        {/* Row 1 */}
        <View className="flex-row space-x-3 mb-3">
          <View className="flex-1 bg-white rounded-2xl p-4 items-center border border-gray-200">
            <Text className="text-xl mb-1">✨</Text>
            <Text className="text-lg font-bold text-slate-900">
              {data.stargazers_count?.toLocaleString()}
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">Stars</Text>
          </View>

          <View className="flex-1 bg-white rounded-2xl p-4 items-center border border-gray-200">
            <Text className="text-xl mb-1">🍴</Text>
            <Text className="text-lg font-bold text-slate-900">
              {data.forks_count?.toLocaleString()}
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">Forks</Text>
          </View>
        </View>

        {/* Row 2 */}
        <View className="flex-row space-x-3">
          <View className="flex-1 bg-white rounded-2xl p-4 items-center border border-gray-200">
            <Text className="text-xl mb-1">👀</Text>
            <Text className="text-lg font-bold text-slate-900">
              {data.subscribers_count?.toLocaleString()}
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">Watchers</Text>
          </View>

          <View className="flex-1 bg-white rounded-2xl p-4 items-center border border-gray-200">
            <Text className="text-xl mb-1">⚠️</Text>
            <Text className="text-lg font-bold text-slate-900">
              {data.open_issues_count?.toLocaleString()}
            </Text>
            <Text className="text-xs text-gray-500 mt-0.5">Open Issues</Text>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}
// import { View, Text, Pressable } from 'react-native';

// function TaskCard() {
//   return (
//     <View className="bg-white rounded-2xl p-4 mb-3 shadow-sm border border-gray-100">
//       <Text className="text-base font-semibold text-gray-900">Buy groceries</Text>
//       <Text className="text-sm text-gray-500 mt-1">Personal</Text>
//     </View>
//   );
// }
// AXIOS
// import React from 'react';
// import { StatusBar } from 'react-native';
// import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';

// // 1. Import your Axios Demo Screen (adjust the path if it's in a different folder)
// import AxiosDemoScreen from './screens/AxiosDemoScreen'; 

// export default function App() {
//   return (
//     <SafeAreaProvider>
//       {/* Container to handle notches and system bars safely */}
//       <SafeAreaView style={{ flex: 1, backgroundColor: '#210B2C' }}>
//         <StatusBar barStyle="light-content" backgroundColor="#210B2C" />
        
//         {/* 2. Render ONLY the Axios Demo Screen */}
//         <AxiosDemoScreen />
        
//       </SafeAreaView>
//     </SafeAreaProvider>
//   );
// }
// CONTEXT API
// import React from 'react';
// import { ThemeProvider } from './ThemeContext';
// import MainScreen from './MainScreen';

// export default function App() {
//   return (
//     <ThemeProvider>
//       <MainScreen />
//     </ThemeProvider>
//   );
// }