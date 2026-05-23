import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("tracks")
    .select("*")
    .eq("is_active", true)
    .order("track_name");

  if (error) {
    console.error("Tracks fetch error:", error);
    return NextResponse.json({ error: "Failed to load tracks" }, { status: 500 });
  }

  return NextResponse.json(data);
}
