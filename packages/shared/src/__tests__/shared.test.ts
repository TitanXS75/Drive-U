import assert from "node:assert/strict";
import test from "node:test";
import { calculateEstimatedFare } from "../fare/estimator.ts";
import { isValidBookingTransition } from "../state/bookingLifecycle.ts";
import type { FareRule } from "../types/domain.ts";

const sampleMyCarRule: FareRule = {
  id: "rule-1",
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
  updated_at: "2026-12-05T00:00:00Z"
};

test("booking lifecycle allows showroom vehicle_collected only for showroom_delivery", () => {
  assert.equal(
    isValidBookingTransition({
      from: "driver_arrived",
      to: "vehicle_collected",
      role: "driver",
      serviceType: "showroom_delivery"
    }),
    true
  );

  assert.equal(
    isValidBookingTransition({
      from: "driver_arrived",
      to: "vehicle_collected",
      role: "driver",
      serviceType: "driver_for_my_car"
    }),
    false
  );
});

test("booking lifecycle blocks customer from assigning drivers", () => {
  assert.equal(
    isValidBookingTransition({
      from: "request_submitted",
      to: "driver_assigned",
      role: "customer",
      serviceType: "driver_for_my_car"
    }),
    false
  );
});

test("fare estimator computes one-way and round-trip estimates accurately", () => {
  const oneWay = calculateEstimatedFare(sampleMyCarRule, {
    serviceType: "driver_for_my_car",
    distanceKm: 15,
    tripType: "one_way"
  });
  assert.equal(oneWay.estimatedTotalInr, 450);

  const roundTrip = calculateEstimatedFare(sampleMyCarRule, {
    serviceType: "driver_for_my_car",
    distanceKm: 15,
    tripType: "round_trip"
  });
  assert.equal(roundTrip.estimatedTotalInr, 810);
});
