import type { BookingStatus, ServiceType } from "@drivepro/shared";

export type ClientTab = "home" | "bookings" | "garage" | "profile";

export type HomeSubTab = "request" | "fares" | "updates";
export type BookingsSubTab = "active" | "scheduled" | "history";
export type GarageSubTab = "cars" | "addresses";
export type ProfileSubTab =
  | "account"
  | "settings"
  | "notifications"
  | "safety"
  | "help";

export type ProfileSectionRoute = ProfileSubTab;

export type AppLanguage = "en" | "mr" | "hi";

export interface NotificationPreferences {
  tripStatusAlerts: boolean;
  driverArrivalAlerts: boolean;
  scheduleReminders: boolean;
}

export type DriverSpokenLanguage = "any" | "marathi" | "hindi" | "english";

export type VehicleBodyType = "hatchback" | "sedan" | "suv" | "luxury";

export interface FavouriteDriver {
  id: string;
  fullName: string;
  phone: string;
  homeZone: string;
  experienceYears: number;
  lastBookingCode?: string;
}

export interface TripReview {
  bookingId: string;
  rating: number;
  tags: string[];
  comment?: string;
  createdAt: string;
}

export interface ClientAppSettings {
  language: AppLanguage;
  defaultTransmission: "manual" | "automatic";
  preferredDriverLanguage: DriverSpokenLanguage;
  notifications: NotificationPreferences;
}

export type TravelMode =
  | "in_city"
  | "outstation"
  | "airport"
  | "round_trip"
  | "night_drop";

export type SavedAddressLabel = "home" | "work" | "other";

export interface SavedCar {
  id: string;
  nickname: string;
  make: string;
  model: string;
  transmission: "manual" | "automatic";
  registrationNote?: string;
  isPrimary?: boolean;
}

export interface SavedAddress {
  id: string;
  category: SavedAddressLabel;
  label: string;
  address: string;
  landmark?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  phone: string;
  relation: string;
}

export interface BookingStatusHistoryItem {
  id: string;
  booking_id: string;
  from_status: BookingStatus | null;
  to_status: BookingStatus;
  changed_by_role: string;
  note: string | null;
  created_at: string;
}

export interface AssignedDriverInfo {
  id: string;
  full_name: string;
  phone: string;
  avatar_url: string | null;
  experience_years: number;
  transmission_skills: ("manual" | "automatic")[];
  home_zone: string;
}

export interface ClientNotificationItem {
  id: string;
  bookingId?: string;
  category: "booking" | "driver" | "system";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface BookingDraftPrefill {
  serviceType: ServiceType;
  travelMode?: TravelMode;
  pickupAddress?: string;
  destinationAddress?: string;
  estimatedDistanceKm?: string;
  showroomName?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleTransmission?: "manual" | "automatic";
  nonce: number;
}
