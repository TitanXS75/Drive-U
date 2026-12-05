import { useState } from "react";
import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  DESIGN_TOKENS,
  type BookingStatus,
  type DriverApprovalStatus,
  type ServiceType
} from "@drivepro/shared";

type AdminTab = "dashboard" | "bookings" | "drivers" | "fares" | "collections";

interface SampleBooking {
  code: string;
  service: ServiceType;
  customer: string;
  route: string;
  timing: string;
  driver: string | null;
  status: BookingStatus;
  fareInr: number;
  paymentStatus: "paid" | "unpaid";
  paymentMethod?: "cash" | "upi";
  vehicle?: string;
}

interface SampleDriver {
  id: string;
  name: string;
  phone: string;
  zone: string;
  licence: string;
  status: DriverApprovalStatus;
  online: boolean;
  trips: number;
}

const INITIAL_BOOKINGS: SampleBooking[] = [
  {
    code: "DP-2026-000101",
    service: "driver_for_my_car",
    customer: "Rohan Kulkarni",
    route: "Wakad → Pune Airport (One-way)",
    timing: "Immediate",
    driver: "Suresh Patil",
    status: "driver_on_the_way",
    fareInr: 590,
    paymentStatus: "unpaid"
  },
  {
    code: "DP-2026-000102",
    service: "showroom_delivery",
    customer: "Neha Deshmukh",
    route: "Tata Motors Baner → Kothrud",
    timing: "Scheduled · Today 4:30 PM",
    driver: null,
    status: "request_submitted",
    fareInr: 820,
    paymentStatus: "unpaid",
    vehicle: "Tata Nexon EV (Automatic)"
  },
  {
    code: "DP-2026-000103",
    service: "showroom_delivery",
    customer: "Amit Joshi",
    route: "Hyundai Viman Nagar → Kharadi",
    timing: "Completed · Yesterday",
    driver: "Mahesh Shinde",
    status: "trip_completed",
    fareInr: 740,
    paymentStatus: "paid",
    paymentMethod: "upi",
    vehicle: "Hyundai Creta SX (Manual)"
  }
];

const INITIAL_DRIVERS: SampleDriver[] = [
  {
    id: "drv-1",
    name: "Suresh Patil",
    phone: "+91 98220 11223",
    zone: "Wakad / Hinjewadi",
    licence: "MH12 20190045812",
    status: "approved",
    online: true,
    trips: 42
  },
  {
    id: "drv-2",
    name: "Mahesh Shinde",
    phone: "+91 97650 33445",
    zone: "Viman Nagar / Kharadi",
    licence: "MH14 20200088123",
    status: "approved",
    online: true,
    trips: 28
  },
  {
    id: "drv-3",
    name: "Vikram Jadhav",
    phone: "+91 99210 77889",
    zone: "Kothrud / Baner",
    licence: "MH12 20220019440",
    status: "pending",
    online: false,
    trips: 0
  }
];

const NAV_ITEMS: Array<{ id: AdminTab; label: string }> = [
  { id: "dashboard", label: "Dashboard" },
  { id: "bookings", label: "Bookings & Dispatch" },
  { id: "drivers", label: "Drivers & KYC" },
  { id: "fares", label: "Pune Fare Rules" },
  { id: "collections", label: "Collections Ledger" }
];

const isSupabaseConfigured = Boolean(
  import.meta.env.VITE_SUPABASE_URL &&
    !String(import.meta.env.VITE_SUPABASE_URL).includes("placeholder")
);

export default function App() {
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [bookings, setBookings] = useState<SampleBooking[]>(INITIAL_BOOKINGS);
  const [drivers, setDrivers] = useState<SampleDriver[]>(INITIAL_DRIVERS);

  const pendingDrivers = drivers.filter((d) => d.status === "pending").length;
  const onlineDrivers = drivers.filter((d) => d.status === "approved" && d.online).length;
  const activeBookings = bookings.filter(
    (b) => b.status !== "trip_completed" && b.status !== "cancelled"
  ).length;
  const unpaidTotal = bookings
    .filter((b) => b.paymentStatus === "unpaid")
    .reduce((sum, b) => sum + b.fareInr, 0);

  const approveDriver = (id: string) => {
    setDrivers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status: "approved" } : d))
    );
  };

  const assignFirstOnlineDriver = (code: string) => {
    const candidate = drivers.find((d) => d.status === "approved" && d.online);
    if (!candidate) return;
    setBookings((prev) =>
      prev.map((b) =>
        b.code === code ? { ...b, driver: candidate.name, status: "driver_assigned" } : b
      )
    );
  };

  const markPaid = (code: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.code === code ? { ...b, paymentStatus: "paid", paymentMethod: "upi" } : b
      )
    );
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: DESIGN_TOKENS.colors.background }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 250,
          background: DESIGN_TOKENS.colors.primary,
          color: "#FFFFFF",
          padding: "24px 16px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          flexShrink: 0
        }}
      >
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em" }}>
            {BRAND_CONFIG.appName}
          </div>
          <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4 }}>
            {BRAND_CONFIG.defaultCity} Operations Console
          </div>

          <nav style={{ marginTop: 28, display: "flex", flexDirection: "column", gap: 6 }}>
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  style={{
                    textAlign: "left",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    fontSize: 14,
                    fontWeight: active ? 600 : 500,
                    background: active ? "rgba(255,255,255,0.14)" : "transparent",
                    color: active ? "#FFFFFF" : "#CBD5E1"
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div
          style={{
            padding: 12,
            borderRadius: 8,
            background: "rgba(255,255,255,0.08)",
            fontSize: 12,
            color: "#CBD5E1"
          }}
        >
          <div style={{ fontWeight: 600, color: "#FFFFFF", marginBottom: 4 }}>
            {isSupabaseConfigured ? "Supabase Connected" : "Preview Mode"}
          </div>
          {isSupabaseConfigured
            ? "Reading live Pune operations data."
            : "Showing sample Pune data. Add VITE_SUPABASE_* in .env for live sync."}
        </div>
      </aside>

      {/* Main Content */}
      <main style={{ flex: 1, padding: "28px 32px", overflowX: "auto" }}>
        <header
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 24
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 24, fontWeight: 700 }}>
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary }}>
              Driver for My Car & New Vehicle Showroom Delivery · iOS + Android + Web
            </p>
          </div>
          <span
            style={{
              background: "#DCFCE7",
              color: "#166534",
              padding: "6px 12px",
              borderRadius: 999,
              fontSize: 12,
              fontWeight: 600
            }}
          >
            Pune MVP Active
          </span>
        </header>

        {/* KPI Cards */}
        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: 16,
            marginBottom: 24
          }}
        >
          <KpiCard
            label="Pending Driver Approvals"
            value={String(pendingDrivers)}
            tone={DESIGN_TOKENS.colors.warning}
          />
          <KpiCard
            label="Approved Online Drivers"
            value={String(onlineDrivers)}
            tone={DESIGN_TOKENS.colors.accent}
          />
          <KpiCard
            label="Active Bookings"
            value={String(activeBookings)}
            tone={DESIGN_TOKENS.colors.secondary}
          />
          <KpiCard
            label="Unpaid Collections"
            value={`₹${unpaidTotal}`}
            tone={DESIGN_TOKENS.colors.danger}
          />
        </section>

        {(activeTab === "dashboard" || activeTab === "bookings") && (
          <section style={cardStyle}>
            <h2 style={{ margin: "0 0 14px", fontSize: 17 }}>Recent & Active Bookings</h2>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}`, color: DESIGN_TOKENS.colors.textSecondary }}>
                  <th style={thStyle}>Code</th>
                  <th style={thStyle}>Service</th>
                  <th style={thStyle}>Customer</th>
                  <th style={thStyle}>Route / Vehicle</th>
                  <th style={thStyle}>Driver</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Fare</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.code} style={{ borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}` }}>
                    <td style={{ ...tdStyle, fontFamily: "monospace", fontWeight: 600 }}>{b.code}</td>
                    <td style={tdStyle}>
                      <span
                        style={{
                          padding: "3px 8px",
                          borderRadius: 6,
                          fontSize: 11,
                          fontWeight: 600,
                          background: b.service === "showroom_delivery" ? "#DBEAFE" : "#DCFCE7",
                          color: b.service === "showroom_delivery" ? "#1E40AF" : "#166534"
                        }}
                      >
                        {b.service === "showroom_delivery" ? "Showroom Delivery" : "Driver for My Car"}
                      </span>
                    </td>
                    <td style={tdStyle}>{b.customer}</td>
                    <td style={tdStyle}>
                      <div>{b.route}</div>
                      <div style={{ fontSize: 11, color: DESIGN_TOKENS.colors.textSecondary }}>
                        {b.vehicle ? `${b.vehicle} · ` : ""}
                        {b.timing}
                      </div>
                    </td>
                    <td style={tdStyle}>{b.driver ?? "Unassigned"}</td>
                    <td style={tdStyle}>{BOOKING_STATUS_LABELS[b.status]}</td>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>₹{b.fareInr}</td>
                    <td style={tdStyle}>
                      {!b.driver && b.status === "request_submitted" ? (
                        <button
                          onClick={() => assignFirstOnlineDriver(b.code)}
                          style={primaryBtnStyle}
                        >
                          Assign Driver
                        </button>
                      ) : b.paymentStatus === "unpaid" ? (
                        <button onClick={() => markPaid(b.code)} style={secondaryBtnStyle}>
                          Mark Paid
                        </button>
                      ) : (
                        <span style={{ color: DESIGN_TOKENS.colors.success, fontWeight: 600 }}>
                          Paid ({b.paymentMethod?.toUpperCase()})
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {(activeTab === "dashboard" || activeTab === "drivers") && (
          <section style={{ ...cardStyle, marginTop: 20 }}>
            <h2 style={{ margin: "0 0 14px", fontSize: 17 }}>Drivers & KYC Queue</h2>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}`, color: DESIGN_TOKENS.colors.textSecondary }}>
                  <th style={thStyle}>Driver</th>
                  <th style={thStyle}>Phone</th>
                  <th style={thStyle}>Pune Zone</th>
                  <th style={thStyle}>Licence</th>
                  <th style={thStyle}>Approval</th>
                  <th style={thStyle}>Availability</th>
                  <th style={thStyle}>Action</th>
                </tr>
              </thead>
              <tbody>
                {drivers.map((d) => (
                  <tr key={d.id} style={{ borderBottom: `1px solid ${DESIGN_TOKENS.colors.border}` }}>
                    <td style={{ ...tdStyle, fontWeight: 600 }}>{d.name}</td>
                    <td style={tdStyle}>{d.phone}</td>
                    <td style={tdStyle}>{d.zone}</td>
                    <td style={{ ...tdStyle, fontFamily: "monospace" }}>{d.licence}</td>
                    <td style={tdStyle}>{d.status.toUpperCase()}</td>
                    <td style={tdStyle}>{d.online ? "Online" : "Offline"}</td>
                    <td style={tdStyle}>
                      {d.status === "pending" ? (
                        <button onClick={() => approveDriver(d.id)} style={primaryBtnStyle}>
                          Approve KYC
                        </button>
                      ) : (
                        <span style={{ color: DESIGN_TOKENS.colors.textSecondary }}>
                          {d.trips} trips
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {activeTab === "fares" && (
          <section style={cardStyle}>
            <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Pune Base Fare Rules</h2>
            <p style={{ margin: "0 0 16px", fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary }}>
              Configured in <code>fare_rules</code> table and shared with Customer App fare estimates.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ padding: 16, borderRadius: 10, border: `1px solid ${DESIGN_TOKENS.colors.border}` }}>
                <strong>Driver for My Car</strong>
                <p style={{ fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary }}>
                  Base ₹350 (10 km) · ₹20/km extra · Round-trip 1.8x · Night ₹150
                </p>
              </div>
              <div style={{ padding: 16, borderRadius: 10, border: `1px solid ${DESIGN_TOKENS.colors.border}` }}>
                <strong>New Vehicle Showroom Delivery</strong>
                <p style={{ fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary }}>
                  Base ₹500 (10 km) · ₹25/km extra · Handling ₹250 · Min ₹650
                </p>
              </div>
            </div>
          </section>
        )}

        {activeTab === "collections" && (
          <section style={cardStyle}>
            <h2 style={{ margin: "0 0 10px", fontSize: 17 }}>Offline Cash & UPI Ledger</h2>
            <p style={{ margin: 0, fontSize: 13, color: DESIGN_TOKENS.colors.textSecondary }}>
              MVP payments are collected outside the app via Cash or UPI and reconciled here.
              Use the Bookings table action button to mark unpaid bookings as Paid.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

function KpiCard({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div style={cardStyle}>
      <div style={{ fontSize: 12, color: DESIGN_TOKENS.colors.textSecondary, fontWeight: 500 }}>
        {label}
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, marginTop: 6, color: tone }}>{value}</div>
    </div>
  );
}

const cardStyle: React.CSSProperties = {
  background: DESIGN_TOKENS.colors.card,
  border: `1px solid ${DESIGN_TOKENS.colors.border}`,
  borderRadius: 12,
  padding: 18
};

const thStyle: React.CSSProperties = { padding: "10px 8px", fontWeight: 600 };
const tdStyle: React.CSSProperties = { padding: "12px 8px", verticalAlign: "middle" };

const primaryBtnStyle: React.CSSProperties = {
  background: DESIGN_TOKENS.colors.accent,
  color: "#FFFFFF",
  border: "none",
  borderRadius: 6,
  padding: "6px 10px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer"
};

const secondaryBtnStyle: React.CSSProperties = {
  background: DESIGN_TOKENS.colors.primary,
  color: "#FFFFFF",
  border: "none",
  borderRadius: 6,
  padding: "6px 10px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer"
};
