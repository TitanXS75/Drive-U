import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";
import {
  isValidBookingTransition,
  type Booking,
  type BookingStatus,
  type DriverProfile,
  type Profile
} from "@drivepro/shared";
import type { Session } from "@supabase/supabase-js";
import {
  PERSONAL_CAR_CHECKLIST_TEMPLATE,
  SHOWROOM_CHECKLIST_TEMPLATE
} from "../data/driverCatalog";
import { supabase } from "../lib/supabase";
import type {
  ActiveSubTab,
  BookingsSubTab,
  ChecklistItemState,
  DriverContextBookingSummary,
  DriverDocumentRow,
  DriverTab,
  EarningsSubTab,
  HomeSubTab,
  NotificationItem,
  ProfileSubTab,
  SupportTicket
} from "../types/driverApp";

interface DriverAppContextValue {
  session: Session | null;
  userId: string | null;
  browsingGuest: boolean;
  setBrowsingGuest: (value: boolean) => void;
  showAppShell: boolean;

  activeTab: DriverTab;
  setActiveTab: (tab: DriverTab) => void;
  homeSubTab: HomeSubTab;
  setHomeSubTab: (sub: HomeSubTab) => void;
  bookingsSubTab: BookingsSubTab;
  setBookingsSubTab: (sub: BookingsSubTab) => void;
  activeSubTab: ActiveSubTab;
  setActiveSubTab: (sub: ActiveSubTab) => void;
  earningsSubTab: EarningsSubTab;
  setEarningsSubTab: (sub: EarningsSubTab) => void;
  profileSubTab: ProfileSubTab;
  setProfileSubTab: (sub: ProfileSubTab) => void;

  profile: Profile | null;
  driverProfile: DriverProfile | null;
  documents: DriverDocumentRow[];
  isOnline: boolean;
  toggleOnline: (next: boolean) => Promise<void>;
  saveDriverDetails: (patch: {
    fullName: string;
    licenceNumber: string;
    licenceExpiry: string;
    experienceYears: number;
    homeZone: string;
    transmissionSkills: ("manual" | "automatic")[];
  }) => Promise<string | null>;

  preferredZones: string[];
  togglePreferredZone: (zoneName: string) => void;

  notifications: NotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  availableTrips: Booking[];
  myAcceptedTrips: Booking[];
  scheduledTrips: Booking[];
  historyJobs: Booking[];
  selectedBooking: Booking | null;
  selectBooking: (booking: Booking, targetTab?: DriverTab) => void;
  acceptTrip: (booking: Booking, openActive?: boolean) => Promise<string | null>;
  declineTrip: (booking: Booking, reason: string) => Promise<string | null>;
  advanceBookingStatus: (
    booking: Booking,
    nextStatus: BookingStatus,
    note?: string
  ) => Promise<string | null>;

  earningsSummary: DriverContextBookingSummary;

  showroomChecklist: ChecklistItemState[];
  personalChecklist: ChecklistItemState[];
  toggleChecklistItem: (
    service: "showroom_delivery" | "driver_for_my_car",
    id: string
  ) => void;

  tickets: SupportTicket[];
  raiseSupportTicket: (category: string, subject: string, description: string) => void;

  loadingSync: boolean;
  syncError: string | null;
  refreshLiveData: () => Promise<void>;
  signOut: () => Promise<void>;
}

const DriverAppContext = createContext<DriverAppContextValue | null>(null);

export function DriverAppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [browsingGuest, setBrowsingGuest] = useState(false);

  const [activeTab, setActiveTab] = useState<DriverTab>("home");
  const [homeSubTab, setHomeSubTab] = useState<HomeSubTab>("dashboard");
  const [bookingsSubTab, setBookingsSubTab] = useState<BookingsSubTab>("available");
  const [activeSubTab, setActiveSubTab] = useState<ActiveSubTab>("live");
  const [earningsSubTab, setEarningsSubTab] = useState<EarningsSubTab>("overview");
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>("account");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [driverProfile, setDriverProfile] = useState<DriverProfile | null>(null);
  const [documents, setDocuments] = useState<DriverDocumentRow[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  const [preferredZones, setPreferredZones] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);

  const [showroomChecklist, setShowroomChecklist] = useState<ChecklistItemState[]>(
    SHOWROOM_CHECKLIST_TEMPLATE
  );
  const [personalChecklist, setPersonalChecklist] = useState<ChecklistItemState[]>(
    PERSONAL_CAR_CHECKLIST_TEMPLATE
  );
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [loadingSync, setLoadingSync] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
      if (nextSession) setBrowsingGuest(false);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;
  const showAppShell = Boolean(userId) || browsingGuest;

  const refreshLiveData = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setDriverProfile(null);
      setDocuments([]);
      setBookings([]);
      return;
    }

    setLoadingSync(true);
    setSyncError(null);
    try {
      const [
        { data: pData, error: pErr },
        { data: dData, error: dErr },
        { data: docData, error: docErr },
        { data: bData, error: bErr }
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("drivers").select("*").eq("id", userId).maybeSingle(),
        supabase
          .from("driver_documents")
          .select("*")
          .eq("driver_id", userId)
          .order("uploaded_at", { ascending: false }),
        supabase
          .from("bookings")
          .select("*")
          .eq("driver_id", userId)
          .order("created_at", { ascending: false })
      ]);

      if (pErr) setSyncError(pErr.message);
      else setProfile((pData as Profile | null) ?? null);

      if (dErr) setSyncError(dErr.message);
      else {
        const dp = (dData as DriverProfile | null) ?? null;
        setDriverProfile(dp);
        if (dp?.home_zone) {
          setPreferredZones((prev) =>
            prev.length === 0 ? [dp.home_zone] : prev
          );
        }
      }

      if (docErr) setSyncError(docErr.message);
      else setDocuments((docData as DriverDocumentRow[]) ?? []);

      if (bErr) setSyncError(bErr.message);
      else setBookings((bData as Booking[]) ?? []);
    } catch (err) {
      setSyncError(err instanceof Error ? err.message : "Could not load driver data.");
    } finally {
      setLoadingSync(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshLiveData();
  }, [refreshLiveData]);

  // Live Realtime updates on bookings and driver profile when signed in
  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`driver-sync-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
          filter: `driver_id=eq.${userId}`
        },
        () => {
          refreshLiveData();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "drivers",
          filter: `id=eq.${userId}`
        },
        () => {
          refreshLiveData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId, refreshLiveData]);

  const isOnline = Boolean(driverProfile?.is_online);

  const availableTrips = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "driver_assigned" || b.status === "request_submitted"
      ),
    [bookings]
  );

  const myAcceptedTrips = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.status === "driver_accepted" ||
          b.status === "driver_on_the_way" ||
          b.status === "driver_arrived" ||
          b.status === "vehicle_collected" ||
          b.status === "trip_started"
      ),
    [bookings]
  );

  const scheduledTrips = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.booking_timing === "scheduled" &&
          b.status !== "trip_completed" &&
          b.status !== "cancelled"
      ),
    [bookings]
  );

  const historyJobs = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === "trip_completed" || b.status === "cancelled"
      ),
    [bookings]
  );

  const selectedBooking = useMemo(() => {
    return (
      bookings.find((b) => b.id === selectedBookingId) ??
      myAcceptedTrips[0] ??
      availableTrips[0] ??
      null
    );
  }, [bookings, selectedBookingId, myAcceptedTrips, availableTrips]);

  const earningsSummary = useMemo<DriverContextBookingSummary>(() => {
    const completed = bookings.filter((b) => b.status === "trip_completed");
    const todayIso = new Date().toISOString().slice(0, 10);

    let totalEarnedInr = 0;
    let todayEarnedInr = 0;
    let todayTripsCount = 0;
    let paidCount = 0;
    let unpaidCount = 0;
    let pendingSettlementInr = 0;

    for (const trip of completed) {
      const fare = Number(trip.final_fare_inr ?? trip.estimated_fare_inr ?? 0);
      totalEarnedInr += fare;
      if (trip.completed_at?.slice(0, 10) === todayIso) {
        todayEarnedInr += fare;
        todayTripsCount += 1;
      }
      if (trip.payment_status === "paid") {
        paidCount += 1;
      } else {
        unpaidCount += 1;
        pendingSettlementInr += fare;
      }
    }

    return {
      completedCount: completed.length,
      paidCount,
      unpaidCount,
      totalEarnedInr,
      todayEarnedInr,
      todayTripsCount,
      pendingSettlementInr
    };
  }, [bookings]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const selectBooking = useCallback((booking: Booking, targetTab?: DriverTab) => {
    setSelectedBookingId(booking.id);
    if (targetTab) {
      setActiveTab(targetTab);
    }
  }, []);

  const toggleOnline = useCallback(
    async (next: boolean) => {
      if (!userId) {
        setSyncError("Sign in to update your online availability.");
        return;
      }
      if (driverProfile?.approval_status !== "approved") {
        setSyncError("Operations approval is required before going online.");
        return;
      }
      setSyncError(null);
      setDriverProfile((prev) => (prev ? { ...prev, is_online: next } : prev));
      const { error } = await supabase
        .from("drivers")
        .update({ is_online: next })
        .eq("id", userId);
      if (error) {
        setSyncError(error.message);
        await refreshLiveData();
      }
    },
    [userId, driverProfile, refreshLiveData]
  );

  const saveDriverDetails = useCallback(
    async (patch: {
      fullName: string;
      licenceNumber: string;
      licenceExpiry: string;
      experienceYears: number;
      homeZone: string;
      transmissionSkills: ("manual" | "automatic")[];
    }): Promise<string | null> => {
      if (!userId) return "Sign in to save driver details.";

      const [{ error: pErr }, { error: dErr }] = await Promise.all([
        supabase
          .from("profiles")
          .update({ full_name: patch.fullName.trim() })
          .eq("id", userId),
        supabase
          .from("drivers")
          .update({
            licence_number: patch.licenceNumber.trim(),
            licence_expiry: patch.licenceExpiry.trim() || null,
            experience_years: patch.experienceYears,
            home_zone: patch.homeZone.trim(),
            transmission_skills: patch.transmissionSkills
          })
          .eq("id", userId)
      ]);

      if (pErr) return pErr.message;
      if (dErr) return dErr.message;
      await refreshLiveData();
      return null;
    },
    [userId, refreshLiveData]
  );

  const togglePreferredZone = useCallback((zoneName: string) => {
    setPreferredZones((prev) =>
      prev.includes(zoneName)
        ? prev.filter((z) => z !== zoneName)
        : [...prev, zoneName]
    );
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const advanceBookingStatus = useCallback(
    async (
      booking: Booking,
      nextStatus: BookingStatus,
      note?: string
    ): Promise<string | null> => {
      if (!userId) return "Sign in to update trip status.";
      if (
        !isValidBookingTransition({
          from: booking.status,
          to: nextStatus,
          role: "driver",
          serviceType: booking.service_type
        })
      ) {
        return "This status transition is not allowed.";
      }

      try {
        const { data, error } = await supabase.functions.invoke(
          "booking-transition",
          {
            body: { bookingId: booking.id, nextStatus, note }
          }
        );
        if (error) return error.message;
        const updated = (data?.booking as Booking | undefined) ?? {
          ...booking,
          status: nextStatus
        };
        setBookings((prev) =>
          prev.map((item) => (item.id === booking.id ? updated : item))
        );
        return null;
      } catch (err) {
        return err instanceof Error ? err.message : "Could not update trip status.";
      }
    },
    [userId]
  );

  const acceptTrip = useCallback(
    async (booking: Booking, openActive = true): Promise<string | null> => {
      const err = await advanceBookingStatus(booking, "driver_accepted");
      if (err) return err;
      setSelectedBookingId(booking.id);
      if (openActive) {
        setActiveTab("active");
        setActiveSubTab("live");
      }
      return null;
    },
    [advanceBookingStatus]
  );

  const declineTrip = useCallback(
    async (booking: Booking, reason: string): Promise<string | null> => {
      return advanceBookingStatus(booking, "request_submitted", reason);
    },
    [advanceBookingStatus]
  );

  const toggleChecklistItem = useCallback(
    (service: "showroom_delivery" | "driver_for_my_car", id: string) => {
      if (service === "showroom_delivery") {
        setShowroomChecklist((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          )
        );
      } else {
        setPersonalChecklist((prev) =>
          prev.map((item) =>
            item.id === id ? { ...item, checked: !item.checked } : item
          )
        );
      }
    },
    []
  );

  const raiseSupportTicket = useCallback(
    (category: string, subject: string, description: string) => {
      setTickets((prev) => [
        {
          id: `tkt-${Date.now()}`,
          ticketCode: `TKT-${prev.length + 1}`,
          category,
          subject,
          description,
          status: "open",
          createdAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
          })
        },
        ...prev
      ]);
    },
    []
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setBrowsingGuest(false);
  }, []);

  const value: DriverAppContextValue = {
    session,
    userId,
    browsingGuest,
    setBrowsingGuest,
    showAppShell,
    activeTab,
    setActiveTab,
    homeSubTab,
    setHomeSubTab,
    bookingsSubTab,
    setBookingsSubTab,
    activeSubTab,
    setActiveSubTab,
    earningsSubTab,
    setEarningsSubTab,
    profileSubTab,
    setProfileSubTab,
    profile,
    driverProfile,
    documents,
    isOnline,
    toggleOnline,
    saveDriverDetails,
    preferredZones,
    togglePreferredZone,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    availableTrips,
    myAcceptedTrips,
    scheduledTrips,
    historyJobs,
    selectedBooking,
    selectBooking,
    acceptTrip,
    declineTrip,
    advanceBookingStatus,
    earningsSummary,
    showroomChecklist,
    personalChecklist,
    toggleChecklistItem,
    tickets,
    raiseSupportTicket,
    loadingSync,
    syncError,
    refreshLiveData,
    signOut
  };

  return (
    <DriverAppContext.Provider value={value}>{children}</DriverAppContext.Provider>
  );
}

export function useDriverApp() {
  const ctx = useContext(DriverAppContext);
  if (!ctx) {
    throw new Error("useDriverApp must be used within DriverAppProvider");
  }
  return ctx;
}
