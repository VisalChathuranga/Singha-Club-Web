import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const MAX_CAPACITY = 3;

function timeToMin(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function getDayType(date: Date): string {
  const day = date.getDay();
  return day === 0 || day === 6 ? "weekend" : "weekday";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const trackId = searchParams.get("trackId");
  const dateParam = searchParams.get("date");

  if (!trackId || !dateParam) {
    return NextResponse.json({ error: "trackId and date are required" }, { status: 400 });
  }

  const date = new Date(`${dateParam}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return NextResponse.json({ error: "Invalid date" }, { status: 400 });
  }

  const dayType = getDayType(date);
  const dateStr = dateParam;

  const supabase = createAdminClient() as any;

  const [pricesRes, blockedRes, bookedRes] = await Promise.all([
    supabase
      .from("slot_prices")
      .select("*")
      .eq("track_id", trackId)
      .eq("is_active", true)
      .in("day_type", [dayType, "all_days"])
      .order("start_time"),
    supabase.from("blocked_slots").select("*").eq("track_id", trackId).eq("slot_date", dateStr),
    supabase
      .from("booking_slots")
      .select("*")
      .eq("track_id", trackId)
      .eq("slot_date", dateStr)
      .eq("slot_status", "active"),
  ]);

  if (pricesRes.error || blockedRes.error || bookedRes.error) {
    console.error("Slots fetch error:", pricesRes.error || blockedRes.error || bookedRes.error);
    return NextResponse.json({ error: "Failed to load slots" }, { status: 500 });
  }

  const prices: any[] = pricesRes.data ?? [];
  const blocked: any[] = blockedRes.data ?? [];
  const booked: any[] = bookedRes.data ?? [];

  const slots = prices.map((p) => {
    const startMin = timeToMin(p.start_time);
    const endMin = timeToMin(p.end_time);

    const isBlocked = blocked.some(
      (b) => timeToMin(b.start_time) < endMin && timeToMin(b.end_time) > startMin
    );

    const bookingCount = booked.filter(
      (b) => timeToMin(b.start_time) < endMin && timeToMin(b.end_time) > startMin
    ).length;

    const capacityLeft = isBlocked ? 0 : Math.max(0, MAX_CAPACITY - bookingCount);

    let status: "available" | "limited" | "booked";
    if (isBlocked || capacityLeft === 0) status = "booked";
    else if (capacityLeft <= 1) status = "limited";
    else status = "available";

    return {
      id: p.id,
      start: p.start_time,
      end: p.end_time,
      startMin,
      endMin,
      price: p.price,
      status,
      capacityLeft,
    };
  });

  return NextResponse.json(slots);
}
