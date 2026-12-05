import {
  BOOKING_STATUS_LABELS,
  BRAND_CONFIG,
  DESIGN_TOKENS,
  type BookingStatus
} from "@drivepro/shared";

const KPI_CARDS = [
  { label: "Pending Driver Approvals", value: "0", tone: DESIGN_TOKENS.colors.warning },
  { label: "Approved Online Drivers", value: "0", tone: DESIGN_TOKENS.colors.accent },
  { label: "Active Bookings", value: "0", tone: DESIGN_TOKENS.colors.secondary },
  { label: "Unpaid Collections", value: "₹0", tone: DESIGN_TOKENS.colors.danger }
];

const LIFECYCLE_ORDER: BookingStatus[] = [
  "request_submitted",
  "driver_assigned",
  "driver_accepted",
  "driver_on_the_way",
  "driver_arrived",
  "vehicle_collected",
  "trip_started",
  "trip_completed",
  "cancelled"
];

export default function App() {
  return (
    <div
      style={{
        minHeight: "100vh",
        background: DESIGN_TOKENS.colors.background,
        color: DESIGN_TOKENS.colors.textPrimary,
        fontFamily: "Inter, system-ui, -apple-system, sans-serif",
        padding: "32px"
      }}
    >
      <header style={{ marginBottom: "28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: "26px" }}>{BRAND_CONFIG.appName} Admin Console</h1>
          <p style={{ margin: "4px 0 0", color: DESIGN_TOKENS.colors.textSecondary }}>
            {BRAND_CONFIG.defaultCity} Operations · Dispatch, Driver KYC, Fares & Cash/UPI Ledger
          </p>
        </div>
        <span
          style={{
            background: DESIGN_TOKENS.colors.primary,
            color: "#FFFFFF",
            padding: "8px 14px",
            borderRadius: "8px",
            fontSize: "13px",
            fontWeight: 600
          }}
        >
          iOS + Android + Web MVP
        </span>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "16px",
          marginBottom: "28px"
        }}
      >
        {KPI_CARDS.map((card) => (
          <div
            key={card.label}
            style={{
              background: DESIGN_TOKENS.colors.card,
              border: `1px solid ${DESIGN_TOKENS.colors.border}`,
              borderRadius: "12px",
              padding: "18px"
            }}
          >
            <div style={{ fontSize: "13px", color: DESIGN_TOKENS.colors.textSecondary }}>
              {card.label}
            </div>
            <div style={{ fontSize: "28px", fontWeight: 700, marginTop: "6px", color: card.tone }}>
              {card.value}
            </div>
          </div>
        ))}
      </section>

      <section
        style={{
          background: DESIGN_TOKENS.colors.card,
          border: `1px solid ${DESIGN_TOKENS.colors.border}`,
          borderRadius: "12px",
          padding: "20px"
        }}
      >
        <h2 style={{ marginTop: 0, fontSize: "18px" }}>Canonical Booking Lifecycle</h2>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
          {LIFECYCLE_ORDER.map((status) => (
            <span
              key={status}
              style={{
                padding: "6px 12px",
                borderRadius: "999px",
                fontSize: "13px",
                background: "#F1F5F9",
                border: `1px solid ${DESIGN_TOKENS.colors.border}`
              }}
            >
              {BOOKING_STATUS_LABELS[status]}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
