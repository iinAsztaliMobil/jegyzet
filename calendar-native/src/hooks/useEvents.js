import { useCallback, useEffect, useMemo, useState } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "calendar-events-v1";
const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/**
 * Event shape: { id, title, date: "YYYY-MM-DD", time: "HH:mm", color }
 * Swap the AsyncStorage calls for API requests when you add a backend.
 */
export function useEvents() {
  const [events, setEvents] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setEvents(JSON.parse(raw));
      } catch {
        /* corrupted or unavailable: start empty */
      }
      setLoaded(true);
    })();
  }, []);

  // only persist after the initial load, so we never overwrite saved data with []
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(events)).catch(() => {});
  }, [events, loaded]);

  const saveEvent = useCallback((event) => {
    setEvents((prev) =>
      event.id
        ? prev.map((e) => (e.id === event.id ? event : e))
        : [...prev, { ...event, id: newId() }]
    );
  }, []);

  const deleteEvent = useCallback((id) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  }, []);

  /** { "2026-12-02": [event, ...] } sorted by time */
  const byDate = useMemo(() => {
    const map = {};
    for (const e of events) (map[e.date] ||= []).push(e);
    for (const list of Object.values(map)) {
      list.sort((a, b) => a.time.localeCompare(b.time));
    }
    return map;
  }, [events]);

  return { events, byDate, loaded, saveEvent, deleteEvent };
}
