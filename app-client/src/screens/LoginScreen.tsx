import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { supabase } from "../lib/supabase";
import { theme } from "../theme/tokens";

interface LoginScreenProps {
  onContinuePreview: () => void;
}

export function LoginScreen({ onContinuePreview }: LoginScreenProps) {
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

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
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.heroBanner}>
          <Image
            source={require("../../assets/images/hero-chauffeur.jpg")}
            style={styles.heroImage}
            resizeMode="cover"
          />
          <View style={styles.header}>
            <Text style={styles.cityTag}>
              {BRAND_CONFIG.defaultCity} · {BRAND_CONFIG.defaultState}
            </Text>
            <Text style={styles.title}>{BRAND_CONFIG.appName}</Text>
            <Text style={styles.subtitle}>{BRAND_CONFIG.tagline}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Customer Sign In</Text>
          <Text style={styles.cardHint}>
            Sign in with your mobile number to book a verified driver or track
            your showroom delivery.
          </Text>

          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            value={phone}
            onChangeText={setPhone}
            placeholder="9876543210"
            placeholderTextColor={theme.colors.textSecondary}
            keyboardType="phone-pad"
            autoComplete="tel"
            editable={!loading}
          />

          {otpSent && (
            <>
              <Text style={styles.label}>OTP Code</Text>
              <TextInput
                style={styles.input}
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter 6-digit OTP"
                placeholderTextColor={theme.colors.textSecondary}
                keyboardType="number-pad"
                editable={!loading}
              />
            </>
          )}

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          {statusMessage && (
            <View style={styles.infoBox}>
              <Text style={styles.infoText}>{statusMessage}</Text>
            </View>
          )}

          <Pressable
            style={[styles.primaryBtn, loading && styles.btnDisabled]}
            onPress={otpSent ? handleVerifyOtp : handleSendOtp}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color={theme.colors.onDark} />
            ) : (
              <Text style={styles.primaryBtnText}>
                {otpSent ? "Verify & Sign In" : "Send OTP"}
              </Text>
            )}
          </Pressable>

          {otpSent && (
            <Pressable
              style={styles.linkBtn}
              onPress={() => {
                setOtpSent(false);
                setOtp("");
                setErrorMessage(null);
                setStatusMessage(null);
              }}
            >
              <Text style={styles.linkBtnText}>Change mobile number</Text>
            </Pressable>
          )}
        </View>

        <Pressable style={styles.browseBtn} onPress={onContinuePreview}>
          <Text style={styles.browseBtnText}>
            Explore App Sections Without Signing In
          </Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flexGrow: 1,
    justifyContent: "center",
    padding: theme.spacing.xxl,
    gap: theme.spacing.xl
  },
  heroBanner: {
    backgroundColor: theme.colors.card,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: "hidden"
  },
  heroImage: {
    width: "100%",
    height: 170
  },
  header: {
    padding: theme.spacing.lg,
    gap: 4
  },
  cityTag: {
    fontSize: 12,
    fontWeight: "600",
    color: theme.colors.accent
  },
  title: {
    fontSize: 32,
    fontWeight: "700",
    color: theme.colors.primary
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: theme.colors.textSecondary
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
    fontSize: 18,
    fontWeight: "700",
    color: theme.colors.primary
  },
  cardHint: {
    fontSize: 13.5,
    lineHeight: 20,
    color: theme.colors.textSecondary
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textPrimary,
    marginTop: 4
  },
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
  primaryBtn: {
    backgroundColor: theme.colors.accent,
    borderRadius: theme.radius.md,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4
  },
  btnDisabled: {
    opacity: 0.6
  },
  primaryBtnText: {
    color: theme.colors.onDark,
    fontSize: 15,
    fontWeight: "700"
  },
  linkBtn: {
    alignItems: "center",
    paddingVertical: 6
  },
  linkBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.secondary
  },
  errorBox: {
    backgroundColor: theme.colors.dangerSoft,
    borderRadius: theme.radius.sm,
    padding: 10
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  },
  infoBox: {
    backgroundColor: theme.colors.accentSoft,
    borderRadius: theme.radius.sm,
    padding: 10
  },
  infoText: {
    color: theme.colors.accentHover,
    fontSize: 13
  },
  browseBtn: {
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  browseBtnText: {
    fontSize: 13.5,
    fontWeight: "600",
    color: theme.colors.primary
  }
});
