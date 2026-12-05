import React, { useEffect, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { BRAND_CONFIG, type Profile } from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface ProfileScreenProps {
  userId: string | null;
  onRequireLogin: () => void;
}

export function ProfileScreen({ userId, onRequireLogin }: ProfileScreenProps) {
  const [profile, setProfile] = useState<Profile | null>(null);

  useEffect(() => {
    if (!userId) {
      setProfile(null);
      return;
    }
    let active = true;
    async function loadProfile() {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .maybeSingle();
      if (active && data) {
        setProfile(data as Profile);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [userId]);

  async function handleSignOut() {
    await supabase.auth.signOut();
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Profile &amp; Support</Text>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Account</Text>
        {userId ? (
          <>
            <Text style={styles.rowText}>
              Name: {profile?.full_name ?? "Not set"}
            </Text>
            <Text style={styles.rowText}>
              Phone: {profile?.phone ?? "Verified session"}
            </Text>
            <Pressable style={styles.secondaryBtn} onPress={handleSignOut}>
              <Text style={styles.secondaryBtnText}>Sign Out</Text>
            </Pressable>
          </>
        ) : (
          <>
            <Text style={styles.rowText}>You are browsing without signing in.</Text>
            <Pressable style={styles.primaryBtn} onPress={onRequireLogin}>
              <Text style={styles.primaryBtnText}>Sign In with Mobile OTP</Text>
            </Pressable>
          </>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>{BRAND_CONFIG.defaultCity} Operations Support</Text>
        <Text style={styles.rowText}>Email: {BRAND_CONFIG.supportEmail}</Text>
        <Pressable
          style={styles.secondaryBtn}
          onPress={() => Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`)}
        >
          <Text style={styles.secondaryBtnText}>
            Call Support ({BRAND_CONFIG.supportPhone})
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: theme.spacing.xl,
    gap: theme.spacing.lg
  },
  heading: {
    fontSize: 24,
    fontWeight: "700",
    color: theme.colors.primary
  },
  card: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: theme.spacing.xl,
    gap: theme.spacing.md
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: theme.colors.primary
  },
  rowText: {
    fontSize: 14,
    color: theme.colors.textSecondary
  },
  primaryBtn: {
    backgroundColor: theme.colors.accent,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center"
  },
  primaryBtnText: {
    color: theme.colors.onDark,
    fontWeight: "700",
    fontSize: 14
  },
  secondaryBtn: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    alignItems: "center"
  },
  secondaryBtnText: {
    color: theme.colors.primary,
    fontWeight: "600",
    fontSize: 14
  }
});
