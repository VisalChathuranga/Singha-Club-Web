"use client";
import { useEffect, useState } from "react";
import type { Database } from "./types";

type Track = Database["public"]["Tables"]["tracks"]["Row"];

export type TimeSlotStatus = "available" | "limited" | "booked";

export type AvailableSlot = {
  id: string;
  start: string;
  end: string;
  startMin: number;
  endMin: number;
  price: number;
  status: TimeSlotStatus;
  capacityLeft: number;
};

function formatDateParam(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function useTracks() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/tracks")
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setTracks(Array.isArray(data) ? data : []))
      .catch(() => setTracks([]))
      .finally(() => setLoading(false));
  }, []);

  return { tracks, loading };
}

export function useAvailableSlots(trackId: string | null, date: Date) {
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!trackId) {
      setSlots([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const dateParam = formatDateParam(date);

    fetch(`/api/slots?trackId=${encodeURIComponent(trackId)}&date=${dateParam}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => setSlots(Array.isArray(data) ? data : []))
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [trackId, date.toDateString()]);

  return { slots, loading };
}
