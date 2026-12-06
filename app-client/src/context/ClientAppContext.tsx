import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";
import {
  BOOKING_STATUS_LABELS,
  isValidBookingTransition,
  type Booking,
  type BookingPhoto,
  type BookingStatus,
  type FareRule,
  type Profile
} from "@drivepro/shared";
import type { Session } from "@supabase/supabase-js";
import { readJsonStorage, writeJsonStorage } from "../lib/storage";
import { supabase } from "../lib/supabase";
import type {
  AssignedDriverInfo,
  BookingDraftPrefill,
  BookingStatusHistoryItem,
  BookingsSubTab,
  ClientAppSettings,
  ClientNotificationItem,
  ClientTab,
  EmergencyContact,
  FavouriteDriver,
  GarageSubTab,
  HomeSubTab,
  NotificationPreferences,
  ProfileSectionRoute,
  ProfileSubTab,
  SavedAddress,
  SavedCar,
  TravelMode,
  TripReview
} from "../types/clientApp";

const DEFAULT_SETTINGS: ClientAppSettings = {
  language: "en",
  defaultTransmission: "manual",
  preferredDriverLanguage: "any",
  notifications: {
    tripStatusAlerts: true,
    driverArrivalAlerts: true,
    scheduleReminders: true
  }
};

export interface ActiveBookingRoute {
  serviceType: "driver_for_my_car" | "showroom_delivery";
  travelMode?: TravelMode;
}

const TERMINAL_STATUSES: ReadonlySet<BookingStatus> = new Set([
  "trip_completed",
  "cancelled"
]);

interface ClientAppContextValue {
  session: Session | null;
  userId: string | null;
  browsingGuest: boolean;
  setBrowsingGuest: (value: boolean) => void;
  showAppShell: boolean;

  activeTab: ClientTab;
  setActiveTab: (tab: ClientTab) => void;
  homeSubTab: HomeSubTab;
  setHomeSubTab: (sub: HomeSubTab) => void;
  bookingsSubTab: BookingsSubTab;
  setBookingsSubTab: (sub: BookingsSubTab) => void;
  garageSubTab: GarageSubTab;
  setGarageSubTab: (sub: GarageSubTab) => void;
  profileSubTab: ProfileSubTab;
  setProfileSubTab: (sub: ProfileSubTab) => void;

  profile: Profile | null;
  fareRules: FareRule[];
  loadingRules: boolean;
  bookings: Booking[];
  activeBookings: Booking[];
  scheduledBookings: Booking[];
  historyBookings: Booking[];
  selectedBooking: Booking | null;
  setSelectedBooking: (booking: Booking | null) => void;

  detailPhotos: BookingPhoto[];
  detailHistory: BookingStatusHistoryItem[];
  detailDriver: AssignedDriverInfo | null;
  loadingDetails: boolean;
  loadBookingDetails: (booking: Booking) => Promise<void>;

  bookingDraftPrefill: BookingDraftPrefill | null;
  applyBookingPrefill: (draft: Omit<BookingDraftPrefill, "nonce">) => void;
  clearBookingPrefill: () => void;

  activeBookingRoute: ActiveBookingRoute | null;
  openBookingRoute: (
    serviceType: "driver_for_my_car" | "showroom_delivery",
    travelMode?: TravelMode
  ) => void;
  closeBookingRoute: () => void;

  activeProfileRoute: ProfileSectionRoute | null;
  openProfileRoute: (section: ProfileSectionRoute) => void;
  closeProfileRoute: () => void;

  savedCars: SavedCar[];
  addSavedCar: (car: Omit<SavedCar, "id">) => void;
  removeSavedCar: (id: string) => void;
  setPrimaryCar: (id: string) => void;

  savedAddresses: SavedAddress[];
  addSavedAddress: (addr: Omit<SavedAddress, "id">) => void;
  removeSavedAddress: (id: string) => void;

  emergencyContacts: EmergencyContact[];
  addEmergencyContact: (contact: Omit<EmergencyContact, "id">) => void;
  removeEmergencyContact: (id: string) => void;

  favouriteDrivers: FavouriteDriver[];
  toggleFavouriteDriver: (driver: FavouriteDriver) => void;

  tripReviews: Record<string, TripReview>;
  saveTripReview: (review: TripReview) => void;

  notifications: ClientNotificationItem[];
  unreadCount: number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  appSettings: ClientAppSettings;
  updateAppSettings: (patch: Partial<ClientAppSettings>) => void;
  updateNotificationPrefs: (patch: Partial<NotificationPreferences>) => void;

  updateCustomerProfile: (patch: {
    fullName: string;
    email: string;
  }) => Promise<string | null>;
  cancelBooking: (booking: Booking, reason: string) => Promise<string | null>;

  loadingSync: boolean;
  syncError: string | null;
  refreshLiveData: () => Promise<void>;
  signOut: () => Promise<void>;
}

const ClientAppContext = createContext<ClientAppContextValue | null>(null);

export function ClientAppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [browsingGuest, setBrowsingGuest] = useState(false);

  const [activeTab, setActiveTab] = useState<ClientTab>("home");
  const [homeSubTab, setHomeSubTab] = useState<HomeSubTab>("request");
  const [bookingsSubTab, setBookingsSubTab] = useState<BookingsSubTab>("active");
  const [garageSubTab, setGarageSubTab] = useState<GarageSubTab>("cars");
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>("account");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [fareRules, setFareRules] = useState<FareRule[]>([]);
  const [loadingRules, setLoadingRules] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);

  const [detailPhotos, setDetailPhotos] = useState<BookingPhoto[]>([]);
  const [detailHistory, setDetailHistory] = useState<BookingStatusHistoryItem[]>([]);
  const [detailDriver, setDetailDriver] = useState<AssignedDriverInfo | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const [bookingDraftPrefill, setBookingDraftPrefill] =
    useState<BookingDraftPrefill | null>(null);
  const [activeBookingRoute, setActiveBookingRoute] =
    useState<ActiveBookingRoute | null>(null);
  const [activeProfileRoute, setActiveProfileRoute] =
    useState<ProfileSectionRoute | null>(null);

  const [savedCars, setSavedCars] = useState<SavedCar[]>([]);
  const [savedAddresses, setSavedAddresses] = useState<SavedAddress[]>([]);
  const [emergencyContacts, setEmergencyContacts] = useState<EmergencyContact[]>([]);
  const [favouriteDrivers, setFavouriteDrivers] = useState<FavouriteDriver[]>([]);
  const [tripReviews, setTripReviews] = useState<Record<string, TripReview>>({});
  const [notifications, setNotifications] = useState<ClientNotificationItem[]>([]);
  const [appSettings, setAppSettings] =
    useState<ClientAppSettings>(DEFAULT_SETTINGS);

  const [loadingSync, setLoadingSync] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  const previousStatusesRef = useRef<Record<string, BookingStatus>>({});

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession ?? null);
        if (nextSession) setBrowsingGuest(false);
      }
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id ?? null;
  const showAppShell = Boolean(userId) || browsingGuest;
  const storageScope = userId ?? "guest";

  useEffect(() => {
    let active = true;
    async function hydrateLocalStore() {
      const [cars, addresses, contacts, storedSettings, favDrivers, reviews] =
        await Promise.all([
          readJsonStorage<SavedCar[]>(
            `drivepro.client.${storageScope}.cars`,
            []
          ),
          readJsonStorage<SavedAddress[]>(
            `drivepro.client.${storageScope}.addresses`,
            []
          ),
          readJsonStorage<EmergencyContact[]>(
            `drivepro.client.${storageScope}.emergency`,
            []
          ),
          readJsonStorage<ClientAppSettings>(
            `drivepro.client.${storageScope}.settings`,
            DEFAULT_SETTINGS
          ),
          readJsonStorage<FavouriteDriver[]>(
            `drivepro.client.${storageScope}.favDrivers`,
            []
          ),
          readJsonStorage<Record<string, TripReview>>(
            `drivepro.client.${storageScope}.reviews`,
            {}
          )
        ]);
      if (!active) return;
      setSavedCars(Array.isArray(cars) ? cars : []);
      setSavedAddresses(Array.isArray(addresses) ? addresses : []);
      setEmergencyContacts(Array.isArray(contacts) ? contacts : []);
      setFavouriteDrivers(Array.isArray(favDrivers) ? favDrivers : []);
      setTripReviews(reviews && typeof reviews === "object" ? reviews : {});
      setAppSettings({
        ...DEFAULT_SETTINGS,
        ...(storedSettings ?? {}),
        notifications: {
          ...DEFAULT_SETTINGS.notifications,
          ...(storedSettings?.notifications ?? {})
        }
      });
    }
    hydrateLocalStore();
    return () => {
      active = false;
    };
  }, [storageScope]);

  const refreshLiveData = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setFareRules([]);
      setBookings([]);
      setLoadingRules(false);
      return;
    }

    setLoadingSync(true);
    setLoadingRules(true);
    setSyncError(null);
    try {
      const [
        { data: pData, error: pErr },
        { data: rData, error: rErr },
        { data: bData, error: bErr }
      ] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("fare_rules").select("*").eq("is_active", true),
        supabase
          .from("bookings")
          .select("*")
          .eq("customer_id", userId)
          .order("created_at", { ascending: false })
      ]);

      if (pErr) setSyncError(pErr.message);
      else setProfile((pData as Profile | null) ?? null);

      if (!rErr && Array.isArray(rData)) {
        setFareRules(rData as FareRule[]);
      }

      if (bErr) {
        setSyncError(bErr.message);
      } else {
        const nextList = (bData as Booking[]) ?? [];
        const prevMap = previousStatusesRef.current;
        const hasPrev = Object.keys(prevMap).length > 0;

        if (hasPrev) {
          const freshAlerts: ClientNotificationItem[] = [];
          for (const b of nextList) {
            const oldStatus = prevMap[b.id];
            if (oldStatus && oldStatus !== b.status) {
              freshAlerts.push({
                id: `notif-${b.id}-${b.status}-${Date.now()}`,
                bookingId: b.id,
                category: b.status === "driver_assigned" ? "driver" : "booking",
                title: `${b.booking_code} · ${BOOKING_STATUS_LABELS[b.status]}`,
                body: `${b.pickup_address} → ${b.destination_address}`,
                timestamp: new Date().toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit"
                }),
                read: false
              });
            }
          }
          if (freshAlerts.length > 0) {
            setNotifications((prev) => [...freshAlerts, ...prev]);
          }
        }

        const updatedMap: Record<string, BookingStatus> = {};
        for (const b of nextList) {
          updatedMap[b.id] = b.status;
        }
        previousStatusesRef.current = updatedMap;
        setBookings(nextList);

        setSelectedBooking((current) => {
          if (!current) return null;
          return nextList.find((item) => item.id === current.id) ?? current;
        });
      }
    } catch (err) {
      setSyncError(
        err instanceof Error ? err.message : "Could not load your account data."
      );
    } finally {
      setLoadingSync(false);
      setLoadingRules(false);
    }
  }, [userId]);

  useEffect(() => {
    refreshLiveData();
  }, [refreshLiveData]);

  useEffect(() => {
    if (!userId) return;
    const channel = supabase
      .channel(`client-sync-${userId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
          filter: `customer_id=eq.${userId}`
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

  const loadBookingDetails = useCallback(async (booking: Booking) => {
    setSelectedBooking(booking);
    setLoadingDetails(true);
    setDetailPhotos([]);
    setDetailHistory([]);
    setDetailDriver(null);
    try {
      const photosPromise = supabase
        .from("booking_photos")
        .select("*")
        .eq("booking_id", booking.id)
        .order("created_at", { ascending: true });

      const historyPromise = supabase
        .from("booking_status_history")
        .select("*")
        .eq("booking_id", booking.id)
        .order("created_at", { ascending: true });

      const driverProfilePromise = booking.driver_id
        ? supabase
            .from("profiles")
            .select("id, full_name, phone, avatar_url")
            .eq("id", booking.driver_id)
            .maybeSingle()
        : Promise.resolve({ data: null });

      const driverMetaPromise = booking.driver_id
        ? supabase
            .from("drivers")
            .select("experience_years, transmission_skills, home_zone")
            .eq("id", booking.driver_id)
            .maybeSingle()
        : Promise.resolve({ data: null });

      const [photosRes, historyRes, dpRes, dmRes] = await Promise.all([
        photosPromise,
        historyPromise,
        driverProfilePromise,
        driverMetaPromise
      ]);

      if (Array.isArray(photosRes.data)) {
        setDetailPhotos(photosRes.data as BookingPhoto[]);
      }
      if (Array.isArray(historyRes.data)) {
        setDetailHistory(historyRes.data as BookingStatusHistoryItem[]);
      }
      if (dpRes.data) {
        const p = dpRes.data as {
          id: string;
          full_name: string;
          phone: string;
          avatar_url: string | null;
        };
        const d = (dmRes.data as {
          experience_years?: number;
          transmission_skills?: ("manual" | "automatic")[];
          home_zone?: string;
        } | null) ?? {};
        setDetailDriver({
          id: p.id,
          full_name: p.full_name || "Assigned Driver",
          phone: p.phone,
          avatar_url: p.avatar_url,
          experience_years: d.experience_years ?? 0,
          transmission_skills: d.transmission_skills ?? ["manual"],
          home_zone: d.home_zone ?? "Pune"
        });
      }
    } catch {
      // Keep graceful fallback state if auxiliary detail fetch fails
    } finally {
      setLoadingDetails(false);
    }
  }, []);

  const activeBookings = useMemo(
    () => bookings.filter((b) => !TERMINAL_STATUSES.has(b.status)),
    [bookings]
  );

  const scheduledBookings = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.booking_timing === "scheduled" && !TERMINAL_STATUSES.has(b.status)
      ),
    [bookings]
  );

  const historyBookings = useMemo(
    () => bookings.filter((b) => TERMINAL_STATUSES.has(b.status)),
    [bookings]
  );

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const applyBookingPrefill = useCallback(
    (draft: Omit<BookingDraftPrefill, "nonce">) => {
      setBookingDraftPrefill({ ...draft, nonce: Date.now() });
      setActiveBookingRoute({
        serviceType: draft.serviceType,
        travelMode: draft.travelMode
      });
      setActiveTab("home");
      setHomeSubTab("request");
    },
    []
  );

  const clearBookingPrefill = useCallback(() => {
    setBookingDraftPrefill(null);
  }, []);

  const openBookingRoute = useCallback(
    (
      serviceType: "driver_for_my_car" | "showroom_delivery",
      travelMode?: TravelMode
    ) => {
      setActiveTab("home");
      setHomeSubTab("request");
      setActiveBookingRoute({ serviceType, travelMode });
    },
    []
  );

  const closeBookingRoute = useCallback(() => {
    setActiveBookingRoute(null);
  }, []);

  const openProfileRoute = useCallback((section: ProfileSectionRoute) => {
    setActiveBookingRoute(null);
    setActiveTab("profile");
    setActiveProfileRoute(section);
  }, []);

  const closeProfileRoute = useCallback(() => {
    setActiveProfileRoute(null);
  }, []);

  const addSavedCar = useCallback(
    (car: Omit<SavedCar, "id">) => {
      setSavedCars((prev) => {
        const hasPrimary = prev.some((c) => c.isPrimary);
        const next: SavedCar[] = [
          {
            ...car,
            id: `car-${Date.now()}`,
            isPrimary: car.isPrimary ?? !hasPrimary
          },
          ...prev.map((c) =>
            car.isPrimary ? { ...c, isPrimary: false } : c
          )
        ];
        writeJsonStorage(`drivepro.client.${storageScope}.cars`, next);
        return next;
      });
    },
    [storageScope]
  );

  const removeSavedCar = useCallback(
    (id: string) => {
      setSavedCars((prev) => {
        const next = prev.filter((c) => c.id !== id);
        if (next.length > 0 && !next.some((c) => c.isPrimary)) {
          next[0] = { ...next[0], isPrimary: true };
        }
        writeJsonStorage(`drivepro.client.${storageScope}.cars`, next);
        return next;
      });
    },
    [storageScope]
  );

  const setPrimaryCar = useCallback(
    (id: string) => {
      setSavedCars((prev) => {
        const next = prev.map((c) => ({ ...c, isPrimary: c.id === id }));
        writeJsonStorage(`drivepro.client.${storageScope}.cars`, next);
        return next;
      });
    },
    [storageScope]
  );

  const addSavedAddress = useCallback(
    (addr: Omit<SavedAddress, "id">) => {
      setSavedAddresses((prev) => {
        const next: SavedAddress[] = [
          { ...addr, id: `addr-${Date.now()}` },
          ...prev
        ];
        writeJsonStorage(`drivepro.client.${storageScope}.addresses`, next);
        return next;
      });
    },
    [storageScope]
  );

  const removeSavedAddress = useCallback(
    (id: string) => {
      setSavedAddresses((prev) => {
        const next = prev.filter((a) => a.id !== id);
        writeJsonStorage(`drivepro.client.${storageScope}.addresses`, next);
        return next;
      });
    },
    [storageScope]
  );

  const addEmergencyContact = useCallback(
    (contact: Omit<EmergencyContact, "id">) => {
      setEmergencyContacts((prev) => {
        const next: EmergencyContact[] = [
          { ...contact, id: `sos-${Date.now()}` },
          ...prev
        ];
        writeJsonStorage(`drivepro.client.${storageScope}.emergency`, next);
        return next;
      });
    },
    [storageScope]
  );

  const removeEmergencyContact = useCallback(
    (id: string) => {
      setEmergencyContacts((prev) => {
        const next = prev.filter((c) => c.id !== id);
        writeJsonStorage(`drivepro.client.${storageScope}.emergency`, next);
        return next;
      });
    },
    [storageScope]
  );

  const toggleFavouriteDriver = useCallback(
    (driver: FavouriteDriver) => {
      setFavouriteDrivers((prev) => {
        const exists = prev.some((d) => d.id === driver.id);
        const next = exists
          ? prev.filter((d) => d.id !== driver.id)
          : [driver, ...prev];
        writeJsonStorage(`drivepro.client.${storageScope}.favDrivers`, next);
        return next;
      });
    },
    [storageScope]
  );

  const saveTripReview = useCallback(
    (review: TripReview) => {
      setTripReviews((prev) => {
        const next = { ...prev, [review.bookingId]: review };
        writeJsonStorage(`drivepro.client.${storageScope}.reviews`, next);
        return next;
      });
    },
    [storageScope]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateAppSettings = useCallback(
    (patch: Partial<ClientAppSettings>) => {
      setAppSettings((prev) => {
        const next: ClientAppSettings = { ...prev, ...patch };
        writeJsonStorage(`drivepro.client.${storageScope}.settings`, next);
        return next;
      });
    },
    [storageScope]
  );

  const updateNotificationPrefs = useCallback(
    (patch: Partial<NotificationPreferences>) => {
      setAppSettings((prev) => {
        const next: ClientAppSettings = {
          ...prev,
          notifications: { ...prev.notifications, ...patch }
        };
        writeJsonStorage(`drivepro.client.${storageScope}.settings`, next);
        return next;
      });
    },
    [storageScope]
  );

  const updateCustomerProfile = useCallback(
    async (patch: {
      fullName: string;
      email: string;
    }): Promise<string | null> => {
      if (!userId) return "Sign in to update your profile.";
      const trimmedName = patch.fullName.trim();
      const trimmedEmail = patch.email.trim();
      if (!trimmedName) return "Enter your full name.";

      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: trimmedName,
          email: trimmedEmail || null
        })
        .eq("id", userId);

      if (error) return error.message;
      await refreshLiveData();
      return null;
    },
    [userId, refreshLiveData]
  );

  const cancelBooking = useCallback(
    async (booking: Booking, reason: string): Promise<string | null> => {
      if (!userId) return "Sign in to cancel a booking.";
      if (
        !isValidBookingTransition({
          from: booking.status,
          to: "cancelled",
          role: "customer",
          serviceType: booking.service_type
        })
      ) {
        return "This booking can no longer be cancelled online. Call support for help.";
      }

      try {
        const { error } = await supabase.functions.invoke("booking-transition", {
          body: {
            bookingId: booking.id,
            nextStatus: "cancelled",
            note: reason
          }
        });
        if (error) return error.message;
        await refreshLiveData();
        await loadBookingDetails({ ...booking, status: "cancelled" });
        return null;
      } catch (err) {
        return err instanceof Error
          ? err.message
          : "Unable to cancel booking right now.";
      }
    },
    [userId, refreshLiveData, loadBookingDetails]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setSelectedBooking(null);
    setBrowsingGuest(false);
  }, []);

  const value: ClientAppContextValue = {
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
    garageSubTab,
    setGarageSubTab,
    profileSubTab,
    setProfileSubTab,
    profile,
    fareRules,
    loadingRules,
    bookings,
    activeBookings,
    scheduledBookings,
    historyBookings,
    selectedBooking,
    setSelectedBooking,
    detailPhotos,
    detailHistory,
    detailDriver,
    loadingDetails,
    loadBookingDetails,
    bookingDraftPrefill,
    applyBookingPrefill,
    clearBookingPrefill,
    activeBookingRoute,
    openBookingRoute,
    closeBookingRoute,
    activeProfileRoute,
    openProfileRoute,
    closeProfileRoute,
    savedCars,
    addSavedCar,
    removeSavedCar,
    setPrimaryCar,
    savedAddresses,
    addSavedAddress,
    removeSavedAddress,
    emergencyContacts,
    addEmergencyContact,
    removeEmergencyContact,
    favouriteDrivers,
    toggleFavouriteDriver,
    tripReviews,
    saveTripReview,
    notifications,
    unreadCount,
    markNotificationRead,
    markAllNotificationsRead,
    appSettings,
    updateAppSettings,
    updateNotificationPrefs,
    updateCustomerProfile,
    cancelBooking,
    loadingSync,
    syncError,
    refreshLiveData,
    signOut
  };

  return (
    <ClientAppContext.Provider value={value}>
      {children}
    </ClientAppContext.Provider>
  );
}

export function useClientApp() {
  const ctx = useContext(ClientAppContext);
  if (!ctx) {
    throw new Error("useClientApp must be used within ClientAppProvider");
  }
  return ctx;
}
