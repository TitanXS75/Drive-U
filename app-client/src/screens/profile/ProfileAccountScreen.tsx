import React, { useEffect, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { SectionCard } from "../../components/ui/SectionCard";
import { useClientApp } from "../../context/ClientAppContext";
import { theme, typography } from "../../theme/tokens";
import { ProfilePageHeader } from "./ProfilePageHeader";

export function ProfileAccountScreen() {
  const {
    userId,
    setBrowsingGuest,
    profile,
    updateCustomerProfile,
    signOut
  } = useClientApp();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setEmail(profile?.email ?? "");
  }, [profile]);

  async function handleSaveAccount() {
    setSavingProfile(true);
    setSaveMessage(null);
    const err = await updateCustomerProfile({ fullName, email });
    setSaveMessage(err ?? "Account profile updated.");
    setSavingProfile(false);
  }

  return (
    <View style={styles.root}>
      <ProfilePageHeader
        title="Account"
        subtitle="Manage your name, email & login session"
        badgeLabel={userId ? "VERIFIED" : "GUEST"}
        badgeTone={userId ? "accent" : "neutral"}
      />

      <KeyboardAvoidingView
        style={styles.flex1}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.scrollBody}
          keyboardShouldPersistTaps="handled"
        >
          <SectionCard>
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>Customer Details</Text>
              <Badge
                label={userId ? "Signed In" : "Guest Preview"}
                tone={userId ? "accent" : "neutral"}
              />
            </View>

            {userId ? (
              <>
                <Text style={typography.caption}>
                  Mobile: {profile?.phone ?? "Verified session"}
                </Text>

                <Text style={typography.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Your full name"
                  placeholderTextColor={theme.colors.textMuted}
                />

                <Text style={typography.label}>Email (optional)</Text>
                <TextInput
                  style={styles.input}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                {saveMessage && (
                  <Text style={typography.caption}>{saveMessage}</Text>
                )}

                <View style={styles.rowGap}>
                  <Button
                    title="Save Details"
                    variant="accent"
                    loading={savingProfile}
                    style={styles.flex1}
                    onPress={handleSaveAccount}
                  />
                  <Button
                    title="Sign Out"
                    variant="outline"
                    style={styles.flex1}
                    onPress={signOut}
                  />
                </View>
              </>
            ) : (
              <>
                <Text style={typography.body}>
                  You are browsing without signing in. Sign in with your mobile
                  number to submit bookings and manage your profile.
                </Text>
                <Button
                  title="Sign In with Mobile OTP"
                  variant="accent"
                  onPress={() => setBrowsingGuest(false)}
                />
              </>
            )}
          </SectionCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    minWidth: 0,
    overflow: "hidden",
    backgroundColor: theme.colors.background
  },
  flex1: { flex: 1 },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  rowGap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 14.5,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.background
  }
});
