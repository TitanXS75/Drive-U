export type UserRole = "customer" | "driver" | "admin";

export type ServiceType = "driver_for_my_car" | "showroom_delivery";

export type TripType = "one_way" | "round_trip";

export type BookingTiming = "immediate" | "scheduled";

export type DriverApprovalStatus = "pending" | "approved" | "rejected" | "deactivated";

export type DriverDocumentType =
  | "licence_front"
  | "licence_back"
  | "aadhaar_front"
  | "aadhaar_back"
  | "selfie";

export type PaymentStatus = "unpaid" | "paid";

export type PaymentMethod = "cash" | "upi" | "bank_transfer";

export type PhotoStage = "collection" | "delivery";

export type BookingStatus =
  | "request_submitted"
  | "driver_assigned"
  | "driver_accepted"
  | "driver_on_the_way"
  | "driver_arrived"
  | "vehicle_collected"
  | "trip_started"
  | "trip_completed"
  | "cancelled";

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone: string;
  email: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DriverProfile {
  id: string;
  approval_status: DriverApprovalStatus;
  rejection_reason: string | null;
  is_online: boolean;
  licence_number: string;
  licence_expiry: string;
  experience_years: number;
  transmission_skills: ("manual" | "automatic")[];
  home_zone: string;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface FareRule {
  id: string;
  city: string;
  service_type: ServiceType;
  base_fare_inr: number;
  base_distance_km: number;
  per_km_rate_inr: number;
  round_trip_multiplier: number;
  showroom_handling_fee_inr: number;
  night_surcharge_inr: number;
  minimum_fare_inr: number;
  is_active: boolean;
  updated_at: string;
}

export interface Booking {
  id: string;
  booking_code: string;
  customer_id: string;
  driver_id: string | null;
  service_type: ServiceType;
  status: BookingStatus;
  trip_type: TripType | null;
  booking_timing: BookingTiming;
  scheduled_at: string | null;
  pickup_address: string;
  pickup_lat: number | null;
  pickup_lng: number | null;
  destination_address: string;
  destination_lat: number | null;
  destination_lng: number | null;
  estimated_distance_km: number;
  showroom_name: string | null;
  vehicle_make: string | null;
  vehicle_model: string | null;
  vehicle_transmission: string | null;
  vehicle_notes: string | null;
  handover_notes: string | null;
  customer_notes: string | null;
  estimated_fare_inr: number;
  final_fare_inr: number | null;
  payment_status: PaymentStatus;
  payment_method: PaymentMethod | null;
  payment_reference: string | null;
  created_at: string;
  assigned_at: string | null;
  started_at: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
}

export interface BookingPhoto {
  id: string;
  booking_id: string;
  uploaded_by: string;
  stage: PhotoStage;
  cloudinary_public_id: string;
  secure_url: string;
  caption: string | null;
  created_at: string;
}
