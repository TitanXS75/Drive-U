import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { AppIcon } from "../../components/ui/AppIcon";
import { Badge } from "../../components/ui/Badge";
import { SectionCard } from "../../components/ui/SectionCard";
import { useClientApp } from "../../context/ClientAppContext";
import {
  APP_LANGUAGE_OPTIONS,
  DRIVER_SPOKEN_LANGUAGES
} from "../../data/clientCatalog";
import { theme, typography } from "../../theme/tokens";
import { ProfilePageHeader } from "./ProfilePageHeader";

export function ProfileSettingsScreen() {
  const { appSettings, updateAppSettings } = useClientApp();

  const activeLanguage = useMemo(
    () =>
      APP_LANGUAGE_OPTIONS.find((l) => l.key === appSettings.language) ??
      APP_LANGUAGE_OPTIONS[0],
    [appSettings.language]
  );

  return (
    <View style={styles.root}>
      <ProfilePageHeader
        title="Settings"
        subtitle="Language, default vehicle transmission & city"
        badgeLabel={activeLanguage.nativeLabel}
        badgeTone="secondary"
      />

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <SectionCard>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={typography.sectionTitle}>App Language</Text>
              <Text style={typography.caption}>
                Choose your preferred display language across DrivePro
              </Text>
            </View>
            <AppIcon
              name="language-outline"
              size={22}
              color={theme.colors.secondary}
            />
          </View>

          <View style={styles.rowGap}>
            {APP_LANGUAGE_OPTIONS.map((lang) => {
              const active = appSettings.language === lang.key;
              return (
                <Pressable
                  key={lang.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => updateAppSettings({ language: lang.key })}
                  style={[
                    styles.choiceChip,
                    active && styles.choiceChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive
                    ]}
                  >
                    {lang.nativeLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SectionCard>

        <SectionCard>
          <Text style={typography.sectionTitle}>Default Car Transmission</Text>
          <Text style={typography.body}>
            Pre-selected when starting a new Driver for My Car request if no
            primary car is saved in My Garage.
          </Text>
          <View style={styles.rowGap}>
            {(["manual", "automatic"] as const).map((tx) => {
              const active = appSettings.defaultTransmission === tx;
              return (
                <Pressable
                  key={tx}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() => updateAppSettings({ defaultTransmission: tx })}
                  style={[
                    styles.choiceChip,
                    active && styles.choiceChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive
                    ]}
                  >
                    {tx === "manual" ? "Manual" : "Automatic"}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SectionCard>

        <SectionCard>
          <Text style={typography.sectionTitle}>
            Preferred Driver Spoken Language
          </Text>
          <Text style={typography.body}>
            Applied as the default driver language preference on new bookings.
          </Text>
          <View style={styles.rowGap}>
            {DRIVER_SPOKEN_LANGUAGES.map((lang) => {
              const active = appSettings.preferredDriverLanguage === lang.key;
              return (
                <Pressable
                  key={lang.key}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  onPress={() =>
                    updateAppSettings({ preferredDriverLanguage: lang.key })
                  }
                  style={[
                    styles.choiceChip,
                    active && styles.choiceChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.choiceText,
                      active && styles.choiceTextActive
                    ]}
                  >
                    {lang.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </SectionCard>

        <SectionCard tone="muted">
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={typography.sectionTitle}>Operating City</Text>
              <Text style={typography.body}>
                Tariffs and driver dispatch are configured for{" "}
                {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}.
              </Text>
            </View>
            <Badge label={BRAND_CONFIG.defaultCity} tone="accent" />
          </View>
        </SectionCard>
      </ScrollView>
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
  flex1: { flex: 1 },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  choiceChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  choiceText: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  choiceTextActive: {
    color: theme.colors.onDark
  }
});
