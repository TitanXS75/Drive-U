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
import { useDriverApp } from "../context/DriverAppContext";
import {
  DRIVER_DOCUMENT_CATALOG,
  DRIVER_PROTOCOL_QUIZ
} from "../data/driverCatalog";
import { theme, typography } from "../theme/tokens";
import type { ProfileSubTab } from "../types/driverApp";

export function ProfileScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    userId,
    setBrowsingGuest,
    profileSubTab,
    setProfileSubTab,
    profile,
    driverProfile,
    documents,
    saveDriverDetails,
    tickets,
    raiseSupportTicket,
    signOut
  } = useDriverApp();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [licenceNumber, setLicenceNumber] = useState(
    driverProfile?.licence_number ?? ""
  );
  const [licenceExpiry, setLicenceExpiry] = useState(
    driverProfile?.licence_expiry ?? ""
  );
  const [experienceYears, setExperienceYears] = useState(
    String(driverProfile?.experience_years ?? 0)
  );
  const [homeZone, setHomeZone] = useState(
    driverProfile?.home_zone ?? BRAND_CONFIG.defaultCity
  );
  const [transmissions, setTransmissions] = useState<("manual" | "automatic")[]>(
    driverProfile?.transmission_skills ?? ["manual"]
  );
  const [saving, setSaving] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  const [quizOpen, setQuizOpen] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [ticketCategory, setTicketCategory] = useState("Trip Support");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");

  useEffect(() => {
    setFullName(profile?.full_name ?? "");
    setLicenceNumber(driverProfile?.licence_number ?? "");
    setLicenceExpiry(driverProfile?.licence_expiry ?? "");
    setExperienceYears(String(driverProfile?.experience_years ?? 0));
    setHomeZone(driverProfile?.home_zone ?? BRAND_CONFIG.defaultCity);
    setTransmissions(driverProfile?.transmission_skills ?? ["manual"]);
  }, [profile, driverProfile]);

  const subTabs: Array<SubTabOption<ProfileSubTab>> = useMemo(
    () => [
      { key: "account", label: "Account", icon: "person-outline" },
      { key: "kyc", label: "KYC & Docs", icon: "document-text-outline" },
      { key: "training", label: "Training & Quiz", icon: "school-outline" },
      { key: "support", label: "Support", icon: "help-circle-outline" }
    ],
    []
  );

  function toggleTransmission(tx: "manual" | "automatic") {
    setTransmissions((prev) =>
      prev.includes(tx)
        ? prev.length > 1
          ? prev.filter((item) => item !== tx)
          : prev
        : [...prev, tx]
    );
  }

  async function handleSaveProfile() {
    setSaving(true);
    setSaveFeedback(null);
    const err = await saveDriverDetails({
      fullName,
      licenceNumber,
      licenceExpiry,
      experienceYears: Number(experienceYears) || 0,
      homeZone,
      transmissionSkills: transmissions
    });
    setSaveFeedback(err ?? "Driver profile updated.");
    setSaving(false);
  }

  function handleSubmitQuiz() {
    let score = 0;
    for (const q of DRIVER_PROTOCOL_QUIZ) {
      if (quizAnswers[q.id] === q.correctIndex) score += 1;
    }
    setQuizScore(score);
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <Text style={typography.title}>Driver Profile</Text>
        <Text style={typography.caption}>
          Account details, KYC documents, training &amp; dispatch support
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
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard>
            <View style={styles.rowBetween}>
              <Text style={typography.sectionTitle}>Driver Account</Text>
              <Badge
                label={
                  userId
                    ? (driverProfile?.approval_status ?? "pending").toUpperCase()
                    : "NOT SIGNED IN"
                }
                tone={
                  driverProfile?.approval_status === "approved"
                    ? "accent"
                    : "warning"
                }
              />
            </View>

            {userId ? (
              <>
                <Text style={typography.body}>
                  Name: {profile?.full_name || "Not set"}
                </Text>
                <Text style={typography.body}>
                  Mobile: {profile?.phone || "Verified session"}
                </Text>
                <Text style={typography.body}>
                  Home Zone: {driverProfile?.home_zone ?? BRAND_CONFIG.defaultCity}
                </Text>
                <Text style={typography.body}>
                  Licence: {driverProfile?.licence_number || "Not submitted"}
                </Text>
                <Button
                  title="Sign Out"
                  variant="outline"
                  onPress={signOut}
                />
              </>
            ) : (
              <>
                <Text style={typography.body}>
                  You are browsing without signing in. Sign in with your mobile
                  number to manage your driver account.
                </Text>
                <Button
                  title="Sign In with Mobile OTP"
                  variant="secondary"
                  onPress={() => setBrowsingGuest(false)}
                />
              </>
            )}
          </SectionCard>
        </ScrollView>
      )}

      {profileSubTab === "kyc" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard>
            <Text style={typography.sectionTitle}>
              Driver Licence &amp; Profile Details
            </Text>
            {!userId ? (
              <Text style={typography.body}>
                Sign in first to edit and submit your driving licence and KYC
                documents for operations approval.
              </Text>
            ) : (
              <>
                <Text style={typography.label}>Full Legal Name</Text>
                <TextInput
                  style={styles.input}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder="Full name as on driving licence"
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={typography.label}>Driving Licence Number</Text>
                <TextInput
                  style={styles.input}
                  value={licenceNumber}
                  onChangeText={setLicenceNumber}
                  placeholder="MH12..."
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={typography.label}>
                  Licence Expiry Date (YYYY-MM-DD)
                </Text>
                <TextInput
                  style={styles.input}
                  value={licenceExpiry}
                  onChangeText={setLicenceExpiry}
                  placeholder="2034-08-18"
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={typography.label}>Home Zone</Text>
                <TextInput
                  style={styles.input}
                  value={homeZone}
                  onChangeText={setHomeZone}
                  placeholder={BRAND_CONFIG.defaultCity}
                  placeholderTextColor={theme.colors.textMuted}
                />
                <Text style={typography.label}>Experience (Years)</Text>
                <TextInput
                  style={styles.input}
                  value={experienceYears}
                  onChangeText={setExperienceYears}
                  keyboardType="number-pad"
                />
                <Text style={typography.label}>Transmission Proficiency</Text>
                <View style={styles.rowGap}>
                  {(["manual", "automatic"] as const).map((tx) => {
                    const selected = transmissions.includes(tx);
                    return (
                      <Pressable
                        key={tx}
                        onPress={() => toggleTransmission(tx)}
                        style={[
                          styles.choiceChip,
                          selected && styles.choiceChipActive
                        ]}
                      >
                        <Text
                          style={[
                            styles.choiceText,
                            selected && styles.choiceTextActive
                          ]}
                        >
                          {tx === "manual" ? "Manual" : "Automatic"}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {saveFeedback && (
                  <Text style={typography.caption}>{saveFeedback}</Text>
                )}
                <Button
                  title="Save Driver Details"
                  variant="accent"
                  loading={saving}
                  onPress={handleSaveProfile}
                />
              </>
            )}
          </SectionCard>

          <Text style={typography.sectionTitle}>Required KYC Documents</Text>
          {DRIVER_DOCUMENT_CATALOG.map((docDef) => {
            const uploaded = documents.find((d) => d.doc_type === docDef.key);
            const status = uploaded?.verification_status ?? "not uploaded";
            return (
              <SectionCard key={docDef.key}>
                <View style={styles.rowBetween}>
                  <View style={styles.flex1}>
                    <Text style={typography.headline}>{docDef.title}</Text>
                    <Text style={typography.caption}>{docDef.subtitle}</Text>
                  </View>
                  <Badge
                    label={status.toUpperCase()}
                    tone={
                      status === "verified"
                        ? "accent"
                        : status === "pending"
                        ? "warning"
                        : status === "rejected"
                        ? "danger"
                        : "neutral"
                    }
                  />
                </View>
              </SectionCard>
            );
          })}
        </ScrollView>
      )}

      {profileSubTab === "training" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard>
            <Text style={typography.sectionTitle}>
              Driver Safety &amp; Handover Standards
            </Text>
            <Text style={typography.body}>
              1. Always verify customer keys and car condition before starting a
              personal-car trip.
            </Text>
            <Text style={typography.body}>
              2. For Showroom Deliveries, complete the dealership checklist and
              record collection/delivery photos.
            </Text>
            <Text style={typography.body}>
              3. Keep location &amp; phone reachable during active trips and
              contact Pune dispatch if delayed.
            </Text>
            <Button
              title="Take Driver Protocol Quiz"
              variant="secondary"
              onPress={() => {
                setQuizScore(null);
                setQuizOpen(true);
              }}
            />
          </SectionCard>
        </ScrollView>
      )}

      {profileSubTab === "support" && (
        <ScrollView contentContainerStyle={styles.scrollBody}>
          <SectionCard>
            <Text style={typography.sectionTitle}>
              {BRAND_CONFIG.defaultCity} Dispatch Support
            </Text>
            <Text style={typography.body}>
              Email: {BRAND_CONFIG.supportEmail}
            </Text>
            <View style={styles.rowGap}>
              <Button
                title={`Call Dispatch`}
                variant="primary"
                icon="call"
                style={styles.flex1}
                onPress={() =>
                  Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`)
                }
              />
              <Button
                title="Raise Ticket"
                variant="outline"
                icon="create-outline"
                style={styles.flex1}
                onPress={() => setTicketModalOpen(true)}
              />
            </View>
          </SectionCard>

          {tickets.length === 0 ? (
            <SectionCard tone="muted">
              <Text style={typography.sectionTitle}>No support tickets</Text>
              <Text style={typography.body}>
                Submitted support notes appear here during your session.
              </Text>
            </SectionCard>
          ) : (
            tickets.map((tkt) => (
              <SectionCard key={tkt.id}>
                <View style={styles.rowBetween}>
                  <Text style={typography.label}>
                    {tkt.ticketCode} · {tkt.category}
                  </Text>
                  <Badge label="OPEN" tone="warning" />
                </View>
                <Text style={typography.headline}>{tkt.subject}</Text>
                <Text style={typography.body}>{tkt.description}</Text>
              </SectionCard>
            ))
          )}
        </ScrollView>
      )}

      <ModalSheet
        visible={quizOpen}
        onClose={() => setQuizOpen(false)}
        title="Driver Protocol Quiz"
        subtitle="3 quick questions"
      >
        {DRIVER_PROTOCOL_QUIZ.map((q, idx) => (
          <View key={q.id} style={styles.quizBlock}>
            <Text style={typography.label}>
              Q{idx + 1}. {q.prompt}
            </Text>
            {q.options.map((opt, optIdx) => {
              const selected = quizAnswers[q.id] === optIdx;
              return (
                <Pressable
                  key={opt}
                  style={[styles.quizOpt, selected && styles.quizOptActive]}
                  onPress={() =>
                    setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))
                  }
                >
                  <Text
                    style={[
                      styles.quizOptText,
                      selected && { color: theme.colors.onDark }
                    ]}
                  >
                    {opt}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ))}

        {quizScore !== null && (
          <Badge
            label={`Score: ${quizScore}/${DRIVER_PROTOCOL_QUIZ.length}`}
            tone={
              quizScore === DRIVER_PROTOCOL_QUIZ.length ? "accent" : "warning"
            }
          />
        )}
        <Button
          title="Check Answers"
          variant="accent"
          onPress={handleSubmitQuiz}
        />
      </ModalSheet>

      <ModalSheet
        visible={ticketModalOpen}
        onClose={() => setTicketModalOpen(false)}
        title="New Support Note"
      >
        <Text style={typography.label}>Category</Text>
        <View style={styles.rowGap}>
          {["Trip Support", "KYC Help", "Payment"].map((cat) => (
            <Pressable
              key={cat}
              style={[
                styles.choiceChip,
                ticketCategory === cat && styles.choiceChipActive
              ]}
              onPress={() => setTicketCategory(cat)}
            >
              <Text
                style={[
                  styles.choiceText,
                  ticketCategory === cat && styles.choiceTextActive
                ]}
              >
                {cat}
              </Text>
            </Pressable>
          ))}
        </View>
        <Text style={typography.label}>Subject</Text>
        <TextInput
          style={styles.input}
          value={ticketSubject}
          onChangeText={setTicketSubject}
          placeholder="Brief summary"
          placeholderTextColor={theme.colors.textMuted}
        />
        <Text style={typography.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          multiline
          value={ticketDescription}
          onChangeText={setTicketDescription}
          placeholder="Details for dispatch team"
          placeholderTextColor={theme.colors.textMuted}
        />
        <Button
          title="Submit"
          variant="secondary"
          onPress={() => {
            if (!ticketSubject.trim()) return;
            raiseSupportTicket(
              ticketCategory,
              ticketSubject.trim(),
              ticketDescription.trim() || "Submitted from Driver App"
            );
            setTicketSubject("");
            setTicketDescription("");
            setTicketModalOpen(false);
          }}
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
    paddingBottom: 108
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
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontSize: 15,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.background
  },
  multiline: { minHeight: 80, textAlignVertical: "top" },
  choiceChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.background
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
  choiceTextActive: { color: theme.colors.onDark },
  quizBlock: { gap: 8 },
  quizOpt: {
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.surfaceMuted
  },
  quizOptActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  quizOptText: {
    fontSize: 13.5,
    fontWeight: "600",
    color: theme.colors.textPrimary
  }
});
