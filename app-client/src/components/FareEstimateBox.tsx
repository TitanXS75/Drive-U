import React, { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import { BRAND_CONFIG, type FareBreakdown } from "@drivepro/shared";
import { theme, typography } from "../theme/tokens";

interface FareEstimateBoxProps {
  loading: boolean;
  breakdown: FareBreakdown | null;
  isSignedIn: boolean;
  onOpenFareGuide: () => void;
}

export function FareEstimateBox({
  loading,
  breakdown,
  isSignedIn,
  onOpenFareGuide
}: FareEstimateBoxProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.fareBox}>
      <View style={styles.rowBetween}>
        <View>
          <Text style={typography.label}>Upfront Estimate</Text>
          <Pressable onPress={onOpenFareGuide}>
            <Text style={styles.linkText}>View Pune Fare Chart</Text>
          </Pressable>
        </View>
        {loading ? (
          <ActivityIndicator size="small" color={theme.colors.primary} />
        ) : breakdown ? (
          <View style={styles.fareRight}>
            <Text style={styles.fareValue}>
              {BRAND_CONFIG.currencySymbol}
              {breakdown.estimatedTotalInr}
            </Text>
            <Pressable onPress={() => setExpanded((v) => !v)}>
              <Text style={styles.linkText}>
                {expanded ? "Hide Breakup" : "See Breakup"}
              </Text>
            </Pressable>
          </View>
        ) : (
          <Text style={styles.fareUnavailable}>
            {isSignedIn
              ? "Enter distance for live estimate"
              : "Sign in to load Pune fare rules"}
          </Text>
        )}
      </View>

      {expanded && breakdown && (
        <View style={styles.breakupList}>
          <View style={styles.fareGridRow}>
            <Text style={typography.caption}>Base Fare</Text>
            <Text style={typography.caption}>
              {BRAND_CONFIG.currencySymbol}
              {breakdown.baseFareInr}
            </Text>
          </View>
          {breakdown.extraDistanceFeeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>
                Distance &amp; Trip Factor
              </Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.extraDistanceFeeInr}
              </Text>
            </View>
          )}
          {breakdown.showroomHandlingFeeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>Showroom Handling Fee</Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.showroomHandlingFeeInr}
              </Text>
            </View>
          )}
          {breakdown.nightSurchargeInr > 0 && (
            <View style={styles.fareGridRow}>
              <Text style={typography.caption}>Night Surcharge</Text>
              <Text style={typography.caption}>
                {BRAND_CONFIG.currencySymbol}
                {breakdown.nightSurchargeInr}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  fareBox: {
    marginTop: 4,
    padding: theme.spacing.md,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surfaceMuted,
    gap: theme.spacing.sm
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  fareRight: {
    alignItems: "flex-end"
  },
  fareValue: {
    fontSize: 20,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  fareUnavailable: {
    flex: 1,
    textAlign: "right",
    fontSize: 12,
    color: theme.colors.textSecondary
  },
  breakupList: {
    paddingTop: theme.spacing.sm,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
    gap: 4
  },
  fareGridRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  linkText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: theme.colors.secondary
  }
});
