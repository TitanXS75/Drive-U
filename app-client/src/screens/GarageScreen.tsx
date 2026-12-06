import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions
} from "react-native";
import { AppIcon } from "../components/ui/AppIcon";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { ModalSheet } from "../components/ui/ModalSheet";
import { SectionCard } from "../components/ui/SectionCard";
import { SegmentedTabs, type SubTabOption } from "../components/ui/SegmentedTabs";
import { useClientApp } from "../context/ClientAppContext";
import { theme, typography } from "../theme/tokens";
import type { GarageSubTab, SavedAddressLabel } from "../types/clientApp";

export function GarageScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= 840;

  const {
    garageSubTab,
    setGarageSubTab,
    savedCars,
    addSavedCar,
    removeSavedCar,
    setPrimaryCar,
    savedAddresses,
    addSavedAddress,
    removeSavedAddress,
    applyBookingPrefill
  } = useClientApp();

  const [carModalOpen, setCarModalOpen] = useState(false);
  const [nickname, setNickname] = useState("");
  const [make, setMake] = useState("");
  const [model, setModel] = useState("");
  const [transmission, setTransmission] = useState<"manual" | "automatic">(
    "automatic"
  );
  const [regNote, setRegNote] = useState("");
  const [carError, setCarError] = useState<string | null>(null);

  const [addrModalOpen, setAddrModalOpen] = useState(false);
  const [category, setCategory] = useState<SavedAddressLabel>("home");
  const [addrLabel, setAddrLabel] = useState("Home");
  const [addrText, setAddrText] = useState("");
  const [landmark, setLandmark] = useState("");
  const [addrError, setAddrError] = useState<string | null>(null);

  const subTabs: Array<SubTabOption<GarageSubTab>> = useMemo(
    () => [
      {
        key: "cars",
        label: "Saved Vehicles",
        icon: "car-sport-outline",
        badgeCount: savedCars.length
      },
      {
        key: "addresses",
        label: "Saved Places",
        icon: "location-outline",
        badgeCount: savedAddresses.length
      }
    ],
    [savedCars.length, savedAddresses.length]
  );

  function handleSaveCar() {
    setCarError(null);
    if (!make.trim() || !model.trim()) {
      setCarError("Enter both vehicle make and model.");
      return;
    }
    addSavedCar({
      nickname: nickname.trim() || `${make.trim()} ${model.trim()}`,
      make: make.trim(),
      model: model.trim(),
      transmission,
      registrationNote: regNote.trim() || undefined
    });
    setNickname("");
    setMake("");
    setModel("");
    setRegNote("");
    setCarModalOpen(false);
  }

  function handleSaveAddress() {
    setAddrError(null);
    if (!addrLabel.trim() || addrText.trim().length < 5) {
      setAddrError("Enter a label and full pickup/drop address.");
      return;
    }
    addSavedAddress({
      category,
      label: addrLabel.trim(),
      address: addrText.trim(),
      landmark: landmark.trim() || undefined
    });
    setAddrLabel("Home");
    setAddrText("");
    setLandmark("");
    setAddrModalOpen(false);
  }

  return (
    <View style={styles.root}>
      <View style={styles.topHeader}>
        <View style={styles.rowBetween}>
          <View style={styles.flex1}>
            <Text style={typography.title}>My Garage &amp; Places</Text>
            <Text style={typography.caption}>
              Save your cars and frequent Pune addresses for one-tap booking
            </Text>
          </View>
          <Button
            title={garageSubTab === "cars" ? "Add Car" : "Add Place"}
            variant="accent"
            size="sm"
            icon="add"
            onPress={() => {
              if (garageSubTab === "cars") setCarModalOpen(true);
              else setAddrModalOpen(true);
            }}
          />
        </View>
      </View>

      {!isWide && (
        <SegmentedTabs
          options={subTabs}
          activeKey={garageSubTab}
          onChange={setGarageSubTab}
        />
      )}

      {garageSubTab === "cars" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          {savedCars.length === 0 ? (
            <SectionCard tone="muted">
              <AppIcon
                name="car-sport-outline"
                size={32}
                color={theme.colors.primary}
              />
              <Text style={typography.sectionTitle}>No saved vehicles yet</Text>
              <Text style={typography.body}>
                Add your personal car so transmission and vehicle details
                auto-fill whenever you request a driver.
              </Text>
              <Button
                title="Add Your First Car"
                variant="primary"
                size="sm"
                icon="add"
                onPress={() => setCarModalOpen(true)}
              />
            </SectionCard>
          ) : (
            <View style={isWide ? styles.wideGrid : styles.stack}>
              {savedCars.map((car) => (
                <View
                  key={car.id}
                  style={isWide ? styles.wideCardHalf : undefined}
                >
                  <SectionCard tone={car.isPrimary ? "warm" : "default"}>
                    <View style={styles.rowBetween}>
                      <View style={styles.badgePair}>
                        {car.isPrimary && (
                          <Badge label="PRIMARY" tone="accent" />
                        )}
                        <Badge
                          label={
                            car.transmission === "automatic"
                              ? "Automatic"
                              : "Manual"
                          }
                          tone="secondary"
                        />
                      </View>
                      <Pressable onPress={() => removeSavedCar(car.id)}>
                        <AppIcon
                          name="trash-outline"
                          size={18}
                          color={theme.colors.danger}
                        />
                      </Pressable>
                    </View>

                    <Text style={typography.headline}>{car.nickname}</Text>
                    <Text style={typography.body}>
                      {car.make} {car.model}
                      {car.registrationNote
                        ? ` · ${car.registrationNote}`
                        : ""}
                    </Text>

                    <View style={styles.rowGap}>
                      <Button
                        title="Use in Booking"
                        variant="accent"
                        size="sm"
                        style={styles.flex1}
                        onPress={() =>
                          applyBookingPrefill({
                            serviceType: "driver_for_my_car",
                            vehicleMake: car.make,
                            vehicleModel: car.model,
                            vehicleTransmission: car.transmission
                          })
                        }
                      />
                      {!car.isPrimary && (
                        <Button
                          title="Set Primary"
                          variant="outline"
                          size="sm"
                          style={styles.flex1}
                          onPress={() => setPrimaryCar(car.id)}
                        />
                      )}
                    </View>
                  </SectionCard>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {garageSubTab === "addresses" && (
        <ScrollView
          contentContainerStyle={[
            styles.scrollBody,
            !isWide && styles.scrollBodyMobile
          ]}
        >
          {savedAddresses.length === 0 ? (
            <SectionCard tone="muted">
              <AppIcon
                name="location-outline"
                size={32}
                color={theme.colors.primary}
              />
              <Text style={typography.sectionTitle}>No saved places yet</Text>
              <Text style={typography.body}>
                Save Home, Work, or frequent Pune destinations for one-tap
                pickup and drop selection.
              </Text>
              <Button
                title="Add Saved Place"
                variant="primary"
                size="sm"
                icon="add"
                onPress={() => setAddrModalOpen(true)}
              />
            </SectionCard>
          ) : (
            <View style={isWide ? styles.wideGrid : styles.stack}>
              {savedAddresses.map((addr) => (
                <View
                  key={addr.id}
                  style={isWide ? styles.wideCardHalf : undefined}
                >
                  <SectionCard>
                    <View style={styles.rowBetween}>
                      <Badge
                        label={addr.category.toUpperCase()}
                        tone={
                          addr.category === "home"
                            ? "accent"
                            : addr.category === "work"
                            ? "secondary"
                            : "neutral"
                        }
                      />
                      <Pressable onPress={() => removeSavedAddress(addr.id)}>
                        <AppIcon
                          name="trash-outline"
                          size={18}
                          color={theme.colors.danger}
                        />
                      </Pressable>
                    </View>
                    <Text style={typography.headline}>{addr.label}</Text>
                    <Text style={typography.body}>{addr.address}</Text>
                    {addr.landmark && (
                      <Text style={typography.caption}>
                        Landmark: {addr.landmark}
                      </Text>
                    )}
                    <View style={styles.rowGap}>
                      <Button
                        title="Set as Pickup"
                        variant="outline"
                        size="sm"
                        style={styles.flex1}
                        onPress={() =>
                          applyBookingPrefill({
                            serviceType: "driver_for_my_car",
                            pickupAddress: addr.address
                          })
                        }
                      />
                      <Button
                        title="Set as Drop"
                        variant="primary"
                        size="sm"
                        style={styles.flex1}
                        onPress={() =>
                          applyBookingPrefill({
                            serviceType: "driver_for_my_car",
                            destinationAddress: addr.address
                          })
                        }
                      />
                    </View>
                  </SectionCard>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      <ModalSheet
        visible={carModalOpen}
        onClose={() => setCarModalOpen(false)}
        title="Add Vehicle to Garage"
      >
        <Text style={typography.label}>Car Nickname (optional)</Text>
        <TextInput
          style={styles.input}
          value={nickname}
          onChangeText={setNickname}
          placeholder="e.g. Family SUV"
          placeholderTextColor={theme.colors.textMuted}
        />
        <View style={styles.rowGap}>
          <View style={styles.flex1}>
            <Text style={typography.label}>Make</Text>
            <TextInput
              style={styles.input}
              value={make}
              onChangeText={setMake}
              placeholder="e.g. Hyundai"
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>
          <View style={styles.flex1}>
            <Text style={typography.label}>Model</Text>
            <TextInput
              style={styles.input}
              value={model}
              onChangeText={setModel}
              placeholder="e.g. Creta"
              placeholderTextColor={theme.colors.textMuted}
            />
          </View>
        </View>

        <Text style={typography.label}>Transmission</Text>
        <View style={styles.rowGap}>
          {(["automatic", "manual"] as const).map((tx) => {
            const active = transmission === tx;
            return (
              <Pressable
                key={tx}
                onPress={() => setTransmission(tx)}
                style={[styles.choiceChip, active && styles.choiceChipActive]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    active && styles.choiceTextActive
                  ]}
                >
                  {tx === "automatic" ? "Automatic" : "Manual"}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={typography.label}>Registration / Color Note (optional)</Text>
        <TextInput
          style={styles.input}
          value={regNote}
          onChangeText={setRegNote}
          placeholder="e.g. MH12 · Silver"
          placeholderTextColor={theme.colors.textMuted}
        />
        {carError && <Text style={styles.errorText}>{carError}</Text>}
        <Button
          title="Save Vehicle"
          variant="accent"
          onPress={handleSaveCar}
        />
      </ModalSheet>

      <ModalSheet
        visible={addrModalOpen}
        onClose={() => setAddrModalOpen(false)}
        title="Add Saved Place"
      >
        <Text style={typography.label}>Category</Text>
        <View style={styles.rowGap}>
          {(["home", "work", "other"] as const).map((cat) => {
            const active = category === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => {
                  setCategory(cat);
                  if (
                    addrLabel === "Home" ||
                    addrLabel === "Work" ||
                    addrLabel === "Other"
                  ) {
                    setAddrLabel(
                      cat.charAt(0).toUpperCase() + cat.slice(1)
                    );
                  }
                }}
                style={[styles.choiceChip, active && styles.choiceChipActive]}
              >
                <Text
                  style={[
                    styles.choiceText,
                    active && styles.choiceTextActive
                  ]}
                >
                  {cat.toUpperCase()}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <Text style={typography.label}>Label</Text>
        <TextInput
          style={styles.input}
          value={addrLabel}
          onChangeText={setAddrLabel}
          placeholder="e.g. Home, Baner Office"
          placeholderTextColor={theme.colors.textMuted}
        />

        <Text style={typography.label}>Full Pune Address</Text>
        <TextInput
          style={styles.input}
          value={addrText}
          onChangeText={setAddrText}
          placeholder="Building, street, locality, Pune"
          placeholderTextColor={theme.colors.textMuted}
        />

        <Text style={typography.label}>Landmark / Gate Note (optional)</Text>
        <TextInput
          style={styles.input}
          value={landmark}
          onChangeText={setLandmark}
          placeholder="e.g. Near West Gate"
          placeholderTextColor={theme.colors.textMuted}
        />

        {addrError && <Text style={styles.errorText}>{addrError}</Text>}
        <Button
          title="Save Place"
          variant="accent"
          onPress={handleSaveAddress}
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
    gap: theme.spacing.sm
  },
  badgePair: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6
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
    fontSize: 12.5,
    fontWeight: "600",
    color: theme.colors.textSecondary
  },
  choiceTextActive: { color: theme.colors.onDark },
  errorText: { color: theme.colors.danger, fontSize: 13 }
});
