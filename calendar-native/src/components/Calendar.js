import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { WEEKDAYS, buildMonthGrid, dayLabel, monthLabel, toKey } from "../lib/dates";
import { useEvents } from "../hooks/useEvents";
import { useTheme } from "../theme";
import EventModal, { EVENT_COLORS } from "./EventModal";

const MAX_DOTS = 3;

export default function Calendar() {
  const { colors } = useTheme();
  const now = new Date();
  const todayKey = toKey(now);

  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [selected, setSelected] = useState(todayKey);
  const [draft, setDraft] = useState(null);
  const { byDate, saveEvent, deleteEvent } = useEvents();

  const days = useMemo(() => buildMonthGrid(cursor.year, cursor.month), [cursor]);

  const shiftMonth = (delta) =>
    setCursor(({ year, month }) => {
      const d = new Date(year, month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const goToday = () => {
    setCursor({ year: now.getFullYear(), month: now.getMonth() });
    setSelected(todayKey);
  };

  const newEvent = (date) =>
    setDraft({ title: "", date, time: "09:00", color: EVENT_COLORS[0] });

  const handleSave = (event) => {
    saveEvent(event);
    setSelected(event.date);
    setDraft(null);
  };
  const handleDelete = (id) => {
    deleteEvent(id);
    setDraft(null);
  };

  const dayEvents = byDate[selected] ?? [];

  return (
    <View style={styles.root}>
      {/* toolbar */}
      <View style={styles.toolbar}>
        <Text style={[styles.title, { color: colors.text }]}>
          {monthLabel(cursor.year, cursor.month)}
        </Text>
        <NavButton label="‹" onPress={() => shiftMonth(-1)} a11y="Previous month" />
        <NavButton label="Today" onPress={goToday} />
        <NavButton label="›" onPress={() => shiftMonth(1)} a11y="Next month" />
      </View>

      {/* weekday header */}
      <View style={styles.week}>
        {WEEKDAYS.map((d) => (
          <Text key={d} style={[styles.weekday, { color: colors.muted }]}>
            {d}
          </Text>
        ))}
      </View>

      {/* month grid */}
      <View style={[styles.grid, { borderColor: colors.line, backgroundColor: colors.surface }]}>
        {days.map((d) => {
          const key = toKey(d);
          const list = byDate[key] ?? [];
          const outside = d.getMonth() !== cursor.month;
          const isToday = key === todayKey;
          const isSelected = key === selected;

          return (
            <Pressable
              key={key}
              onPress={() => setSelected(key)}
              accessibilityLabel={`${d.toDateString()}, ${list.length} events`}
              style={[
                styles.cell,
                { borderColor: colors.line },
                isToday && { backgroundColor: colors.today },
                isSelected && { borderColor: colors.accent, borderWidth: 2 },
              ]}
            >
              <View style={[styles.num, isToday && { backgroundColor: colors.accent }]}>
                <Text
                  style={[
                    styles.numText,
                    { color: outside ? colors.muted : colors.text },
                    isToday && { color: "#fff" },
                  ]}
                >
                  {d.getDate()}
                </Text>
              </View>
              <View style={styles.dots}>
                {list.slice(0, MAX_DOTS).map((e) => (
                  <View key={e.id} style={[styles.dot, { backgroundColor: e.color }]} />
                ))}
                {list.length > MAX_DOTS && (
                  <Text style={[styles.more, { color: colors.muted }]}>+</Text>
                )}
              </View>
            </Pressable>
          );
        })}
      </View>

      {/* agenda for the selected day */}
      <View style={styles.agendaHeader}>
        <Text style={[styles.agendaTitle, { color: colors.text }]}>{dayLabel(selected)}</Text>
        <Pressable
          onPress={() => newEvent(selected)}
          style={[styles.addBtn, { backgroundColor: colors.accent }]}
        >
          <Text style={styles.addText}>Add event</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.agenda}>
        {dayEvents.length === 0 ? (
          <Text style={[styles.empty, { color: colors.muted }]}>
            No events on this day. Tap "Add event" to create one.
          </Text>
        ) : (
          dayEvents.map((e) => (
            <Pressable
              key={e.id}
              onPress={() => setDraft(e)}
              style={[styles.event, { backgroundColor: colors.surface, borderColor: colors.line }]}
            >
              <View style={[styles.bar, { backgroundColor: e.color }]} />
              <Text style={[styles.eventTime, { color: colors.muted }]}>{e.time}</Text>
              <Text style={[styles.eventTitle, { color: colors.text }]} numberOfLines={1}>
                {e.title}
              </Text>
            </Pressable>
          ))
        )}
      </ScrollView>

      {draft && (
        <EventModal
          draft={draft}
          onSave={handleSave}
          onDelete={handleDelete}
          onClose={() => setDraft(null)}
        />
      )}
    </View>
  );
}

function NavButton({ label, onPress, a11y }) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={a11y ?? label}
      style={[styles.nav, { backgroundColor: colors.surface, borderColor: colors.line }]}
    >
      <Text style={{ color: colors.text, fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: 12 },
  toolbar: { flexDirection: "row", alignItems: "center", gap: 6, marginBottom: 10 },
  title: { flex: 1, fontSize: 20, fontWeight: "600" },
  nav: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8, borderWidth: 1 },

  week: { flexDirection: "row" },
  weekday: { width: `${100 / 7}%`, textAlign: "center", fontSize: 12, fontWeight: "600", paddingBottom: 6 },

  grid: { flexDirection: "row", flexWrap: "wrap", borderWidth: 1, borderRadius: 12, overflow: "hidden" },
  cell: {
    width: `${100 / 7}%`,
    height: 56,
    alignItems: "center",
    paddingTop: 4,
    borderWidth: StyleSheet.hairlineWidth,
  },
  num: { minWidth: 24, height: 24, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  numText: { fontSize: 13, fontWeight: "600" },
  dots: { flexDirection: "row", gap: 3, marginTop: 4, alignItems: "center" },
  dot: { width: 6, height: 6, borderRadius: 3 },
  more: { fontSize: 10, fontWeight: "700" },

  agendaHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 16,
    marginBottom: 8,
  },
  agendaTitle: { fontSize: 16, fontWeight: "600", flex: 1 },
  addBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  addText: { color: "#fff", fontWeight: "600" },
  agenda: { gap: 8, paddingBottom: 24 },
  empty: { fontSize: 14, paddingVertical: 8 },
  event: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  bar: { width: 4, alignSelf: "stretch", borderRadius: 2 },
  eventTime: { fontSize: 14, fontVariant: ["tabular-nums"] },
  eventTitle: { flex: 1, fontSize: 16 },
});
