import type { Booking, DriverDocumentType } from "@drivepro/shared";

export type DriverTab = "home" | "bookings" | "active" | "earnings" | "profile";

export type HomeSubTab = "dashboard" | "zones" | "alerts";
export type BookingsSubTab = "available" | "my_trips" | "scheduled" | "history";
export type ActiveSubTab = "live" | "checklists" | "summary";
export type EarningsSubTab = "overview" | "settlements" | "score";
export type ProfileSubTab = "account" | "kyc" | "training" | "support";

export interface NotificationItem {
  id: string;
  category: "booking" | "payout" | "compliance";
  title: string;
  body: string;
  timestamp: string;
  read: boolean;
}

export interface ChecklistItemState {
  id: string;
  label: string;
  checked: boolean;
  required: boolean;
}

export interface DriverDocumentRow {
  id: string;
  driver_id: string;
  doc_type: DriverDocumentType;
  storage_path: string;
  verification_status: "pending" | "verified" | "rejected";
  uploaded_at: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
}

export interface SupportTicket {
  id: string;
  ticketCode: string;
  category: string;
  subject: string;
  description: string;
  status: "open";
  createdAt: string;
}

export interface DriverContextBookingSummary {
  completedCount: number;
  paidCount: number;
  unpaidCount: number;
  totalEarnedInr: number;
  todayEarnedInr: number;
  todayTripsCount: number;
  pendingSettlementInr: number;
}

export type BookingDetailTarget = Booking | null;
