import type { ExpoConfig } from "expo/config";

const config: ExpoConfig = {
  name: "DrivePro",
  slug: "drivepro-client",
  version: "0.1.0",
  orientation: "portrait",
  scheme: "drivepro",
  userInterfaceStyle: "light",
  newArchEnabled: true,
  ios: {
    supportsTablet: false,
    bundleIdentifier: "in.drivepro.client",
    infoPlist: {
      NSLocationWhenInUseUsageDescription:
        "DrivePro uses your location to set pickup and delivery addresses in Pune.",
      LSApplicationQueriesSchemes: ["tel"]
    }
  },
  android: {
    package: "in.drivepro.client",
    permissions: ["ACCESS_FINE_LOCATION", "ACCESS_COARSE_LOCATION", "POST_NOTIFICATIONS"]
  },
  plugins: ["expo-secure-store"]
};

export default config;
