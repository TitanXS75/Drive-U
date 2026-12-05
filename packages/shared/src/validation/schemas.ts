import { z } from "zod";

export const indianPhoneSchema = z
  .string()
  .regex(/^\+91[6-9]\d{9}$/, "Enter a valid Indian mobile number (+91XXXXXXXXXX)");

export const driverForMyCarBookingSchema = z.object({
  service_type: z.literal("driver_for_my_car"),
  pickup_address: z.string().min(5, "Pickup address is required"),
  pickup_lat: z.number().nullable().optional(),
  pickup_lng: z.number().nullable().optional(),
  destination_address: z.string().min(5, "Destination address is required"),
  destination_lat: z.number().nullable().optional(),
  destination_lng: z.number().nullable().optional(),
  estimated_distance_km: z.number().min(0).max(1000),
  trip_type: z.enum(["one_way", "round_trip"]),
  booking_timing: z.enum(["immediate", "scheduled"]),
  scheduled_at: z.string().datetime().nullable().optional(),
  customer_notes: z.string().max(500).nullable().optional()
});

export const showroomDeliveryBookingSchema = z.object({
  service_type: z.literal("showroom_delivery"),
  showroom_name: z.string().min(2, "Showroom name is required"),
  pickup_address: z.string().min(5, "Showroom address is required"),
  pickup_lat: z.number().nullable().optional(),
  pickup_lng: z.number().nullable().optional(),
  destination_address: z.string().min(5, "Delivery address is required"),
  destination_lat: z.number().nullable().optional(),
  destination_lng: z.number().nullable().optional(),
  estimated_distance_km: z.number().min(0).max(1000),
  vehicle_make: z.string().min(2, "Vehicle make is required"),
  vehicle_model: z.string().min(1, "Vehicle model is required"),
  vehicle_transmission: z.enum(["manual", "automatic"]).default("manual"),
  vehicle_notes: z.string().max(500).nullable().optional(),
  booking_timing: z.enum(["immediate", "scheduled"]).default("scheduled"),
  scheduled_at: z.string().datetime("Preferred delivery date & time is required"),
  customer_notes: z.string().max(500).nullable().optional()
});

export const createBookingSchema = z
  .discriminatedUnion("service_type", [
    driverForMyCarBookingSchema,
    showroomDeliveryBookingSchema
  ])
  .refine(
    (data) =>
      data.service_type !== "driver_for_my_car" ||
      data.booking_timing === "immediate" ||
      Boolean(data.scheduled_at),
    {
      message: "Scheduled date and time is required for scheduled bookings",
      path: ["scheduled_at"]
    }
  );

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
