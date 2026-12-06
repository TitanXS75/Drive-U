import React, { useState } from "react";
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
import { AppIcon } from "../../components/ui/AppIcon";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ModalSheet } from "../../components/ui/ModalSheet";
import { SectionCard } from "../../components/ui/SectionCard";
import { useClientApp } from "../../context/ClientAppContext";
import { SAFETY_COMMITMENTS } from "../../data/clientCatalog";
import { theme, typography } from "../../theme/tokens";
import { ProfilePageHeader } from "./ProfilePageHeader";

export function ProfileSafetyScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const { emergencyContacts, addEmergencyContact, removeEmergencyContact } =
    useClientApp();

  const [sosModalOpen, setSosModalOpen] = useState(false);
  const [sosName, setSosName] = useState("");
  const [sosPhone, setSosPhone] = useState("");
  const [sosRelation, setSosRelation] = useState("Family");
  const [sosError, setSosError] = useState<string | null>(null);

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
      <ProfilePageHeader
        title="Safety & SOS"
        subtitle="Emergency contacts, quick helplines & safety standards"
        badgeLabel="24x7 Support"
        badgeTone="danger"
      />

      <ScrollView contentContainerStyle={styles.scrollBody}>
        <SectionCard tone="warm">
          <View style={styles.rowBetween}>
            <Text style={typography.sectionTitle}>Quick Emergency Help</Text>
            <Badge label="Direct Dial" tone="danger" />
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
  scrollBody: {
    padding: theme.spacing.lg,
    gap: theme.spacing.md,
    paddingBottom: theme.spacing.xxxl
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
  sosRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.sm,
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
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
  errorText: {
    color: theme.colors.danger,
    fontSize: 13
  }
});
