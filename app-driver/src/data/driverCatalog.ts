import type { DriverDocumentType } from "@drivepro/shared";
import type { ChecklistItemState, QuizQuestion } from "../types/driverApp";

export const PUNE_SERVICE_ZONES = [
  "Koregaon Park & Kalyani Nagar",
  "Hinjewadi Phase 1–3",
  "Baner & Balewadi",
  "Viman Nagar & Airport Road",
  "Kothrud & Karve Nagar",
  "Kharadi & Magarpatta",
  "Wakad & Pimpri-Chinchwad",
  "Shivajinagar & Deccan"
] as const;

export const DRIVER_DOCUMENT_CATALOG: Array<{
  key: DriverDocumentType;
  title: string;
  subtitle: string;
}> = [
  {
    key: "licence_front",
    title: "Driving Licence (Front)",
    subtitle: "Clear front photo showing licence number and validity"
  },
  {
    key: "licence_back",
    title: "Driving Licence (Back)",
    subtitle: "Back side showing address and vehicle class"
  },
  {
    key: "aadhaar_front",
    title: "Aadhaar Card (Front)",
    subtitle: "Government identity proof"
  },
  {
    key: "aadhaar_back",
    title: "Aadhaar Card (Back)",
    subtitle: "Current residential address side"
  },
  {
    key: "selfie",
    title: "Driver Profile Photo / Selfie",
    subtitle: "Recent front-facing photo for customer verification"
  }
];

export const SHOWROOM_CHECKLIST_TEMPLATE: ChecklistItemState[] = [
  {
    id: "sr-1",
    label: "Match VIN / Chassis & Gate Pass at dealership desk",
    checked: false,
    required: true
  },
  {
    id: "sr-2",
    label: "Inspect exterior body panels, glass, and tyres before exit",
    checked: false,
    required: true
  },
  {
    id: "sr-3",
    label: "Verify PDI booklet, 2 keys, spare tyre & tool kit",
    checked: false,
    required: true
  },
  {
    id: "sr-4",
    label: "Capture collection photos and record starting odometer",
    checked: false,
    required: true
  }
];

export const PERSONAL_CAR_CHECKLIST_TEMPLATE: ChecklistItemState[] = [
  {
    id: "pc-1",
    label: "Verify customer car keys and registration number",
    checked: false,
    required: true
  },
  {
    id: "pc-2",
    label: "Walk-around check for existing dents or scratches",
    checked: false,
    required: true
  },
  {
    id: "pc-3",
    label: "Adjust mirrors, seat, and confirm fuel range",
    checked: false,
    required: true
  }
];

export const DRIVER_PROTOCOL_QUIZ: QuizQuestion[] = [
  {
    id: "q-1",
    prompt:
      "When collecting a new vehicle from a showroom, what is required before departing?",
    options: [
      "Start the trip immediately without photos",
      "Complete the dealership checklist and capture collection photos",
      "Ask the customer to inspect later"
    ],
    correctIndex: 1
  },
  {
    id: "q-2",
    prompt:
      "What happens when a driver declines an assigned booking?",
    options: [
      "It returns to the Operations dispatch queue for reassignment",
      "The booking is permanently deleted",
      "The trip starts automatically"
    ],
    correctIndex: 0
  },
  {
    id: "q-3",
    prompt: "How are Cash and UPI trip payments tracked in DrivePro?",
    options: [
      "Recorded with payment status and method at settlement",
      "Not tracked anywhere",
      "Converted to gift cards"
    ],
    correctIndex: 0
  }
];
