/**
 * Centralized brand configuration.
 * Rename the working brand here once the final commercial name is confirmed.
 */
export const BRAND_CONFIG = {
  appName: "DrivePro",
  tagline: "Verified Drivers for Your Car & Showroom Deliveries",
  defaultCity: "Pune",
  defaultState: "Maharashtra",
  currencyCode: "INR",
  currencySymbol: "₹",
  countryCallingCode: "+91",
  supportPhone: "+91-0000000000",
  supportEmail: "support@drivepro.in",
  bundleIds: {
    clientIos: "in.drivepro.client",
    clientAndroid: "in.drivepro.client",
    driverIos: "in.drivepro.driver",
    driverAndroid: "in.drivepro.driver"
  }
} as const;

export const DESIGN_TOKENS = {
  colors: {
    primary: "#0F172A",
    accent: "#16A34A",
    accentHover: "#15803D",
    secondary: "#2563EB",
    background: "#F8FAFC",
    card: "#FFFFFF",
    border: "#E2E8F0",
    textPrimary: "#0F172A",
    textSecondary: "#475569",
    warning: "#D97706",
    danger: "#DC2626",
    success: "#16A34A"
  }
} as const;
