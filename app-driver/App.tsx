import React, { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import type { Session } from "@supabase/supabase-js";
import type { Booking } from "@drivepro/shared";
import { supabase } from "./src/lib/supabase";
import { TabBar, type DriverTab } from "./src/components/TabBar";
import { LoginScreen } from "./src/screens/LoginScreen";
import { JobsScreen } from "./src/screens/JobsScreen";
import { ActiveJobScreen } from "./src/screens/ActiveJobScreen";
import { EarningsScreen } from "./src/screens/EarningsScreen";
import { ProfileScreen } from "./src/screens/ProfileScreen";
import { theme } from "./src/theme/tokens";

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [browsingGuest, setBrowsingGuest] = useState(false);
  const [activeTab, setActiveTab] = useState<DriverTab>("jobs");
  const [selectedJob, setSelectedJob] = useState<Booking | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession ?? null);
        if (nextSession) {
          setBrowsingGuest(false);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  const userId = session?.user?.id ?? null;
  const showAppShell = Boolean(userId) || browsingGuest;

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar style="dark" />
        {!showAppShell ? (
          <LoginScreen onContinuePreview={() => setBrowsingGuest(true)} />
        ) : (
          <View style={styles.shell}>
            <View style={styles.content}>
              {activeTab === "jobs" && (
                <JobsScreen
                  userId={userId}
                  onOpenActiveJob={(booking) => {
                    setSelectedJob(booking);
                    setActiveTab("active");
                  }}
                  onRequireLogin={() => setBrowsingGuest(false)}
                />
              )}
              {activeTab === "active" && (
                <ActiveJobScreen
                  userId={userId}
                  booking={selectedJob}
                  onUpdated={(next) => setSelectedJob(next)}
                  onGoToJobs={() => setActiveTab("jobs")}
                />
              )}
              {activeTab === "earnings" && (
                <EarningsScreen
                  userId={userId}
                  onRequireLogin={() => setBrowsingGuest(false)}
                />
              )}
              {activeTab === "profile" && (
                <ProfileScreen
                  userId={userId}
                  onRequireLogin={() => setBrowsingGuest(false)}
                />
              )}
            </View>
            <TabBar activeTab={activeTab} onSelect={setActiveTab} />
          </View>
        )}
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
    flex: 1
  },
  content: {
    flex: 1
  }
});
