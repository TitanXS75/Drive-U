import React, { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ModalSheet } from "../components/ui/ModalSheet";
import { SectionCard } from "../components/ui/SectionCard";
import { useClientApp } from "../context/ClientAppContext";
import {
  APP_LANGUAGE_OPTIONS,
  CLIENT_FAQ_ITEMS,
  SAFETY_COMMITMENTS
} from "../data/clientCatalog";
import { theme, typography } from "../theme/tokens";

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    profile,
    updateCustomerProfile,
    appSettings,
    updateAppSettings,
    updateNotificationPrefs,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    emergencyContacts,
    addEmergencyContact,
    removeEmergencyContact,
    signOut
  } = useClientApp();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [email, setEmail] = useState(profile?.email ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosName, setSosName] = useState("");
  const [sosPhone, setSosPhone] = useState("");
  const [sosRelation, setSosRelation] = useState("Family");
  const [sosError, setSosError] = useState<string | null>(null);

  const [faqCategory, setFaqCategory] = useState<
    "All" | "Booking" | "Showroom" | "Payments" | "Safety"
  >("All");
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(
    CLIENT_FAQ_ITEMS[0].id
  );

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setEmail(profile?.email ?? "");
  }, [profile]);

  const activeLanguage = useMemo(
    () =>
      APP_LANGUAGE_OPTIONS.find((l) => l.key === appSettings.language) ??
      APP_LANGUAGE_OPTIONS[0],
    [appSettings.language]
  );

  const filteredFaqs = useMemo(() => {
    if (faqCategory === "All") return CLIENT_FAQ_ITEMS;
    return CLIENT_FAQ_ITEMS.filter((item) => item.category === faqCategory);
  }, [faqCategory]);

  async function handleSaveAccount() {
    setSavingProfile(true);
    setSaveMessage(null);
    const err = await updateCustomerProfile({ fullName, email });
    setSaveMessage(err ?? "Account profile updated.");
    setSavingProfile(false);
  }

  function handleSaveSosContact() {
    setSosError(null);
    if (!sosName.trim() || sosPhone.trim().length < 10) {
      setSosError("Enter contact name and valid mobile number.");
      return;
    }
    addEmergencyContact({
      name: sosName.trim(),
      phone: sosPhone.trim(),
      relation: sosRelation.trim() || "Family"
    });
    setSosName("");
    setSosPhone("");
    setSosRelation("Family");
    setSosModalOpen(false);
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={typography.title}>Profile &amp; Settings</Text>
            <Text style={typography.caption}>
              {activeLanguage.profileSubtitle}
            </Text>
          </View>
          <Badge label={activeLanguage.nativeLabel} tone="secondary" />
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[
          styles.scrollBody,
          !isWide && styles.scrollBodyMobile
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* 1. ACCOUNT */}
        <Text style={typography.sectionTitle}>Account</Text>
        <SectionCard>
          <View style={styles.rowBetween}>
            <Text style={typography.headline}>Customer Details</Text>
            <Badge
              label={userId ? "VERIFIED" : "GUEST PREVIEW"}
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

        {/* 2. SETTINGS & LANGUAGE */}
        <Text style={styles.sectionHeading}>Settings</Text>
        <SectionCard>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={typography.headline}>App Language</Text>
              <Text style={typography.caption}>
                Choose your preferred display language
              </Text>
            </View>
            <AppIcon
              name="language-outline"
              size={20}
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

          <View style={styles.divider} />

          <Text style={typography.headline}>Default Car Transmission</Text>
          <Text style={typography.caption}>
            Pre-selected when starting a new Driver for My Car request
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

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={typography.headline}>Operating City</Text>
              <Text style={typography.caption}>
                Tariffs and dispatch are configured for{" "}
                {BRAND_CONFIG.defaultCity}, {BRAND_CONFIG.defaultState}
              </Text>
            </View>
            <Badge label={BRAND_CONFIG.defaultCity} tone="accent" />
          </View>
        </SectionCard>

        {/* 3. NOTIFICATIONS */}
        <View style={styles.sectionTitleRow}>
          <Text style={typography.sectionTitle}>Notifications</Text>
          {unreadCount > 0 && (
            <Badge label={`${unreadCount} Unread`} tone="warning" />
          )}
        </View>
        <SectionCard>
          <Text style={typography.headline}>Alert Preferences</Text>
          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>Trip Status Updates</Text>
              <Text style={typography.caption}>
                Alerts when your booking moves through trip milestones
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.tripStatusAlerts}
              onValueChange={(v) =>
                updateNotificationPrefs({ tripStatusAlerts: v })
              }
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>
                Driver Assignment &amp; Arrival
              </Text>
              <Text style={typography.caption}>
                Alert when Operations assigns a driver or driver arrives
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.driverArrivalAlerts}
              onValueChange={(v) =>
                updateNotificationPrefs({ driverArrivalAlerts: v })
              }
            />
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.flex1}>
              <Text style={typography.label}>Scheduled Trip Reminders</Text>
              <Text style={typography.caption}>
                Reminders ahead of your scheduled pickup or showroom slot
              </Text>
            </View>
            <Switch
              value={appSettings.notifications.scheduleReminders}
              onValueChange={(v) =>
                updateNotificationPrefs({ scheduleReminders: v })
              }
            />
          </View>

          <View style={styles.divider} />

          <View style={styles.rowBetween}>
            <Text style={typography.headline}>Recent Alerts</Text>
            {unreadCount > 0 && (
              <Pressable onPress={markAllNotificationsRead}>
                <Text style={styles.linkText}>Mark all read</Text>
              </Pressable>
            )}
          </View>

          {notifications.length === 0 ? (
            <Text style={typography.body}>
              No notifications yet. Live driver assignment and booking status
              updates will appear here.
            </Text>
          ) : (
            notifications.slice(0, 5).map((item) => (
              <Pressable
                key={item.id}
                onPress={() => markNotificationRead(item.id)}
                style={[
                  styles.notifRow,
                  !item.read && styles.notifRowUnread
                ]}
              >
                <View style={styles.rowBetween}>
                  <Badge
                    label={item.category.toUpperCase()}
                    tone="secondary"
                  />
                  <Text style={typography.caption}>{item.timestamp}</Text>
                </View>
                <Text style={typography.label}>{item.title}</Text>
                <Text style={typography.caption}>{item.body}</Text>
              </Pressable>
            ))
          )}
        </SectionCard>

        {/* 4. SAFETY & SOS */}
        <Text style={styles.sectionHeading}>Safety &amp; SOS</Text>
        <SectionCard tone="warm">
          <View style={styles.rowBetween}>
            <Text style={typography.headline}>Quick Emergency Help</Text>
            <Badge label="24x7 Assistance" tone="danger" />
          </View>
          <View style={styles.rowGap}>
            <Button
              title="Emergency (112)"
              variant="danger"
              size="sm"
              icon="alert-circle"
              style={styles.flex1}
              onPress={() => Linking.openURL("tel:112").catch(() => {})}
            />
            <Button
              title="Call Dispatch"
              variant="primary"
              size="sm"
              icon="call"
              style={styles.flex1}
              onPress={() =>
                Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`).catch(
                  () => {}
                )
              }
            />
          </View>
        </SectionCard>

        <SectionCard>
          <View style={styles.rowBetween}>
            <Text style={typography.headline}>Emergency Contacts</Text>
            <Button
              title="Add"
              variant="outline"
              size="sm"
              icon="add"
              onPress={() => setSosModalOpen(true)}
            />
          </View>

          {emergencyContacts.length === 0 ? (
            <Text style={typography.body}>
              Save trusted family or friend numbers here for one-tap calling
              during a trip.
            </Text>
          ) : (
            emergencyContacts.map((contact) => (
              <View key={contact.id} style={styles.sosRow}>
                <View style={styles.flex1}>
                  <Text style={typography.headline}>{contact.name}</Text>
                  <Text style={typography.caption}>
                    {contact.relation} · {contact.phone}
                  </Text>
                </View>
                <Button
                  title="Call"
                  variant="accent"
                  size="sm"
                  icon="call"
                  onPress={() =>
                    Linking.openURL(`tel:${contact.phone}`).catch(() => {})
                  }
                />
                <Pressable onPress={() => removeEmergencyContact(contact.id)}>
                  <AppIcon
                    name="trash-outline"
                    size={18}
                    color={theme.colors.danger}
                  />
                </Pressable>
              </View>
            ))
          )}
        </SectionCard>

        <View style={isWide ? styles.wideGrid : styles.stack}>
          {SAFETY_COMMITMENTS.map((item) => (
            <View
              key={item.title}
              style={isWide ? styles.wideCardHalf : undefined}
            >
              <SectionCard>
                <View style={styles.rowGap}>
                  <AppIcon
                    name={item.icon}
                    size={22}
                    color={theme.colors.accent}
                  />
                  <View style={styles.flex1}>
                    <Text style={typography.headline}>{item.title}</Text>
                    <Text style={typography.body}>{item.detail}</Text>
                  </View>
                </View>
              </SectionCard>
            </View>
          ))}
        </View>

        {/* 5. HELP & FAQS */}
        <Text style={styles.sectionHeading}>Help &amp; FAQs</Text>
        <SectionCard>
          <Text style={typography.headline}>
            {BRAND_CONFIG.defaultCity} Operations Support
          </Text>
          <Text style={typography.body}>
            Email: {BRAND_CONFIG.supportEmail}
          </Text>
          <View style={styles.rowGap}>
            <Button
              title="Call Support"
              variant="primary"
              size="sm"
              icon="call"
              style={styles.flex1}
              onPress={() =>
                Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`).catch(
                  () => {}
                )
              }
            />
            <Button
              title="Email Support"
              variant="outline"
              size="sm"
              icon="mail-outline"
              style={styles.flex1}
              onPress={() =>
                Linking.openURL(`mailto:${BRAND_CONFIG.supportEmail}`).catch(
                  () => {}
                )
              }
            />
          </View>
        </SectionCard>

        <View style={styles.filterRow}>
          {(
            ["All", "Booking", "Showroom", "Payments", "Safety"] as const
          ).map((cat) => {
            const active = faqCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => setFaqCategory(cat)}
                style={[styles.choiceChip, active && styles.choiceChipActive]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    active && styles.choiceTextActive
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {filteredFaqs.map((faq) => {
          const expanded = expandedFaqId === faq.id;
          return (
            <Pressable
              key={faq.id}
              onPress={() => setExpandedFaqId(expanded ? null : faq.id)}
            >
              <SectionCard>
                <View style={styles.rowBetween}>
                  <Badge label={faq.category} tone="secondary" />
                  <AppIcon
                    name={expanded ? "chevron-up" : "chevron-down"}
                    size={18}
                    color={theme.colors.textSecondary}
                  />
                </View>
                <Text style={typography.headline}>{faq.question}</Text>
                {expanded && <Text style={typography.body}>{faq.answer}</Text>}
              </SectionCard>
            </Pressable>
          );
        })}
      </ScrollView>

      <ModalSheet
        visible={sosModalOpen}
        onClose={() => setSosModalOpen(false)}
        title="Add Emergency Contact"
      >
        <Text style={typography.label}>Contact Name</Text>
        <TextInput
          style={styles.input}
          value={sosName}
          onChangeText={setSosName}
          placeholder="Full name"
          placeholderTextColor={theme.colors.textMuted}
        />
        <Text style={typography.label}>Mobile Number</Text>
        <TextInput
          style={styles.input}
          value={sosPhone}
          onChangeText={setSosPhone}
          placeholder="+91..."
          placeholderTextColor={theme.colors.textMuted}
          keyboardType="phone-pad"
        />
        <Text style={typography.label}>Relationship</Text>
        <TextInput
          style={styles.input}
          value={sosRelation}
          onChangeText={setSosRelation}
          placeholder="e.g. Spouse, Parent, Friend"
          placeholderTextColor={theme.colors.textMuted}
        />
        {sosError && <Text style={styles.errorText}>{sosError}</Text>}
        <Button
          title="Save Contact"
          variant="accent"
          onPress={handleSaveSosContact}
        />
      </ModalSheet>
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
  topHeader: {
    paddingHorizontal: theme.spacing.lg,
    paddingTop: theme.spacing.md,
    paddingBottom: theme.spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    backgroundColor: theme.colors.background
  },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  scrollBodyMobile: {
    paddingBottom: 112
  },
  sectionHeading: {
    ...typography.sectionTitle,
    marginTop: theme.spacing.sm
  },
  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: theme.spacing.sm
  },
  stack: { gap: theme.spacing.md },
  wideGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.md
  },
  wideCardHalf: {
    width: "48.8%"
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
    alignItems: "center",
    gap: theme.spacing.sm
  },
  flex1: { flex: 1 },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: 2
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: theme.spacing.md,
    paddingVertical: 2
  },
  notifRow: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    gap: 4
  },
  notifRowUnread: {
    backgroundColor: theme.colors.surfaceWarm
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.secondary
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
  },
  sosRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  choiceChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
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
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  choiceTextActive: {
    color: theme.colors.onDark
  },
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  }
});
