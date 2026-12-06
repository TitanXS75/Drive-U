import React, { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { SectionCard } from "../components/ui/SectionCard";
import { useClientApp } from "../context/ClientAppContext";
import { supabase } from "../lib/supabase";
import { theme, typography } from "../theme/tokens";

export function LoginScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;
  const { setBrowsingGuest, setActiveTab } = useClientApp();

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setTimeout(() => setResendCooldown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendCooldown]);

  const normalizedPhone = phone.trim().startsWith("+")
    ? phone.trim()
    : `${BRAND_CONFIG.countryCallingCode}${phone.trim()}`;

  async function handleSendOtp() {
    setErrorMessage(null);
    setStatusMessage(null);
    if (phone.trim().length < 10) {
      setErrorMessage("Enter a valid 10-digit mobile number.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: normalizedPhone
      });
      if (error) {
        setErrorMessage(error.message);
      } else {
        setOtpSent(true);
        setResendCooldown(60);
        setStatusMessage(`Verification code sent to ${normalizedPhone}.`);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to send OTP right now."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyOtp() {
    setErrorMessage(null);
    setStatusMessage(null);
    if (otp.trim().length < 4) {
      setErrorMessage("Enter the verification code received via SMS.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: normalizedPhone,
        token: otp.trim(),
        type: "sms"
      });
      if (error) {
        setErrorMessage(error.message);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to verify OTP right now."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView
        contentContainerStyle={[styles.container, isWide && styles.containerWide]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.column, isWide && styles.columnWide]}>
          <View style={styles.heroBanner}>
            <Image
              source={require("../../assets/images/hero-chauffeur.jpg")}
              style={styles.heroImage}
              resizeMode="cover"
            />
            <View style={styles.header}>
              <Text style={typography.largeTitle}>{BRAND_CONFIG.appName}</Text>
              <Text style={typography.body}>{BRAND_CONFIG.tagline}</Text>
              <View style={styles.badgeRow}>
                <Badge
                  label={`${BRAND_CONFIG.defaultCity} · ${BRAND_CONFIG.defaultState}`}
                  tone="accent"
                />
                <Badge label="Verified Drivers" tone="secondary" />
              </View>
            </View>
          </View>

          <SectionCard>
            <Text style={typography.sectionTitle}>Customer Sign In</Text>
            <Text style={typography.body}>
              Sign in with your mobile number to book a vetted driver for your
              car or track a showroom delivery.
            </Text>

            <View style={styles.fieldGroup}>
              <Text style={typography.label}>Mobile Number</Text>
              <View style={styles.phoneRow}>
                <View style={styles.codeBox}>
                  <Text style={styles.codeText}>
                    {BRAND_CONFIG.countryCallingCode}
                  </Text>
                </View>
                <TextInput
                  style={[styles.input, styles.phoneInput]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  editable={!loading}
                />
              </View>
            </View>

            {otpSent && (
              <View style={styles.fieldGroup}>
                <Text style={typography.label}>OTP Code</Text>
                <TextInput
                  style={styles.input}
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor={theme.colors.textMuted}
                  keyboardType="number-pad"
                  editable={!loading}
                />
              </View>
            )}

            {errorMessage && (
              <View style={styles.errorBox}>
                <Text style={styles.errorText} selectable>
                  {errorMessage}
                </Text>
              </View>
            )}

            {statusMessage && (
              <View style={styles.infoBox}>
                <Text style={styles.infoText}>{statusMessage}</Text>
              </View>
            )}

            <Button
              title={otpSent ? "Verify & Sign In" : "Send OTP"}
              variant="accent"
              loading={loading}
              onPress={otpSent ? handleVerifyOtp : handleSendOtp}
            />

            {otpSent && (
              <View style={styles.otpLinks}>
                <Pressable
                  onPress={() => {
                    setOtpSent(false);
                    setOtp("");
                    setErrorMessage(null);
                    setStatusMessage(null);
                  }}
                >
                  <Text style={styles.linkText}>Change mobile number</Text>
                </Pressable>
                <Pressable
                  disabled={resendCooldown > 0}
                  onPress={handleSendOtp}
                >
                  <Text
                    style={[
                      styles.linkText,
                      resendCooldown > 0 && { color: theme.colors.textMuted }
                    ]}
                  >
                    {resendCooldown > 0
                      ? `Resend in ${resendCooldown}s`
                      : "Resend OTP"}
                  </Text>
                </Pressable>
              </View>
            )}
          </SectionCard>

          <Button
            title="Explore App Without Signing In"
            variant="outline"
            onPress={() => {
              setActiveTab("home");
              setBrowsingGuest(true);
            }}
          />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    padding: theme.spacing.xl,
    justifyContent: "center"
  },
  containerWide: {
    alignItems: "center",
    paddingVertical: theme.spacing.xxxl
  },
  column: {
    width: "100%",
    gap: theme.spacing.lg
  },
  columnWide: {
    maxWidth: 460
  },
  heroBanner: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderCurve: "continuous",
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden",
    boxShadow: theme.shadows.card
  },
  heroImage: {
    width: "100%",
    height: 170
  },
  header: {
    padding: theme.spacing.lg,
    gap: 6
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4
  },
  fieldGroup: {
    gap: 6
  },
  phoneRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  codeBox: {
    paddingHorizontal: 14,
    justifyContent: "center",
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted
  },
  codeText: {
    fontSize: 15,
    fontWeight: "700",
    color: theme.colors.textPrimary
  },
  phoneInput: { flex: 1 },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.background
  },
  otpLinks: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 4
  },
  linkText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.secondary
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    borderRadius: theme.radius.sm,
    padding: 10
  },
  errorText: { color: theme.colors.danger, fontSize: 13 },
  infoBox: {
    backgroundColor: theme.colors.accentSoft,
    borderRadius: theme.radius.sm,
    padding: 10
  },
  infoText: { color: theme.colors.accentHover, fontSize: 13 }
});
