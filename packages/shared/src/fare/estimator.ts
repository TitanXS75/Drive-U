import type { FareRule, ServiceType, TripType } from "../types/domain.ts";

export interface FareEstimateInput {
  serviceType: ServiceType;
  distanceKm: number;
  tripType?: TripType;
  isNightTrip?: boolean;
}

export interface FareBreakdown {
  baseFareInr: number;
  extraDistanceFeeInr: number;
  showroomHandlingFeeInr: number;
  nightSurchargeInr: number;
  subtotalInr: number;
  estimatedTotalInr: number;
}

/**
 * Computes an indicative INR fare estimate from active Pune fare rules.
 * Final fare rules and adjustments are controlled by the business owner in Admin.
 */
export function calculateEstimatedFare(
  rule: FareRule,
  input: FareEstimateInput
): FareBreakdown {
  const safeDistance = Math.max(0, input.distanceKm);
  const extraKm = Math.max(0, safeDistance - rule.base_distance_km);

  const rawDistanceSubtotal = rule.base_fare_inr + extraKm * rule.per_km_rate_inr;
  const tripMultiplier =
    input.serviceType === "driver_for_my_car" && input.tripType === "round_trip"
      ? rule.round_trip_multiplier
      : 1;

  const tripFare = rawDistanceSubtotal * tripMultiplier;
  const showroomFee =
    input.serviceType === "showroom_delivery" ? rule.showroom_handling_fee_inr : 0;
  const nightFee = input.isNightTrip ? rule.night_surcharge_inr : 0;

  const subtotal = Math.round(tripFare + showroomFee + nightFee);
  const total = Math.max(rule.minimum_fare_inr, subtotal);

  return {
    baseFareInr: Math.round(rule.base_fare_inr),
    extraDistanceFeeInr: Math.round(tripFare - rule.base_fare_inr),
    showroomHandlingFeeInr: Math.round(showroomFee),
    nightSurchargeInr: Math.round(nightFee),
    subtotalInr: subtotal,
    estimatedTotalInr: Math.round(total)
  };
}
