import type { BookingStatus, ServiceType, UserRole } from "../types/domain.ts";

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  request_submitted: "Request Submitted",
  driver_assigned: "Driver Assigned",
  driver_accepted: "Driver Accepted",
  driver_on_the_way: "Driver on the Way",
  driver_arrived: "Driver Arrived",
  vehicle_collected: "Vehicle Collected",
  trip_started: "Trip Started",
  trip_completed: "Trip Completed / Delivered",
  cancelled: "Cancelled"
};

export interface TransitionRule {
  next: BookingStatus;
  allowedRoles: UserRole[];
  serviceTypes?: ServiceType[];
}

export const ALLOWED_TRANSITIONS: Record<BookingStatus, TransitionRule[]> = {
  request_submitted: [
    { next: "driver_assigned", allowedRoles: ["admin"] },
    { next: "cancelled", allowedRoles: ["customer", "admin"] }
  ],
  driver_assigned: [
    { next: "driver_accepted", allowedRoles: ["driver"] },
    // Driver rejection returns the booking to the admin dispatch queue
    { next: "request_submitted", allowedRoles: ["driver", "admin"] },
    // Admin reassignment to another driver
    { next: "driver_assigned", allowedRoles: ["admin"] },
    { next: "cancelled", allowedRoles: ["customer", "admin"] }
  ],
  driver_accepted: [
    { next: "driver_on_the_way", allowedRoles: ["driver"] },
    { next: "driver_assigned", allowedRoles: ["admin"] },
    { next: "cancelled", allowedRoles: ["customer", "admin"] }
  ],
  driver_on_the_way: [
    { next: "driver_arrived", allowedRoles: ["driver"] },
    { next: "cancelled", allowedRoles: ["admin"] }
  ],
  driver_arrived: [
    {
      next: "vehicle_collected",
      allowedRoles: ["driver"],
      serviceTypes: ["showroom_delivery"]
    },
    {
      next: "trip_started",
      allowedRoles: ["driver"],
      serviceTypes: ["driver_for_my_car"]
    },
    { next: "cancelled", allowedRoles: ["admin"] }
  ],
  vehicle_collected: [
    {
      next: "trip_started",
      allowedRoles: ["driver"],
      serviceTypes: ["showroom_delivery"]
    }
  ],
  trip_started: [{ next: "trip_completed", allowedRoles: ["driver"] }],
  trip_completed: [],
  cancelled: []
};

export function isValidBookingTransition(params: {
  from: BookingStatus;
  to: BookingStatus;
  role: UserRole;
  serviceType: ServiceType;
}): boolean {
  const rules = ALLOWED_TRANSITIONS[params.from];
  return rules.some((rule) => {
    if (rule.next !== params.to) return false;
    if (!rule.allowedRoles.includes(params.role)) return false;
    if (rule.serviceTypes && !rule.serviceTypes.includes(params.serviceType)) {
      return false;
    }
    return true;
  });
}
