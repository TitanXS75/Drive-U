import React, { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { BRAND_CONFIG } from "@drivepro/shared";
import { AppIcon } from "../../components/ui/AppIcon";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { SectionCard } from "../../components/ui/SectionCard";
import { CLIENT_FAQ_ITEMS } from "../../data/clientCatalog";
import { theme, typography } from "../../theme/tokens";
import { ProfilePageHeader } from "./ProfilePageHeader";

export function ProfileHelpScreen() {
  const [faqCategory, setFaqCategory] = useState<
    "All" | "Booking" | "Showroom" | "Payments" | "Safety"
  >("All");
  const [expandedFaqId, setExpandedFaqId] = useState<string | null>(
    CLIENT_FAQ_ITEMS[0].id
  );

  const filteredFaqs = useMemo(() => {
    if (faqCategory === "All") return CLIENT_FAQ_ITEMS;
    return CLIENT_FAQ_ITEMS.filter((item) => item.category === faqCategory);
  }, [faqCategory]);

  return (
    <View style={styles.root}>
      <ProfilePageHeader
        title="Help & FAQs"
        subtitle={`${BRAND_CONFIG.defaultCity} Operations support & answers`}
        badgeLabel="Support"
        badgeTone="secondary"
      />

      <ScrollView contentContainerStyle={styles.scrollBody}>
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
  }
});
