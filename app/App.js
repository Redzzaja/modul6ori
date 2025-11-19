import React, { useEffect, useState, useCallback } from "react";
import { View, ActivityIndicator, Image, StyleSheet, Text } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createMaterialTopTabNavigator } from "@react-navigation/material-top-tabs"; // Navigasi Gesture
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import * as SplashScreen from "expo-splash-screen"; // API Splash Screen
import { SafeAreaProvider } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";

import { AuthProvider, useAuth } from "./src/context/AuthContext";
import { MonitoringScreen } from "./src/screens/MonitoringScreen";
import { ControlScreen } from "./src/screens/ControlScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { assertConfig } from "./src/services/config";

const Tab = createMaterialTopTabNavigator();
const Stack = createNativeStackNavigator();

// --- 1. Komponen Navigasi Utama (Gesture Enabled) ---
function MainTabs() {
  return (
    <Tab.Navigator
      tabBarPosition="bottom" // Posisi di bawah
      screenOptions={({ route }) => ({
        swipeEnabled: true, // Fitur Swipe
        tabBarActiveTintColor: "#2563eb",
        tabBarInactiveTintColor: "#94a3b8",
        tabBarIndicatorStyle: { top: 0 },
        tabBarStyle: {
          backgroundColor: "#f8f9fb",
          borderTopWidth: 1,
          borderColor: "#eee",
        },
        tabBarShowLabel: false, // Opsional: Sembunyikan label jika ingin ikon saja
        tabBarIcon: ({ color }) => {
          let iconName = "alert";
          if (route.name === "Monitoring") iconName = "analytics";
          else if (route.name === "Control") iconName = "options";
          else if (route.name === "Profil") iconName = "person";
          return <Ionicons name={iconName} size={24} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Monitoring" component={MonitoringScreen} />
      <Tab.Screen name="Control" component={ControlScreen} />
      <Tab.Screen name="Profil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// --- 2. Komponen Root Navigator (Login vs Main) ---
function RootNavigator() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen
            name="Guest"
            component={MonitoringScreen}
            options={{
              headerShown: true,
              title: "Monitoring (Tamu)",
              headerStyle: { backgroundColor: "#f8f9fb" },
            }}
          />
        </>
      ) : (
        <Stack.Screen name="Main" component={MainTabs} />
      )}
    </Stack.Navigator>
  );
}

// --- 3. App Entry Point (Splash Screen Logic) ---
export default function App() {
  const [appIsReady, setAppIsReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Hentikan splash bawaan secepat mungkin
        await SplashScreen.hideAsync();

        assertConfig();

        // Tahan di Splash Custom selama 3 detik (Untuk Demo)
        await new Promise((resolve) => setTimeout(resolve, 3000));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppIsReady(true);
      }
    }
    prepare();
  }, []);

  // TAMPILKAN SPLASH SCREEN CUSTOM
  if (!appIsReady) {
    return (
      <View style={styles.splashContainer}>
        <Image
          source={require("./assets/icon.png")}
          style={styles.splashImage}
          resizeMode="contain"
        />
        <Text style={styles.splashTitle}>IOT Watch</Text>
        <Text style={styles.splashSubtitle}>Memuat Data...</Text>
        <ActivityIndicator
          size="large"
          color="#2563eb"
          style={{ marginTop: 30 }}
        />
      </View>
    );
  }

  // TAMPILKAN APLIKASI UTAMA
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <NavigationContainer
          theme={{
            ...DefaultTheme,
            colors: { ...DefaultTheme.colors, background: "#f8f9fb" },
          }}
        >
          <RootNavigator />
        </NavigationContainer>
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 999,
  },
  splashImage: {
    width: 120,
    height: 120,
    marginBottom: 20,
  },
  splashTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1e3a8a",
    letterSpacing: 1,
    marginBottom: 8,
  },
  splashSubtitle: {
    fontSize: 16,
    color: "#64748b",
  },
});
