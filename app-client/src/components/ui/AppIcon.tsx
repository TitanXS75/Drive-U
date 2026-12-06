import React from "react";
import { Ionicons } from "@expo/vector-icons";
import { theme } from "../../theme/tokens";

export type AppIconName = React.ComponentProps<typeof Ionicons>["name"];

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
}

export function AppIcon({
  name,
  size = 20,
  color = theme.colors.primary
}: AppIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
