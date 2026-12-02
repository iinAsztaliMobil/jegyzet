import { SafeAreaView, StatusBar, StyleSheet } from "react-native";
import Calendar from "./src/components/Calendar";
import { useTheme } from "./src/theme";

export default function App() {
  const { colors, isDark } = useTheme();
  return (
    <SafeAreaView style={[styles.root, { backgroundColor: colors.bg }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} />
      <Calendar />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
