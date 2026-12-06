import { useState } from "react";
import {
  BRAND_CONFIG,
  calculateEstimatedFare,
  type FareRule,
  type ServiceType,
  type TripType
} from "@drivepro/shared";
import { Car, Building2, Moon, ArrowLeftRight } from "lucide-react";
import { SegmentedPillSwitch } from "./uiverse/UiverseControls";
import { SpotlightCard } from "./reactbits/SpotlightCard";

const ILLUSTRATIVE_PUNE_RULES: Record<ServiceType, FareRule> = {
  driver_for_my_car: {
    id: "illustrative-personal",
    city: BRAND_CONFIG.defaultCity,
    service_type: "driver_for_my_car",
    base_fare_inr: 349,
    base_distance_km: 10,
    per_km_rate_inr: 22,
    round_trip_multiplier: 1.75,
    showroom_handling_fee_inr: 0,
    night_surcharge_inr: 150,
    minimum_fare_inr: 349,
    is_active: true,
    updated_at: "2026-12-01T00:00:00Z"
  },
  showroom_delivery: {
    id: "illustrative-showroom",
    city: BRAND_CONFIG.defaultCity,
    service_type: "showroom_delivery",
    base_fare_inr: 499,
    base_distance_km: 10,
    per_km_rate_inr: 25,
    round_trip_multiplier: 1,
    showroom_handling_fee_inr: 250,
    night_surcharge_inr: 150,
    minimum_fare_inr: 749,
    is_active: true,
    updated_at: "2026-12-01T00:00:00Z"
  }
};

export function FareEstimatorCard() {
  const [serviceType, setServiceType] =
    useState<ServiceType>("driver_for_my_car");
  const [distanceKm, setDistanceKm] = useState<number>(18);
  const [tripType, setTripType] = useState<TripType>("one_way");
  const [isNightTrip, setIsNightTrip] = useState<boolean>(false);

  const rule = ILLUSTRATIVE_PUNE_RULES[serviceType];
  const estimate = calculateEstimatedFare(rule, {
    serviceType,
    distanceKm,
    tripType: serviceType === "driver_for_my_car" ? tripType : "one_way",
    isNightTrip
  });

  return (
    <SpotlightCard
      className="fare-estimator-card"
      spotlightColor="rgba(52, 211, 153, 0.14)"
    >
      <div className="fare-card-head">
        <div>
          <h2 className="fare-card-title">Pune Fare Preview</h2>
          <p className="fare-card-sub">
            Sample Pune rate card · Final fare shown in app before booking
          </p>
        </div>
        <span className="fare-currency-chip">{BRAND_CONFIG.currencyCode}</span>
      </div>

      <SegmentedPillSwitch<ServiceType>
        layoutId="fare-service-pill"
        ariaLabel="Select service for fare estimate"
        dark
        value={serviceType}
        onChange={setServiceType}
        options={[
          {
            value: "driver_for_my_car",
            label: "My Car",
            icon: <Car size={15} strokeWidth={2} />
          },
          {
            value: "showroom_delivery",
            label: "Showroom",
            icon: <Building2 size={15} strokeWidth={2} />
          }
        ]}
      />

      <div className="fare-slider-block">
        <div className="fare-slider-row">
          <label htmlFor="pune-distance-range" className="fare-label">
            Estimated Pune distance
          </label>
          <span className="fare-distance-value num">{distanceKm} km</span>
        </div>
        <input
          id="pune-distance-range"
          type="range"
          min={4}
          max={60}
          step={1}
          value={distanceKm}
          onChange={(e) => setDistanceKm(Number(e.target.value))}
          className="ui-range-slider"
        />
        <div className="fare-range-ticks num" aria-hidden="true">
          <span>4 km</span>
          <span>30 km</span>
          <span>60 km</span>
        </div>
      </div>

      <div className="fare-toggles-row">
        {serviceType === "driver_for_my_car" && (
          <button
            type="button"
            className={`ui-chip-toggle ${tripType === "round_trip" ? "is-on" : ""}`}
            aria-pressed={tripType === "round_trip"}
            onClick={() =>
              setTripType((prev) =>
                prev === "one_way" ? "round_trip" : "one_way"
              )
            }
          >
            <ArrowLeftRight size={14} strokeWidth={2} />
            <span>Round trip</span>
          </button>
        )}

        <button
          type="button"
          className={`ui-chip-toggle ${isNightTrip ? "is-on" : ""}`}
          aria-pressed={isNightTrip}
          onClick={() => setIsNightTrip((prev) => !prev)}
        >
          <Moon size={14} strokeWidth={2} />
          <span>Night hours</span>
        </button>
      </div>

      <div className="fare-breakdown">
        <div className="fare-line">
          <span>Base fare (first {rule.base_distance_km} km)</span>
          <span className="num">
            {BRAND_CONFIG.currencySymbol}
            {estimate.baseFareInr}
          </span>
        </div>
        {estimate.extraDistanceFeeInr > 0 && (
          <div className="fare-line">
            <span>Distance &amp; trip adjustment</span>
            <span className="num">
              {BRAND_CONFIG.currencySymbol}
              {estimate.extraDistanceFeeInr}
            </span>
          </div>
        )}
        {estimate.showroomHandlingFeeInr > 0 && (
          <div className="fare-line">
            <span>Showroom handover &amp; photo audit</span>
            <span className="num">
              {BRAND_CONFIG.currencySymbol}
              {estimate.showroomHandlingFeeInr}
            </span>
          </div>
        )}
        {estimate.nightSurchargeInr > 0 && (
          <div className="fare-line">
            <span>Night dispatch surcharge</span>
            <span className="num">
              {BRAND_CONFIG.currencySymbol}
              {estimate.nightSurchargeInr}
            </span>
          </div>
        )}
        <div className="fare-total-row">
          <span>Estimated total</span>
          <span className="fare-total-amount num">
            {BRAND_CONFIG.currencySymbol}
            {estimate.estimatedTotalInr}
          </span>
        </div>
      </div>
    </SpotlightCard>
  );
}
