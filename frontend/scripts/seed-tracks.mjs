import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, "..", ".env.local");
const env = Object.fromEntries(
  fs
    .readFileSync(envPath, "utf8")
    .trim()
    .split("\n")
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => {
      const i = line.indexOf("=");
      return [line.slice(0, i), line.slice(i + 1)];
    })
);

const base = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;

const headers = {
  apikey: key,
  Authorization: `Bearer ${key}`,
  "Content-Type": "application/json",
  Prefer: "return=representation",
};

async function rest(method, path, body) {
  const res = await fetch(`${base}/rest/v1/${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  if (!res.ok) throw new Error(`${method} ${path} ${res.status}: ${text}`);
  return text ? JSON.parse(text) : null;
}

const TRACKS = [
  {
    id: "d7392b1c-d247-46a6-b39c-18b5f8dceb6b",
    track_name: "Premium Track 1",
    description:
      "Main indoor pitch with international-grade matting, professional lighting, and full-length cricket setup.",
    is_active: true,
  },
  {
    id: "74aed49b-736a-42c4-b227-ce6d68c2c75d",
    track_name: "Premium Track 2",
    description:
      "Secondary pitch ideal for practice sessions, net drills, and friendly matches.",
    is_active: true,
  },
  {
    id: "902cdc17-77cf-4d11-9be9-91db160b0898",
    track_name: "Premium Track 3",
    description:
      "Coaching and events track with premium turf, suitable for training camps and tournaments.",
    is_active: true,
  },
];

console.log("Updating Singha Sports Club tracks...");
for (const track of TRACKS) {
  const updated = await rest("PATCH", `tracks?id=eq.${track.id}`, {
    track_name: track.track_name,
    description: track.description,
    is_active: track.is_active,
    updated_at: new Date().toISOString(),
  });
  console.log(`  ✓ ${updated[0].track_name}`);
}

const tracks = await rest("GET", "tracks?select=id,track_name,is_active&order=track_name");
console.log("\nActive tracks in database:");
for (const t of tracks) console.log(`  - ${t.track_name} (${t.id})`);
