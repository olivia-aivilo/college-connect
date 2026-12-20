import { Booking, Counsellor, Filters, Slot } from "./types";

const API_BASE = " https://college-connect-zin5.onrender.com";

export async function getCounsellors(f: Filters): Promise<Counsellor[]> {
  const qs = new URLSearchParams();
  (Object.keys(f) as (keyof Filters)[]).forEach((k) => {
    if (f[k]) qs.set(k, String(f[k]));
  });
  const r = await fetch(`${API_BASE}/api/counsellors?${qs}`);
  if (!r.ok) throw new Error("Could not load counsellors");
  return r.json();
}

export async function getSlots(id: string, date: string): Promise<Slot[]> {
  const r = await fetch(`${API_BASE}/api/counsellors/${id}/slots?date=${date}`);
  if (!r.ok) throw new Error("Could not load slots");
  return r.json();
}

export async function createBooking(body: {
  counsellorId: string;
  date: string;
  time: string;
  name: string;
  phone: string;
  goal: string;
}): Promise<Booking> {
  const r = await fetch(`${API_BASE}/api/bookings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error ?? "Booking failed");
  return data;
}

export const ymd = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fmtTime = (t: string) => {
  const [h, m] = t.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
};

export function fmtDay(date: string) {
  const d = new Date(date + "T00:00:00"),
    t = new Date();
  t.setHours(0, 0, 0, 0);
  const diff = Math.round((d.getTime() - t.getTime()) / 864e5);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}
