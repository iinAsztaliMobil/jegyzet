import { useColorScheme } from "react-native";

const light = {
  bg: "#f7f6f2",
  surface: "#ffffff",
  text: "#1f2328",
  muted: "#6b7280",
  line: "#e5e3dc",
  accent: "#2f6fed",
  today: "#e8f0ff",
  danger: "#d33",
};

const dark = {
  bg: "#16181c",
  surface: "#1f2227",
  text: "#e8e9eb",
  muted: "#9aa0a8",
  line: "#31353b",
  accent: "#6c9bff",
  today: "#22314f",
  danger: "#ff6b6b",
};

export function useTheme() {
  const isDark = useColorScheme() === "dark";
  return { isDark, colors: isDark ? dark : light };
}
