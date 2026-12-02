/**
 * Lantern Bay Bikes (fictional): the test-ride fleet, opening hours and slots.
 */

import { randomBytes } from "node:crypto";

export const SHOP_TIME_ZONE = "America/Los_Angeles";
export const SLOT_MINUTES = 30;
/** How far ahead a visitor may book, counting today. */
export const BOOKING_WINDOW_DAYS = 14;

export const BIKES = [
  {
    id: "e-bike",
    name: "Lantern E1 e-bike",
    units: 2,
    riders: "18 and over",
    about: "Our everyday e-bike: about 40 miles of range, good for the Lighthouse Point climb.",
  },
  {
    id: "cargo-e-bike",
    name: "Harbor Hauler cargo e-bike",
    units: 1,
    riders: "18 and over",
    about: "Long-tail cargo e-bike that carries two kids or a week of groceries.",
  },
  {
    id: "hybrid",
    name: "Cove hybrid",
    units: 2,
    riders: "13 and over",
    about: "Light, fast hybrid for paved roads and the gravel on the Old Cannery Trail.",
  },
  {
    id: "tandem",
    name: "Two Gulls tandem",
    units: 1,
    riders: "Two riders, the stoker 8 or over",
    about: "A bike built for two. Most couples are laughing within a minute.",
  },
];

export function bikeById(id) {
  const wanted = String(id ?? "").trim().toLowerCase();
  return BIKES.find((bike) => bike.id === wanted || bike.name.toLowerCase() === wanted) ?? null;
}

/** Today's date and the current minute of the day in the shop's time zone. */
export function shopNow(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: SHOP_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(now)
      .map((part) => [part.type, part.value]),
  );
  return {
    date: `${parts.year}-${parts.month}-${parts.day}`,
    minute: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Calendar arithmetic on YYYY-MM-DD strings, in UTC so time zones never shift the day. */
export function addDays(date, days) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function weekday(date) {
  return new Date(`${date}T00:00:00Z`).getUTCDay(); // 0 = Sunday
}

function isThanksgiving(date) {
  const d = new Date(`${date}T00:00:00Z`);
  return d.getUTCMonth() === 10 && d.getUTCDay() === 4 && d.getUTCDate() >= 22 && d.getUTCDate() <= 28;
}

/**
 * Opening hours for a date, as minutes of the day, or null when closed.
 * April to October: daily 8 AM to 6 PM. November to March: Thursday to Monday,
 * 9 AM to 5 PM. Closed Thanksgiving, December 25 and January 1.
 */
export function openingHours(date) {
  const month = Number(date.slice(5, 7));
  const monthDay = date.slice(5);
  if (monthDay === "12-25" || monthDay === "01-01" || isThanksgiving(date)) return null;
  if (month >= 4 && month <= 10) return { open: 8 * 60, close: 18 * 60 };
  const day = weekday(date);
  if (day === 2 || day === 3) return null; // Tuesday, Wednesday
  return { open: 9 * 60, close: 17 * 60 };
}

export function formatTime(minute) {
  const h = Math.floor(minute / 60);
  const m = minute % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function parseTime(value) {
  const match = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? "").trim());
  if (!match) return null;
  const minute = Number(match[1]) * 60 + Number(match[2]);
  return minute < 24 * 60 && Number(match[2]) < 60 ? minute : null;
}

/** Explains why a date can't be booked, or returns null when it can. */
export function dateProblem(date, now = new Date()) {
  if (!DATE.test(String(date ?? ""))) return "Dates are written YYYY-MM-DD.";
  const today = shopNow(now).date;
  if (date < today) return `That date has passed. Today is ${today} in Lantern Bay.`;
  const last = addDays(today, BOOKING_WINDOW_DAYS - 1);
  if (date > last) return `Test rides can be booked up to ${last}.`;
  if (!openingHours(date)) return `The shop is closed on ${date}.`;
  return null;
}

/** Start times for a date: every 30 minutes, the last one an hour before closing, none in the past. */
export function slotTimes(date, now = new Date()) {
  const hours = openingHours(date);
  if (!hours) return [];
  const { date: today, minute } = shopNow(now);
  const times = [];
  for (let t = hours.open; t + SLOT_MINUTES <= hours.close - SLOT_MINUTES; t += SLOT_MINUTES) {
    if (date === today && t <= minute + 15) continue;
    times.push(t);
  }
  return times;
}

/**
 * Bikes already out on other test rides, made up but stable for each slot, so
 * the calendar looks lived-in rather than empty. Never more than one unit.
 */
export function walkInRiders(date, bikeId, minute) {
  let hash = 2166136261;
  for (const ch of `${date}|${bikeId}|${minute}`) {
    hash ^= ch.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 4 === 0 ? 1 : 0;
}

/** Units of a bike still free in a slot, given the bookings made through this server. */
export function unitsFree(bike, date, minute, booked) {
  return Math.max(0, bike.units - walkInRiders(date, bike.id, minute) - booked);
}

/** Keep codes private even when the demo runs against its local store. */
export function newConfirmationCode(prefix = "LB-") {
  return `${prefix}${randomBytes(8).toString("hex").toUpperCase()}`;
}
