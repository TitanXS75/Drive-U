import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Linking,
  Pressable,
  Share,
  StyleSheet,
  Text,
  TextInput,
  View
} from "react-native";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  isValidBookingTransition,
  type Booking,
  type BookingStatus
} from "@drivepro/shared";
import { useClientApp } from "../context/ClientAppContext";
import {
  CUSTOMER_CANCEL_REASONS,
  ONGOING_ISSUE_TYPES,
  SCHEDULE_PRESETS,
  TRIP_REVIEW_TAGS
} from "../data/clientCatalog";
import { theme, typography } from "../theme/tokens";
import { AppIcon } from "./ui/AppIcon";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { ModalSheet } from "./ui/ModalSheet";
import { SectionCard } from "./ui/SectionCard";

interface BookingDetailSheetProps {
  booking: Booking | null;
  onClose: () => void;
  onRebook?: (booking: Booking) => void;
}

function formatDateTime(iso: string | null): string {
  if (!iso) return "Not scheduled";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function BookingDetailSheet({
  booking,
  onClose,
  onRebook
}: BookingDetailSheetProps) {
  const {
    detailDriver,
    detailPhotos,
    detailHistory,
    loadingDetails,
    favouriteDrivers,
    toggleFavouriteDriver,
    tripReviews,
    saveTripReview,
    cancelBooking
  } = useClientApp();

  const [cancellingMode, setCancellingMode] = useState(false);
  const [selectedReason, setSelectedReason] = useState<string>(
    CUSTOMER_CANCEL_REASONS[0]
  );
  const [customNote, setCustomNote] = useState("");
  const [submittingCancel, setSubmittingCancel] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);

  const [issueMode, setIssueMode] = useState(false);
  const [selectedIssue, setSelectedIssue] = useState<string>(
    ONGOING_ISSUE_TYPES[0]
  );
  const [rescheduleMode, setRescheduleMode] = useState(false);
  const [rescheduleSlot, setRescheduleSlot] = useState<string>(
    SCHEDULE_PRESETS[0].label
  );

  const existingReview = booking ? tripReviews[booking.id] : undefined;
  const [rating, setRating] = useState<number>(existingReview?.rating ?? 5);
  const [reviewTags, setReviewTags] = useState<string[]>(
    existingReview?.tags ?? []
  );
  const [reviewComment, setReviewComment] = useState<string>(
    existingReview?.comment ?? ""
  );
  const [reviewSavedMsg, setReviewSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setRating(existingReview?.rating ?? 5);
    setReviewTags(existingReview?.tags ?? []);
    setReviewComment(existingReview?.comment ?? "");
    setReviewSavedMsg(null);
  }, [booking?.id, existingReview]);

  const milestoneSequence = useMemo<BookingStatus[]>(() => {
    if (!booking) return [];
    if (booking.service_type === "showroom_delivery") {
      return [
        "request_submitted",
        "driver_assigned",
        "driver_accepted",
        "driver_on_the_way",
        "driver_arrived",
        "vehicle_collected",
        "trip_started",
        "trip_completed"
      ];
    }
    return [
      "request_submitted",
      "driver_assigned",
      "driver_accepted",
      "driver_on_the_way",
      "driver_arrived",
      "trip_started",
      "trip_completed"
    ];
  }, [booking]);

  const canCancel = Boolean(
    booking &&
      isValidBookingTransition({
        from: booking.status,
        to: "cancelled",
        role: "customer",
        serviceType: booking.service_type
      })
  );

  const collectionPhotos = useMemo(
    () => detailPhotos.filter((p) => p.stage === "collection"),
    [detailPhotos]
  );
  const deliveryPhotos = useMemo(
    () => detailPhotos.filter((p) => p.stage === "delivery"),
    [detailPhotos]
  );

  async function handleConfirmCancel() {
    if (!booking) return;
    setSubmittingCancel(true);
    setCancelError(null);
    const reasonText = customNote.trim()
      ? `${selectedReason} — ${customNote.trim()}`
      : selectedReason;
    const err = await cancelBooking(booking, reasonText);
    setSubmittingCancel(false);
    if (err) {
      setCancelError(err);
    } else {
      setCancellingMode(false);
      setCustomNote("");
    }
  }

  function handleClose() {
    setCancellingMode(false);
    setIssueMode(false);
    setRescheduleMode(false);
    setCancelError(null);
    onClose();
  }

  async function handleShareTrip() {
    if (!booking) return;
    const lines = [
      `${BRAND_CONFIG.appName} Trip Details (${booking.booking_code})`,
      `Status: ${BOOKING_STATUS_LABELS[booking.status]}`,
      `Pickup: ${booking.pickup_address}`,
      `Drop: ${booking.destination_address}`,
      booking.scheduled_at
        ? `Scheduled: ${formatDateTime(booking.scheduled_at)}`
        : null,
      detailDriver
        ? `Driver: ${detailDriver.full_name} (${detailDriver.phone})`
        : null
    ].filter(Boolean);
    await Share.share({
      title: `${BRAND_CONFIG.appName} ${booking.booking_code}`,
      message: lines.join("\n")
    }).catch(() => {});
  }

  function toggleReviewTag(tag: string) {
    setReviewTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  function handleSaveReview() {
    if (!booking) return;
    saveTripReview({
      bookingId: booking.id,
      rating,
      tags: reviewTags,
      comment: reviewComment.trim() || undefined,
      createdAt: new Date().toISOString()
    });
    setReviewSavedMsg("Thank you! Your trip rating has been saved.");
  }

  if (!booking) {
    return (
      <ModalSheet visible={false} onClose={handleClose} title="Booking Details">
        <View />
      </ModalSheet>
    );
  }

  const isShowroom = booking.service_type === "showroom_delivery";
  const isCancelled = booking.status === "cancelled";
  const isCompleted = booking.status === "trip_completed";
  const isFavouriteDriver = Boolean(
    detailDriver && favouriteDrivers.some((d) => d.id === detailDriver.id)
  );
  const currentIdx = milestoneSequence.indexOf(booking.status);
  const cancelNote = detailHistory.find(
    (entry) => entry.to_status === "cancelled"
  )?.note;

  return (
    <ModalSheet
      visible={Boolean(booking)}
      onClose={handleClose}
      title={booking.booking_code}
      subtitle={`${isShowroom ? "Showroom Delivery" : "Driver for My Car"} · ${
        BOOKING_STATUS_LABELS[booking.status]
      }`}
    >
      <View style={styles.badgeRow}>
        <Badge
          label={isShowroom ? "Showroom Delivery" : "Driver for My Car"}
          tone={isShowroom ? "secondary" : "accent"}
        />
        <Badge
          label={BOOKING_STATUS_LABELS[booking.status]}
          tone={
            isCancelled
              ? "danger"
              : booking.status === "trip_completed"
              ? "accent"
              : "warning"
          }
        />
        <Badge
          label={
            booking.booking_timing === "scheduled" ? "Scheduled" : "Immediate"
          }
          tone="neutral"
        />
      </View>

      {/* Assigned Driver Card */}
      {booking.driver_id ? (
        <SectionCard tone="warm">
          <View style={styles.rowBetween}>
            <Text style={typography.sectionTitle}>Assigned Driver</Text>
            <View style={styles.badgeRow}>
              <Badge label="KYC Verified" tone="accent" />
              {detailDriver && (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    isFavouriteDriver
                      ? "Remove from favourite drivers"
                      : "Save as favourite driver"
                  }
                  onPress={() =>
                    toggleFavouriteDriver({
                      id: detailDriver.id,
                      fullName: detailDriver.full_name,
                      phone: detailDriver.phone,
                      homeZone: detailDriver.home_zone,
                      experienceYears: detailDriver.experience_years,
                      lastBookingCode: booking.booking_code
                    })
                  }
                  style={styles.favChip}
                >
                  <AppIcon
                    name={isFavouriteDriver ? "heart" : "heart-outline"}
                    size={14}
                    color={
                      isFavouriteDriver
                        ? theme.colors.danger
                        : theme.colors.textSecondary
                    }
                  />
                  <Text style={typography.caption}>
                    {isFavouriteDriver ? "Favourite" : "Save"}
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
          {loadingDetails && !detailDriver ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : detailDriver ? (
            <>
              <View style={styles.driverRow}>
                <View style={styles.avatarBox}>
                  <AppIcon
                    name="person"
                    size={22}
                    color={theme.colors.onDark}
                  />
                </View>
                <View style={styles.flex1}>
                  <Text style={typography.headline}>
                    {detailDriver.full_name}
                  </Text>
                  <Text style={typography.caption}>
                    {detailDriver.home_zone} · {detailDriver.experience_years}{" "}
                    yrs exp ·{" "}
                    {detailDriver.transmission_skills
                      .map((t) => (t === "automatic" ? "Auto" : "Manual"))
                      .join(" / ")}
                  </Text>
                </View>
              </View>
              <View style={styles.actionRow}>
                <Button
                  title="Call Driver"
                  variant="accent"
                  size="sm"
                  icon="call"
                  style={styles.flex1}
                  onPress={() =>
                    Linking.openURL(`tel:${detailDriver.phone}`).catch(() => {})
                  }
                />
                <Button
                  title="Support"
                  variant="outline"
                  size="sm"
                  icon="headset-outline"
                  style={styles.flex1}
                  onPress={() =>
                    Linking.openURL(`tel:${BRAND_CONFIG.supportPhone}`).catch(
                      () => {}
                    )
                  }
                />
              </View>
            </>
          ) : (
            <Text style={typography.body}>
              Driver assigned. Contact support if details do not load.
            </Text>
          )}
        </SectionCard>
      ) : !isCancelled ? (
        <SectionCard tone="muted">
          <View style={styles.driverRow}>
            <AppIcon
              name="time-outline"
              size={22}
              color={theme.colors.warning}
            />
            <View style={styles.flex1}>
              <Text style={typography.headline}>Awaiting Driver Assignment</Text>
              <Text style={typography.caption}>
                Pune Operations is reviewing your request and assigning a
                verified driver.
              </Text>
            </View>
          </View>
        </SectionCard>
      ) : null}

      {/* Live Milestone Stepper */}
      {isCancelled ? (
        <SectionCard tone="muted">
          <Badge label="CANCELLED" tone="danger" />
          <Text style={typography.headline}>Booking Cancelled</Text>
          <Text style={typography.body}>
            {cancelNote || "This booking was cancelled before trip start."}
          </Text>
          {booking.cancelled_at && (
            <Text style={typography.caption}>
              Cancelled at {formatDateTime(booking.cancelled_at)}
            </Text>
          )}
        </SectionCard>
      ) : (
        <SectionCard>
          <Text style={typography.sectionTitle}>Live Trip Progress</Text>
          <View style={styles.stepperList}>
            {milestoneSequence.map((st, idx) => {
              const done =
                currentIdx > idx || booking.status === "trip_completed";
              const current = currentIdx === idx;
              return (
                <View key={st} style={styles.stepRow}>
                  <View
                    style={[
                      styles.stepCircle,
                      done && styles.stepCircleDone,
                      current && styles.stepCircleCurrent
                    ]}
                  >
                    <AppIcon
                      name={
                        done
                          ? "checkmark"
                          : current
                          ? "radio-button-on"
                          : "ellipse-outline"
                      }
                      size={14}
                      color={
                        done || current
                          ? theme.colors.onDark
                          : theme.colors.textMuted
                      }
                    />
                  </View>
                  <Text
                    style={[
                      styles.stepLabel,
                      current && styles.stepLabelCurrent,
                      done && styles.stepLabelDone
                    ]}
                  >
                    {BOOKING_STATUS_LABELS[st]}
                  </Text>
                </View>
              );
            })}
          </View>
        </SectionCard>
      )}

      {/* Route & Vehicle Details */}
      <SectionCard>
        <Text style={typography.sectionTitle}>Route &amp; Vehicle</Text>
        <View style={styles.routeBox}>
          <Text style={styles.routeLine}>Pickup: {booking.pickup_address}</Text>
          <Text style={styles.routeLine}>
            Drop: {booking.destination_address}
          </Text>
          <Text style={typography.caption}>
            Distance: {booking.estimated_distance_km} km
            {booking.trip_type
              ? ` · ${
                  booking.trip_type === "round_trip" ? "Round Trip" : "One-Way"
                }`
              : ""}
          </Text>
        </View>

        {booking.scheduled_at && (
          <Text style={typography.body}>
            Scheduled Time: {formatDateTime(booking.scheduled_at)}
          </Text>
        )}
        {booking.showroom_name && (
          <Text style={typography.body}>
            Showroom: {booking.showroom_name}
          </Text>
        )}
        {booking.vehicle_make && (
          <Text style={typography.body}>
            Vehicle: {booking.vehicle_make} {booking.vehicle_model ?? ""} (
            {booking.vehicle_transmission ?? "Standard"})
          </Text>
        )}
        {booking.customer_notes && (
          <Text style={typography.caption}>
            Customer Notes: {booking.customer_notes}
          </Text>
        )}
        {booking.handover_notes && (
          <Text style={styles.handoverText}>
            Handover Notes: {booking.handover_notes}
          </Text>
        )}
      </SectionCard>

      {/* Showroom Collection & Delivery Photos */}
      {isShowroom && (
        <SectionCard>
          <Text style={typography.sectionTitle}>Showroom Handover Photos</Text>
          {loadingDetails ? (
            <ActivityIndicator color={theme.colors.primary} />
          ) : detailPhotos.length === 0 ? (
            <Text style={typography.caption}>
              Collection and delivery photos uploaded by your driver will appear
              here automatically.
            </Text>
          ) : (
            <View style={styles.photoSections}>
              {collectionPhotos.length > 0 && (
                <View style={styles.photoGroup}>
                  <Badge label="Collection at Showroom" tone="secondary" />
                  <View style={styles.photoGrid}>
                    {collectionPhotos.map((p) => (
                      <View key={p.id} style={styles.photoCard}>
                        <Image
                          source={{ uri: p.secure_url }}
                          style={styles.photoImg}
                          resizeMode="cover"
                        />
                        {p.caption && (
                          <Text style={typography.caption} numberOfLines={2}>
                            {p.caption}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              )}

              {deliveryPhotos.length > 0 && (
                <View style={styles.photoGroup}>
                  <Badge label="Delivery at Destination" tone="accent" />
                  <View style={styles.photoGrid}>
                    {deliveryPhotos.map((p) => (
                      <View key={p.id} style={styles.photoCard}>
                        <Image
                          source={{ uri: p.secure_url }}
                          style={styles.photoImg}
                          resizeMode="cover"
                        />
                        {p.caption && (
                          <Text style={typography.caption} numberOfLines={2}>
                            {p.caption}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </View>
          )}
        </SectionCard>
      )}

      {/* Fare & Settlement Receipt */}
      <SectionCard>
        <View style={styles.rowBetween}>
          <Text style={typography.sectionTitle}>Fare &amp; Settlement</Text>
          <Badge
            label={booking.payment_status === "paid" ? "PAID" : "UNPAID"}
            tone={booking.payment_status === "paid" ? "accent" : "warning"}
          />
        </View>
        <View style={styles.rowBetween}>
          <Text style={typography.body}>Estimated Fare</Text>
          <Text style={typography.label}>
            {BRAND_CONFIG.currencySymbol}
            {booking.estimated_fare_inr}
          </Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={typography.body}>Final Fare</Text>
          <Text style={styles.fareStat}>
            {booking.final_fare_inr
              ? `${BRAND_CONFIG.currencySymbol}${booking.final_fare_inr}`
              : `${BRAND_CONFIG.currencySymbol}${booking.estimated_fare_inr} (Est.)`}
          </Text>
        </View>
        <View style={styles.rowBetween}>
          <Text style={typography.body}>Payment Mode</Text>
          <Text style={typography.label}>
            {booking.payment_method
              ? booking.payment_method.toUpperCase()
              : "Cash / UPI after trip"}
          </Text>
        </View>
        {booking.payment_reference && (
          <View style={styles.rowBetween}>
            <Text style={typography.body}>Reference</Text>
            <Text style={typography.caption}>{booking.payment_reference}</Text>
          </View>
        )}
      </SectionCard>

      {/* Audit Timeline */}
      {detailHistory.length > 0 && (
        <SectionCard tone="muted">
          <Text style={typography.sectionTitle}>Status Log</Text>
          {detailHistory.map((item) => (
            <View key={item.id} style={styles.logRow}>
              <View style={styles.logDot} />
              <View style={styles.flex1}>
                <Text style={typography.label}>
                  {BOOKING_STATUS_LABELS[item.to_status] ?? item.to_status}
                </Text>
                <Text style={typography.caption}>
                  By {item.changed_by_role} · {formatDateTime(item.created_at)}
                  {item.note ? ` · ${item.note}` : ""}
                </Text>
              </View>
            </View>
          ))}
        </SectionCard>
      )}

      {/* Share Trip & Active Controls */}
      {!isCancelled && !isCompleted && (
        <View style={styles.actionRow}>
          <Button
            title="Share Trip Details"
            variant="secondary"
            size="sm"
            icon="share-social-outline"
            style={styles.flex1}
            onPress={handleShareTrip}
          />
          <Button
            title={issueMode ? "Hide Issue" : "Report Issue"}
            variant="outline"
            size="sm"
            icon="flag-outline"
            style={styles.flex1}
            onPress={() => setIssueMode((v) => !v)}
          />
        </View>
      )}

      {!isCancelled && !isCompleted && issueMode && (
        <SectionCard tone="warm">
          <Text style={typography.sectionTitle}>Report Active Ride Issue</Text>
          <View style={styles.reasonWrap}>
            {ONGOING_ISSUE_TYPES.map((issue) => {
              const active = selectedIssue === issue;
              return (
                <Pressable
                  key={issue}
                  onPress={() => setSelectedIssue(issue)}
                  style={[
                    styles.reasonChip,
                    active && styles.reasonChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      active && styles.reasonTextActive
                    ]}
                  >
                    {issue}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <View style={styles.actionRow}>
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
            <Button
              title="Email Issue"
              variant="outline"
              size="sm"
              icon="mail-outline"
              style={styles.flex1}
              onPress={() =>
                Linking.openURL(
                  `mailto:${BRAND_CONFIG.supportEmail}?subject=${encodeURIComponent(
                    `[${booking.booking_code}] Ride Issue: ${selectedIssue}`
                  )}`
                ).catch(() => {})
              }
            />
          </View>
        </SectionCard>
      )}

      {booking.booking_timing === "scheduled" &&
        (booking.status === "request_submitted" ||
          booking.status === "driver_assigned") && (
          <>
            <Button
              title={
                rescheduleMode
                  ? "Close Reschedule"
                  : "Request Reschedule Slot"
              }
              variant="outline"
              size="sm"
              icon="calendar-outline"
              onPress={() => setRescheduleMode((v) => !v)}
            />
            {rescheduleMode && (
              <SectionCard tone="muted">
                <Text style={typography.sectionTitle}>
                  Select New Preferred Window
                </Text>
                <View style={styles.reasonWrap}>
                  {SCHEDULE_PRESETS.map((p) => {
                    const active = rescheduleSlot === p.label;
                    return (
                      <Pressable
                        key={p.key}
                        onPress={() => setRescheduleSlot(p.label)}
                        style={[
                          styles.reasonChip,
                          active && styles.reasonChipActive
                        ]}
                      >
                        <Text
                          style={[
                            styles.reasonText,
                            active && styles.reasonTextActive
                          ]}
                        >
                          {p.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={styles.actionRow}>
                  <Button
                    title="Send to Dispatch"
                    variant="secondary"
                    size="sm"
                    icon="mail-outline"
                    style={styles.flex1}
                    onPress={() =>
                      Linking.openURL(
                        `mailto:${BRAND_CONFIG.supportEmail}?subject=${encodeURIComponent(
                          `Reschedule Request ${booking.booking_code}`
                        )}&body=${encodeURIComponent(
                          `Please reschedule booking ${booking.booking_code} to: ${rescheduleSlot}`
                        )}`
                      ).catch(() => {})
                    }
                  />
                  <Button
                    title="Call Dispatch"
                    variant="outline"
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
            )}
          </>
        )}

      {/* Completed Trip Rating */}
      {isCompleted && (
        <SectionCard tone="warm">
          <View style={styles.rowBetween}>
            <Text style={typography.sectionTitle}>Rate Your Trip</Text>
            {existingReview && <Badge label="Rated" tone="accent" />}
          </View>
          <View style={styles.starRow}>
            {[1, 2, 3, 4, 5].map((star) => (
              <Pressable
                key={star}
                accessibilityRole="button"
                accessibilityLabel={`Rate ${star} stars`}
                onPress={() => setRating(star)}
                style={styles.starBtn}
              >
                <AppIcon
                  name={star <= rating ? "star" : "star-outline"}
                  size={24}
                  color={
                    star <= rating
                      ? theme.colors.warning
                      : theme.colors.textMuted
                  }
                />
              </Pressable>
            ))}
          </View>
          <View style={styles.reasonWrap}>
            {TRIP_REVIEW_TAGS.map((tag) => {
              const active = reviewTags.includes(tag);
              return (
                <Pressable
                  key={tag}
                  onPress={() => toggleReviewTag(tag)}
                  style={[
                    styles.reasonChip,
                    active && styles.reasonChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      active && styles.reasonTextActive
                    ]}
                  >
                    {tag}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            style={styles.input}
            value={reviewComment}
            onChangeText={setReviewComment}
            placeholder="Share feedback on driver punctuality or car handling"
            placeholderTextColor={theme.colors.textMuted}
          />
          {reviewSavedMsg && (
            <Text style={typography.caption}>{reviewSavedMsg}</Text>
          )}
          <Button
            title={existingReview ? "Update Rating" : "Save Trip Rating"}
            variant="accent"
            size="sm"
            onPress={handleSaveReview}
          />
        </SectionCard>
      )}

      {/* Cancel Flow */}
      {canCancel && !cancellingMode && (
        <Button
          title="Cancel Booking"
          variant="danger"
          icon="close-circle-outline"
          onPress={() => setCancellingMode(true)}
        />
      )}

      {canCancel && cancellingMode && (
        <SectionCard tone="warm">
          <Text style={typography.sectionTitle}>Confirm Cancellation</Text>
          <Text style={typography.caption}>
            Select a reason so Operations can log your cancellation.
          </Text>
          <View style={styles.reasonWrap}>
            {CUSTOMER_CANCEL_REASONS.map((reason) => {
              const active = selectedReason === reason;
              return (
                <Pressable
                  key={reason}
                  onPress={() => setSelectedReason(reason)}
                  style={[
                    styles.reasonChip,
                    active && styles.reasonChipActive
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonText,
                      active && styles.reasonTextActive
                    ]}
                  >
                    {reason}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <TextInput
            style={styles.input}
            value={customNote}
            onChangeText={setCustomNote}
            placeholder="Optional note for dispatch"
            placeholderTextColor={theme.colors.textMuted}
          />
          {cancelError && (
            <Text style={styles.errorText} selectable>
              {cancelError}
            </Text>
          )}
          <View style={styles.actionRow}>
            <Button
              title="Keep Booking"
              variant="outline"
              size="sm"
              style={styles.flex1}
              onPress={() => setCancellingMode(false)}
            />
            <Button
              title="Confirm Cancel"
              variant="danger"
              size="sm"
              loading={submittingCancel}
              style={styles.flex1}
              onPress={handleConfirmCancel}
            />
          </View>
        </SectionCard>
      )}

      {onRebook && (booking.status === "trip_completed" || isCancelled) && (
        <Button
          title="Rebook This Route"
          variant="accent"
          icon="refresh"
          onPress={() => {
            onRebook(booking);
            handleClose();
          }}
        />
      )}
    </ModalSheet>
  );
}

const styles = StyleSheet.create({
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
  },
  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: theme.spacing.sm
  },
  driverRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: theme.spacing.md
  },
  avatarBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: theme.colors.primary,
    alignItems: "center",
    justifyContent: "center"
  },
  flex1: { flex: 1 },
  actionRow: {
    flexDirection: "row",
    gap: theme.spacing.sm
  },
  stepperList: { gap: 10 },
  stepRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  stepCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: theme.colors.surfaceMuted,
    alignItems: "center",
    justifyContent: "center"
  },
  stepCircleDone: { backgroundColor: theme.colors.accent },
  stepCircleCurrent: { backgroundColor: theme.colors.secondary },
  stepLabel: {
    fontSize: 13.5,
    color: theme.colors.textSecondary,
    fontWeight: "500"
  },
  stepLabelCurrent: { color: theme.colors.secondary, fontWeight: "700" },
  stepLabelDone: { color: theme.colors.textPrimary, fontWeight: "600" },
  routeBox: {
    backgroundColor: theme.colors.surfaceMuted,
    borderRadius: theme.radius.md,
    padding: theme.spacing.md,
    gap: 5
  },
  routeLine: {
    fontSize: 13.5,
    lineHeight: 19,
    fontWeight: "500",
    color: theme.colors.textPrimary
  },
  handoverText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.accentHover
  },
  photoSections: { gap: theme.spacing.md },
  photoGroup: { gap: theme.spacing.sm },
  photoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  photoCard: {
    width: "48%",
    gap: 4
  },
  photoImg: {
    width: "100%",
    height: 110,
    borderRadius: theme.radius.sm,
    backgroundColor: theme.colors.surfaceMuted
  },
  fareStat: {
    fontSize: 18,
    fontWeight: "800",
    fontVariant: ["tabular-nums"],
    color: theme.colors.accent
  },
  logRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: theme.spacing.sm
  },
  logDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.colors.secondary,
    marginTop: 5
  },
  reasonWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: theme.spacing.sm
  },
  reasonChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  reasonChipActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary
  },
  reasonText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  reasonTextActive: {
    color: theme.colors.onDark
  },
  input: {
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: theme.colors.textPrimary,
    backgroundColor: theme.colors.card
  },
  errorText: {
    fontSize: 13,
    color: theme.colors.danger
  },
  favChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.border,
    backgroundColor: theme.colors.card
  },
  starRow: {
    flexDirection: "row",
    gap: 8
  },
  starBtn: {
    padding: 4
  }
});
