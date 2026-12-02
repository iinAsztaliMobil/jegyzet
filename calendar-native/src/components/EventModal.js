import { useState } from "react";
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useTheme } from "../theme";
import { isValidDate, isValidTime } from "../lib/dates";

export const EVENT_COLORS = ["#2f6fed", "#d6336c", "#2b9a66", "#d9822b", "#7c5cf0"];

export default function EventModal({ draft, onSave, onDelete, onClose }) {
  const { colors } = useTheme();
  const [form, setForm] = useState(draft);
  const isEditing = Boolean(draft.id);
  const set = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const valid =
    form.title.trim().length > 0 && isValidDate(form.date) && isValidTime(form.time);

  const inputStyle = [
    styles.input,
    { color: colors.text, backgroundColor: colors.bg, borderColor: colors.line },
  ];

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <Text style={[styles.heading, { color: colors.text }]}>
            {isEditing ? "Edit event" : "New event"}
          </Text>

          <Text style={[styles.label, { color: colors.muted }]}>Title</Text>
          <TextInput
            autoFocus
            style={inputStyle}
            value={form.title}
            onChangeText={(v) => set("title", v)}
            placeholder="Event title"
            placeholderTextColor={colors.muted}
            returnKeyType="done"
          />

          <View style={styles.row}>
            <View style={styles.flex}>
              <Text style={[styles.label, { color: colors.muted }]}>Date (YYYY-MM-DD)</Text>
              <TextInput
                style={[inputStyle, !isValidDate(form.date) && { borderColor: colors.danger }]}
                value={form.date}
                onChangeText={(v) => set("date", v)}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
            <View style={styles.flex}>
              <Text style={[styles.label, { color: colors.muted }]}>Time (HH:mm)</Text>
              <TextInput
                style={[inputStyle, !isValidTime(form.time) && { borderColor: colors.danger }]}
                value={form.time}
                onChangeText={(v) => set("time", v)}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />
            </View>
          </View>

          <View style={styles.swatches}>
            {EVENT_COLORS.map((c) => (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ selected: form.color === c }}
                onPress={() => set("color", c)}
                style={[
                  styles.swatch,
                  { backgroundColor: c },
                  form.color === c && { borderColor: colors.text },
                ]}
              />
            ))}
          </View>

          <View style={styles.actions}>
            {isEditing && (
              <Pressable onPress={() => onDelete(draft.id)}>
                <Text style={[styles.actionText, { color: colors.danger }]}>Delete event</Text>
              </Pressable>
            )}
            <View style={styles.flex} />
            <Pressable onPress={onClose} style={styles.btn}>
              <Text style={[styles.actionText, { color: colors.text }]}>Cancel</Text>
            </Pressable>
            <Pressable
              disabled={!valid}
              onPress={() => onSave({ ...form, title: form.title.trim() })}
              style={[styles.btn, { backgroundColor: colors.accent }, !valid && { opacity: 0.4 }]}
            >
              <Text style={[styles.actionText, { color: "#fff" }]}>Save event</Text>
            </Pressable>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  sheet: { borderRadius: 14, padding: 18, gap: 6 },
  heading: { fontSize: 18, fontWeight: "600", marginBottom: 6 },
  label: { fontSize: 12, marginTop: 6 },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 16,
    marginTop: 4,
  },
  row: { flexDirection: "row", gap: 8 },
  flex: { flex: 1 },
  swatches: { flexDirection: "row", gap: 10, marginTop: 14 },
  swatch: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: "transparent" },
  actions: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 16 },
  btn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  actionText: { fontSize: 15, fontWeight: "600" },
});
