import {
  BRAND_CONFIG,
  calculateEstimatedFare,
  type FareBreakdown,
  type FareRule,
  type ServiceType,
  type TripType
} from "@drivepro/shared";

export { BRAND_CONFIG, calculateEstimatedFare };
export type { FareBreakdown, FareRule, ServiceType, TripType };

export const PUNE_FARE_RULES: Record<ServiceType, FareRule> = {
  driver_for_my_car: {
    id: "pune-driver-for-my-car",
    city: "Pune",
    service_type: "driver_for_my_car",
    base_fare_inr: 350,
    base_distance_km: 10,
    per_km_rate_inr: 20,
    round_trip_multiplier: 1.8,
    showroom_handling_fee_inr: 0,
    night_surcharge_inr: 150,
    minimum_fare_inr: 350,
    is_active: true,
    updated_at: "2026-01-01T00:00:00Z"
  },
  showroom_delivery: {
    id: "pune-showroom-delivery",
    city: "Pune",
    service_type: "showroom_delivery",
    base_fare_inr: 500,
    base_distance_km: 10,
    per_km_rate_inr: 25,
    round_trip_multiplier: 1.0,
    showroom_handling_fee_inr: 250,
    night_surcharge_inr: 200,
    minimum_fare_inr: 650,
    is_active: true,
    updated_at: "2026-01-01T00:00:00Z"
  }
};

export const SERVICES = [
  {
    id: "driver_for_my_car" as const,
    code: "01",
    title: "Driver for Your Car",
    subtitle: "On-demand & scheduled chauffeurs",
    description:
      "Verified drivers trained on both manual and automatic transmissions arrive at your pickup point in Pune for one-way or round-trip journeys.",
    points: [
      "Manual & automatic transmission certified",
      "One-way or 1.8x round-trip options",
      "Immediate dispatch or scheduled pickup"
    ]
  },
  {
    id: "showroom_delivery" as const,
    code: "02",
    title: "Showroom Delivery",
    subtitle: "Dealer-to-home vehicle handover",
    description:
      "Dedicated vehicle collection from any Pune dealership with photo-documented inspection at collection and doorstep delivery.",
    points: [
      "Collection & delivery photo verification",
      "Structured showroom handover notes",
      "Transparent ₹250 handling fee"
    ]
  },
  {
    id: "verified_dispatch" as const,
    code: "03",
    title: "Verified Dispatch & Tracking",
    subtitle: "End-to-end trip accountability",
    description:
      "Every driver is KYC-approved with licence and Aadhaar verification. Track live status from assignment to completion.",
    points: [
      "Licence, Aadhaar & selfie verification",
      "9-stage live booking lifecycle",
      "Cash, UPI, or bank transfer settlement"
    ]
  }
] as const;

export const LIFECYCLE_STEPS = [
  { key: "request_submitted", label: "Request Submitted", detail: "Pickup, destination & vehicle details logged" },
  { key: "driver_assigned", label: "Driver Assigned", detail: "KYC-verified Pune driver matched by transmission" },
  { key: "vehicle_collected", label: "Vehicle Collected", detail: "Collection photos & odometer check recorded" },
  { key: "trip_completed", label: "Trip Completed", detail: "Delivery photos confirmed & fare settled" }
] as const;

export const PUNE_ZONES = [
  "Koregaon Park",
  "Baner & Balewadi",
  "Hinjewadi",
  "Kothrud",
  "Viman Nagar",
  "Wakad",
  "Hadapsar",
  "Shivajinagar"
] as const;
