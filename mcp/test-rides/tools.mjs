/**
 * The four MCP tools the Lantern Bay Bikes agent uses to book test rides.
 *
 * Tool descriptions are what the agent's model reads to decide when to call a
 * tool, so they are written for the model, not for people.
 */
import {
  BIKES,
  SLOT_MINUTES,
  bikeById,
  dateProblem,
  formatTime,
  newConfirmationCode,
  openingHours,
  parseTime,
  shopNow,
  slotTimes,
  unitsFree,
} from "./shop.mjs";

/** Bookings expire a day after the ride: the demo calendar empties itself. */
const BOOKING_TTL_SECONDS_AFTER_RIDE = 24 * 60 * 60;
/** Bound on bookings per day across every visitor, so a script can't fill the table. */
export const MAX_BOOKINGS_PER_DAY = 300;

const BIKE_IDS = BIKES.map((bike) => bike.id);

export const TOOLS = [
  {
    name: "list_test_ride_bikes",
    description:
      "List the bikes visitors can take on a free 30-minute test ride at Lantern Bay Bikes, with who can ride each one. Use this when someone asks what they can try.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "check_test_ride_availability",
    description:
      "Show the free 30-minute test-ride start times on one date, for one bike or for all of them. Dates are YYYY-MM-DD in the shop's local time; the result says today's date. Call this before offering times, and never guess availability.",
    inputSchema: {
      type: "object",
      properties: {
        date: { type: "string", description: "The date, YYYY-MM-DD." },
        bike: { type: "string", enum: BIKE_IDS, description: "Optional. One bike's id; omit for all bikes." },
      },
      required: ["date"],
      additionalProperties: false,
    },
  },
  {
    name: "book_test_ride",
    description:
      "Book a free 30-minute test ride. Only call this after the visitor has chosen the bike, date and time, and you have read the details back and they agreed. Returns a confirmation code to give them.",
    inputSchema: {
      type: "object",
      properties: {
        bike: { type: "string", enum: BIKE_IDS },
        date: { type: "string", description: "YYYY-MM-DD." },
        time: { type: "string", description: "Start time, 24-hour HH:MM, exactly as availability listed it." },
      },
      required: ["bike", "date", "time"],
      additionalProperties: false,
    },
  },
  {
    name: "cancel_test_ride",
    description: "Cancel a test ride by its confirmation code (LB- followed by 16 hexadecimal characters). Read the booking back before cancelling.",
    inputSchema: {
      type: "object",
      properties: { confirmation_code: { type: "string" } },
      required: ["confirmation_code"],
      additionalProperties: false,
    },
  },
];

class ToolError extends Error {}

function slotKey(bikeId, minute) {
  return `${bikeId}#${formatTime(minute)}`;
}

async function availability({ date, bike }, store, now) {
  const problem = dateProblem(date, now);
  if (problem) throw new ToolError(problem);
  const bikes = bike ? [bikeById(bike)].filter(Boolean) : BIKES;
  if (!bikes.length) throw new ToolError(`Unknown bike. Choose one of: ${BIKE_IDS.join(", ")}.`);
  const booked = await store.slotCounts(date);
  const hours = openingHours(date);
  const lines = [`Test rides on ${date} (today is ${shopNow(now).date}). Open ${formatTime(hours.open)} to ${formatTime(hours.close)}.`];
  for (const b of bikes) {
    const free = slotTimes(date, now)
      .filter((t) => unitsFree(b, date, t, booked.get(slotKey(b.id, t)) ?? 0) > 0)
      .map(formatTime);
    lines.push(`${b.name} (${b.id}): ${free.length ? free.join(", ") : "fully booked"}`);
  }
  return { text: lines.join("\n") };
}

async function book({ bike, date, time }, store, now) {
  const b = bikeById(bike);
  if (!b) throw new ToolError(`Unknown bike. Choose one of: ${BIKE_IDS.join(", ")}.`);
  const problem = dateProblem(date, now);
  if (problem) throw new ToolError(problem);
  const minute = parseTime(time);
  if (minute === null || !slotTimes(date, now).includes(minute)) {
    throw new ToolError(`${time} isn't a test-ride start time on ${date}. Check availability first.`);
  }
  const capacity = unitsFree(b, date, minute, 0);
  if (!(await store.reserve(date, slotKey(b.id, minute), capacity))) {
    throw new ToolError(`Sorry, the ${b.name} was just taken at ${formatTime(minute)}. Check availability again.`);
  }
  if (!(await store.countBooking(shopNow(now).date, MAX_BOOKINGS_PER_DAY))) {
    await store.release(date, slotKey(b.id, minute));
    throw new ToolError("The demo has taken all the bookings it can today. Please try again tomorrow.");
  }
  const code = newConfirmationCode();
  const rideEpoch = Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 1000) + (minute + 8 * 60) * 60;
  await store.putBooking(code, { bike: b.id, date, time: formatTime(minute) }, rideEpoch + BOOKING_TTL_SECONDS_AFTER_RIDE);
  return {
    text:
      `Booked. Confirmation code ${code}: the ${b.name}, ${date} at ${formatTime(minute)}, for ${SLOT_MINUTES} minutes. ` +
      "Bring photo ID; a helmet is provided. Arrive 10 minutes early at 12 Harbor Row.",
  };
}

async function cancel({ confirmation_code: raw }, store) {
  const code = String(raw ?? "").trim().toUpperCase();
  // Repair codes (LR-) are cancelled with cancel_repair.
  const booking = /^LB-[A-F0-9]{16}$/.test(code) ? await store.takeBooking(code) : null;
  if (!booking) throw new ToolError(`No test ride matches that code.`);
  await store.release(booking.date, slotKey(booking.bike, parseTime(booking.time)));
  const b = bikeById(booking.bike);
  return {
    text: `Cancelled ${code}: the ${b?.name ?? booking.bike}, ${booking.date} at ${booking.time}.`,
  };
}

function listBikes() {
  const text = BIKES.map((b) => `${b.name} (${b.id}): ${b.about} Riders: ${b.riders}.`).join("\n");
  return { text: `Free ${SLOT_MINUTES}-minute test rides:\n${text}` };
}

/**
 * Run one tool and return its MCP result and outcome.
 */
export async function callTool(name, args, store, now = new Date()) {
  const input = args && typeof args === "object" ? args : {};
  try {
    let out;
    if (name === "list_test_ride_bikes") out = listBikes();
    else if (name === "check_test_ride_availability") out = await availability(input, store, now);
    else if (name === "book_test_ride") out = await book(input, store, now);
    else if (name === "cancel_test_ride") out = await cancel(input, store);
    else return { unknown: true };
    return { result: { content: [{ type: "text", text: out.text }] }, ok: true };
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    // A tool-level failure is an ordinary text result the model reads and
    // explains to the visitor. Not `isError`: Parivox's agent reports an error
    // result as a generic tool failure, and the visitor would lose the reason.
    return { result: { content: [{ type: "text", text: `Not done: ${error.message}` }] }, ok: false };
  }
}
