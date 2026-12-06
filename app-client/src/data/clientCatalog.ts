import type { TripType } from "@drivepro/shared";
import type { AppIconName } from "../components/ui/AppIcon";
import type { AppLanguage, TravelMode } from "../types/clientApp";

export const APP_LANGUAGE_OPTIONS: Array<{
  key: AppLanguage;
  label: string;
  nativeLabel: string;
  greetingWord: string;
  subtitle: string;
  profileSubtitle: string;
}> = [
  {
    key: "en",
    label: "English",
    nativeLabel: "English",
    greetingWord: "Hi",
    subtitle: "Verified Drivers on Demand",
    profileSubtitle:
      "Account, language, notifications, safety & FAQs"
  },
  {
    key: "mr",
    label: "Marathi",
    nativeLabel: "मराठी",
    greetingWord: "नमस्कार",
    subtitle: "तुमच्या कारसाठी प्रमाणित ड्रायव्हर",
    profileSubtitle:
      "खाते, भाषा, सूचना, सुरक्षा आणि मदत"
  },
  {
    key: "hi",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    greetingWord: "नमस्ते",
    subtitle: "आपकी कार के लिए सत्यापित ड्राइवर",
    profileSubtitle:
      "खाता, भाषा, सूचनाएं, सुरक्षा और सहायता"
  }
];

export interface TravelModeConfig {
  key: TravelMode;
  title: string;
  subtitle: string;
  badge: string;
  icon: AppIconName;
  defaultTripType: TripType;
  defaultNightTrip: boolean;
  defaultTiming: "immediate" | "scheduled";
  suggestedDestination?: string;
}

export const DRIVE_TRAVEL_MODES: TravelModeConfig[] = [
  {
    key: "in_city",
    title: "In-City Drive",
    subtitle: "Pune point-to-point or multi-stop errands",
    badge: "Pune Local",
    icon: "navigate-outline",
    defaultTripType: "one_way",
    defaultNightTrip: false,
    defaultTiming: "immediate"
  },
  {
    key: "outstation",
    title: "Outstation",
    subtitle: "Mumbai, Lonavala, Mahabaleshwar & highway drives",
    badge: "Intercity",
    icon: "map-outline",
    defaultTripType: "round_trip",
    defaultNightTrip: false,
    defaultTiming: "scheduled"
  },
  {
    key: "airport",
    title: "Airport Transfer",
    subtitle: "On-time Pune Airport (PNQ) pickup or drop",
    badge: "PNQ Airport",
    icon: "airplane-outline",
    defaultTripType: "one_way",
    defaultNightTrip: false,
    defaultTiming: "scheduled",
    suggestedDestination: "Pune International Airport (PNQ), Lohegaon"
  },
  {
    key: "round_trip",
    title: "Round Trip",
    subtitle: "Wait-and-return driver for meetings & shopping",
    badge: "Same Driver",
    icon: "repeat-outline",
    defaultTripType: "round_trip",
    defaultNightTrip: false,
    defaultTiming: "immediate"
  },
  {
    key: "night_drop",
    title: "Night Safe Drop",
    subtitle: "Late-evening & after-party drop in your own car",
    badge: "After Hours",
    icon: "moon-outline",
    defaultTripType: "one_way",
    defaultNightTrip: true,
    defaultTiming: "immediate"
  }
];

export const OUTSTATION_CORRIDORS: Array<{
  label: string;
  destination: string;
  approxKm: string;
}> = [
  {
    label: "Mumbai / BKC",
    destination: "Mumbai (BKC / South Mumbai)",
    approxKm: "155"
  },
  {
    label: "Mumbai Airport (BOM)",
    destination: "Chhatrapati Shivaji Maharaj Intl Airport (BOM), Mumbai",
    approxKm: "160"
  },
  {
    label: "Lonavala",
    destination: "Lonavala, Maharashtra",
    approxKm: "68"
  },
  {
    label: "Mahabaleshwar",
    destination: "Mahabaleshwar, Satara",
    approxKm: "120"
  },
  {
    label: "Nashik",
    destination: "Nashik, Maharashtra",
    approxKm: "210"
  }
];

export const DRIVER_SPOKEN_LANGUAGES: Array<{
  key: "any" | "marathi" | "hindi" | "english";
  label: string;
}> = [
  { key: "any", label: "Any Language" },
  { key: "marathi", label: "Marathi" },
  { key: "hindi", label: "Hindi" },
  { key: "english", label: "English" }
];

export const VEHICLE_BODY_TYPES: Array<{
  key: "hatchback" | "sedan" | "suv" | "luxury";
  label: string;
}> = [
  { key: "hatchback", label: "Hatchback" },
  { key: "sedan", label: "Sedan" },
  { key: "suv", label: "SUV / MPV" },
  { key: "luxury", label: "Luxury" }
];

export const DURATION_USAGE_OPTIONS = [
  "Point-to-Point",
  "2 Hours",
  "4 Hours",
  "8 Hours",
  "Full Day (12h)"
] as const;

export const PUNE_POPULAR_HUBS: Array<{
  label: string;
  address: string;
}> = [
  {
    label: "Pune Airport (PNQ)",
    address: "Pune International Airport (PNQ), Lohegaon, Pune"
  },
  {
    label: "Pune Station",
    address: "Pune Junction Railway Station, Agarkar Nagar, Pune"
  },
  {
    label: "Hinjewadi Ph 2",
    address: "Rajiv Gandhi Infotech Park Phase 2, Hinjewadi, Pune"
  },
  {
    label: "Baner",
    address: "Baner Road, Pune"
  },
  {
    label: "Wakad",
    address: "Wakad, Pimpri-Chinchwad, Pune"
  },
  {
    label: "Koregaon Park",
    address: "Koregaon Park, Pune"
  },
  {
    label: "Kharadi EON",
    address: "EON IT Park, Kharadi, Pune"
  }
];

export const TRIP_REVIEW_TAGS = [
  "Punctual",
  "Smooth Driving",
  "Polite & Uniformed",
  "Good Route Knowledge",
  "Careful Parking"
] as const;

export const ONGOING_ISSUE_TYPES = [
  "Driver delayed",
  "Pickup location confusion",
  "Need driver change",
  "Vehicle or safety concern"
] as const;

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
