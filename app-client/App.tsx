import React from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { FloatingBookingPill } from "./src/components/FloatingBookingPill";
import { SideNav } from "./src/components/SideNav";
import { TabBar } from "./src/components/TabBar";
import {
  ClientAppProvider,
  useClientApp
} from "./src/context/ClientAppContext";
import { BookDriverScreen } from "./src/screens/BookDriverScreen";
import { BookShowroomScreen } from "./src/screens/BookShowroomScreen";
import { BookingsScreen } from "./src/screens/BookingsScreen";
import { GarageScreen } from "./src/screens/GarageScreen";
import { HomeScreen } from "./src/screens/HomeScreen";
import { LoginScreen } from "./src/screens/LoginScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { theme } from "./src/theme/tokens";
import type { ClientTab } from "./src/types/clientApp";

const DESKTOP_BREAKPOINT = 840;

function ClientShell() {
  const { width } = useWindowDimensions();
  const isWide = width >= DESKTOP_BREAKPOINT;

  const {
    showAppShell,
    activeTab,
    setActiveTab,
    activeBookingRoute,
    closeBookingRoute,
    activeBookings,
    unreadCount
  } = useClientApp();

  if (!showAppShell) {
    return <LoginScreen />;
  }

  const inDedicatedBookingPage =
    activeTab === "home" && Boolean(activeBookingRoute);

  function handleSelectTab(tab: ClientTab) {
    closeBookingRoute();
    setActiveTab(tab);
  }

  return (
    <View style={[styles.shell, isWide && styles.shellWide]}>
      {isWide && <SideNav />}

      <View style={styles.mainArea}>
        <View style={[styles.content, isWide && styles.contentWide]}>
          {activeTab === "home" && !activeBookingRoute && <HomeScreen />}
          {activeTab === "home" &&
            activeBookingRoute?.serviceType === "driver_for_my_car" && (
              <BookDriverScreen />
            )}
          {activeTab === "home" &&
            activeBookingRoute?.serviceType === "showroom_delivery" && (
              <BookShowroomScreen />
            )}
          {activeTab === "bookings" && <BookingsScreen />}
          {activeTab === "garage" && <GarageScreen />}
          {activeTab === "profile" && <ProfileScreen />}
        </View>

        {!isWide && !inDedicatedBookingPage && (
          <View style={styles.floatingDock} pointerEvents="box-none">
            <FloatingBookingPill />
            <TabBar
              activeTab={activeTab}
              onSelect={handleSelectTab}
              activeBookingsCount={activeBookings.length}
              unreadAlertsCount={unreadCount}
            />
          </View>
        )}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        <ClientAppProvider>
          <ClientShell />
        </ClientAppProvider>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: theme.colors.background
  },
  shell: {
    flex: 1,
    minWidth: 0
  },
  shellWide: {
    flexDirection: "row"
  },
  mainArea: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    position: "relative"
  },
  content: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden"
  },
  contentWide: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center"
  },
  floatingDock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0
  }
});
