export interface SchedulePresetOption {
  key: string;
  label: string;
  offsetHours: number;
}

export const SCHEDULE_PRESETS: SchedulePresetOption[] = [
  { key: "in_2h", label: "In 2 Hours", offsetHours: 2 },
  { key: "in_4h", label: "In 4 Hours", offsetHours: 4 },
  { key: "tomorrow_9am", label: "Tomorrow 9:00 AM", offsetHours: 0 },
  { key: "tomorrow_6pm", label: "Tomorrow 6:00 PM", offsetHours: 0 }
];

export function computePresetIso(presetKey: string): string {
  const now = new Date();
  if (presetKey === "in_2h") {
    return new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  }
  if (presetKey === "in_4h") {
    return new Date(now.getTime() + 4 * 60 * 60 * 1000).toISOString();
  }
  const target = new Date(now);
  target.setDate(target.getDate() + 1);
  if (presetKey === "tomorrow_6pm") {
    target.setHours(18, 0, 0, 0);
  } else {
    target.setHours(9, 0, 0, 0);
  }
  return target.toISOString();
}

export const CUSTOMER_CANCEL_REASONS = [
  "Plans changed",
  "Booked wrong date or time",
  "Driver assignment taking too long",
  "Booked by mistake"
] as const;

export const SAFETY_COMMITMENTS: Array<{
  title: string;
  detail: string;
  icon: "shield-checkmark-outline" | "camera-outline" | "call-outline" | "person-outline";
}> = [
  {
    icon: "shield-checkmark-outline",
    title: "KYC-Verified Drivers Only",
    detail:
      "Every driver must submit their Driving Licence, Aadhaar, and live selfie for Operations verification before going online."
  },
  {
    icon: "person-outline",
    title: "Supervised Dispatch",
    detail:
      "Operations manually assigns an approved, online driver matching your trip type and car transmission."
  },
  {
    icon: "camera-outline",
    title: "Showroom Photo Handover",
    detail:
      "For new vehicle deliveries, drivers capture collection and delivery photos plus handover notes."
  },
  {
    icon: "call-outline",
    title: "Direct Driver & Ops Calling",
    detail:
      "Once a driver is assigned, call them directly or reach Pune Dispatch support anytime from your active booking."
  }
];

export const CLIENT_FAQ_ITEMS: Array<{
  id: string;
  category: "Booking" | "Showroom" | "Payments" | "Safety";
  question: string;
  answer: string;
}> = [
  {
    id: "faq-1",
    category: "Booking",
    question: "How is Driver for My Car different from a cab?",
    answer:
      "DrivePro sends a verified professional driver to drive your own personal car for one-way drops or round trips. No platform vehicle is supplied."
  },
  {
    id: "faq-2",
    category: "Showroom",
    question: "How does New Vehicle Showroom Delivery work?",
    answer:
      "Enter your dealership name, showroom pickup address, home/office delivery address, and vehicle details. Your driver inspects the vehicle, captures collection photos at the showroom, drives to you, and logs delivery photos with handover notes."
  },
  {
    id: "faq-3",
    category: "Payments",
    question: "How are fares calculated and paid?",
    answer:
      "Estimates use active Pune fare rules (base fare, included km, per-km rate, round-trip multiplier or showroom handling fee, and optional night surcharge). Settlements are completed via Cash or UPI and tracked on your booking record."
  },
  {
    id: "faq-4",
    category: "Booking",
    question: "When can I cancel a booking?",
    answer:
      "You can cancel directly from the Bookings tab while the request is Submitted, Driver Assigned, or Driver Accepted. Once the driver is on the way, contact Operations Support for help."
  },
  {
    id: "faq-5",
    category: "Safety",
    question: "Can I save my car details and regular Pune addresses?",
    answer:
      "Yes. Add your vehicles in My Garage and save Home, Work, or frequent pickup/drop locations in Saved Places so future requests take one tap."
  }
];
