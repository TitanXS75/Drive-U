import React, { useEffect, useMemo, useState } from "react";
import {
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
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
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useClientApp } from "../context/ClientAppContext";
import {
  CLIENT_FAQ_ITEMS,
  SAFETY_COMMITMENTS
} from "../data/clientCatalog";
import { theme, typography } from "../theme/tokens";
import type { ProfileSubTab } from "../types/clientApp";

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    profileSubTab,
    setProfileSubTab,
    profile,
    updateCustomerProfile,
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

  const subTabs: Array<SubTabOption<ProfileSubTab>> = useMemo(
    () => [
      { key: "account", label: "Account", icon: "person-outline" },
      { key: "safety", label: "Safety & SOS", icon: "shield-checkmark-outline" },
      { key: "help", label: "Help & FAQs", icon: "help-circle-outline" }
    ],
    []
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
        <Text style={typography.title}>Profile &amp; Safety</Text>
        <Text style={typography.caption}>
          Customer account, emergency contacts, safety standards &amp; FAQs
        </Text>
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={profileSubTab}
          onChange={setProfileSubTab}
        />
      )}

      {profileSubTab === "account" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          <SectionCard>
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>Customer Account</Text>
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
        </ScrollView>
      )}

      {profileSubTab === "safety" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          <SectionCard tone="warm">
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>Quick Emergency Help</Text>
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
              <Text style={typography.sectionTitle}>Emergency Contacts</Text>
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

          <Text style={typography.sectionTitle}>DrivePro Safety Standards</Text>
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
        </ScrollView>
      )}

      {profileSubTab === "help" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          <SectionCard>
            <Text style={typography.sectionTitle}>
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
            {(["All", "Booking", "Showroom", "Payments", "Safety"] as const).map(
              (cat) => {
                const active = faqCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setFaqCategory(cat)}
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
                      {cat}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </View>

          {filteredFaqs.map((faq) => {
            const expanded = expandedFaqId === faq.id;
            return (
              <Pressable
                key={faq.id}
                onPress={() =>
                  setExpandedFaqId(expanded ? null : faq.id)
                }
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
                  {expanded && (
                    <Text style={typography.body}>{faq.answer}</Text>
                  )}
                </SectionCard>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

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
    paddingBottom: theme.spacing.xs
  },
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
  },
  scrollBodyMobile: {
    paddingBottom: 112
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
