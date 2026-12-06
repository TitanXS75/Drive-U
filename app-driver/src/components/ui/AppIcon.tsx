import React from "react";
import { Ionicons } from "@expo/vector-icons";

export type AppIconName = React.ComponentProps<typeof Ionicons>["name"];

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
}

export function AppIcon({ name, size = 20, color = "#10261F" }: AppIconProps) {
  return <Ionicons name={name} size={size} color={color} />;
}
