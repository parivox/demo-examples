/**
 * The repair desk tools the Lantern Bay Bikes agent uses in the
 * "Show Juniper your bike" demo: the shop's own repair menu and workshop
 * drop-off calendar. Served at /api/repairs/mcp, next to the test rides, from
 * the same store.
 *
 * Tool descriptions are what the agent's model reads to decide when to call a
 * tool, so they are written for the model, not for people.
 */
import { addDays, dateProblem, formatTime, newConfirmationCode, openingHours, parseTime, shopNow } from "./shop.mjs";
import { MAX_BOOKINGS_PER_DAY } from "./tools.mjs";

/** Bikes the workshop takes in per drop-off slot. */
export const DROP_OFFS_PER_SLOT = 2;
export const DROP_OFF_MINUTES = 30;
/** Bike drop-offs stop this long before closing. */
const LAST_DROP_OFF_BEFORE_CLOSE = 2 * 60;
/** Bikes dropped off before this are ready the same day. */
const SAME_DAY_CUTOFF = 12 * 60;
const BOOKING_TTL_SECONDS_AFTER_DROP_OFF = 24 * 60 * 60;

/**
 * The repair menu. Prices include the standard part; an e-bike's chain or a
 * tubeless tire can cost more, which the agent says before booking.
 */
export const REPAIRS = [
  { id: "chain", name: "Chain replacement", price: 65, minutes: 20, signs: "A stretched or rusty chain, stiff links, skipping under load." },
  { id: "chain-and-cassette", name: "Chain and cassette replacement", price: 145, minutes: 40, signs: "A stretched chain with worn cassette teeth: hooked or shark-finned teeth, skipping in the most-used gears." },
  { id: "chainring", name: "Chainring replacement (one ring), with a new chain", price: 120, minutes: 40, signs: "Chainring teeth worn thin, hooked or shark-finned, often with rust or packed-in dirt; the chain drops or slips off the front." },
  { id: "drivetrain-clean", name: "Drivetrain deep clean", price: 40, minutes: 30, signs: "Chain, chainring and cassette caked with mud, grit or old grease, with no worn teeth." },
  { id: "brake-pads", name: "Brake pads, one wheel", price: 35, minutes: 20, signs: "Pad material under about 1.5 mm, metal backing showing, glazed or oil-soaked pads, grinding or squealing." },
  { id: "brake-rotor", name: "Disc rotor, one wheel", price: 60, minutes: 30, signs: "A rotor that is bent, scored with deep grooves, blue from heat, or worn under its minimum thickness." },
  { id: "brake-bleed", name: "Hydraulic brake bleed, one brake", price: 45, minutes: 30, signs: "A spongy lever that pulls close to the bar." },
  { id: "tire", name: "Tire replacement, one wheel", price: 55, minutes: 20, signs: "A cracked or bulging sidewall, cords showing, a worn-flat tread or a cut." },
  { id: "flat", name: "Flat repair (new tube)", price: 18, minutes: 15, signs: "A tire that won't hold air with no damage to the tire itself." },
  { id: "wheel-true", name: "Wheel true", price: 30, minutes: 20, signs: "A wheel that wobbles or rubs the brake, or a loose spoke." },
  { id: "tune-up", name: "Basic tune-up", price: 89, minutes: 60, signs: "Gears and brakes adjusted, bolts checked, chain cleaned. For a bike that works but feels tired." },
];
const REPAIR_IDS = REPAIRS.map((r) => r.id);
const repairById = (id) => REPAIRS.find((r) => r.id === String(id ?? "").trim().toLowerCase()) ?? null;

export const REPAIR_TOOLS = [
  {
    name: "list_repair_services",
    description:
      "List Lantern Bay Bikes' repair menu: each service's id, price (standard part included), bench time and the signs that call for it. Call this before quoting, and quote only these prices.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "check_repair_drop_off_times",
    description:
      "Show the free workshop drop-off times on one date. Dates are YYYY-MM-DD in the shop's local time; the result says today's date. Call this before offering times, and never guess availability.",
    inputSchema: {
      type: "object",
      properties: { date: { type: "string", description: "The date, YYYY-MM-DD." } },
      required: ["date"],
      additionalProperties: false,
    },
  },
  {
    name: "book_repair",
    description:
      "Book a workshop drop-off for one or more repairs. Only call this after the customer has agreed to the repairs and the quote, chosen the date and time,, and you have read the details back and they agreed. Returns a confirmation code, the total and when the bike will be ready.",
    inputSchema: {
      type: "object",
      properties: {
        repairs: {
          type: "array",
          items: { type: "string", enum: REPAIR_IDS },
          minItems: 1,
          maxItems: 6,
          description: "Repair ids from list_repair_services. Repeat an id for both wheels.",
        },
        date: { type: "string", description: "YYYY-MM-DD." },
        time: { type: "string", description: "Drop-off time, 24-hour HH:MM, exactly as the drop-off times listed it." },
      },
      required: ["repairs", "date", "time"],
      additionalProperties: false,
    },
  },
  {
    name: "cancel_repair",
    description: "Cancel a repair drop-off by its confirmation code (LR- followed by 16 hexadecimal characters). Read the booking back before cancelling.",
    inputSchema: {
      type: "object",
      properties: { confirmation_code: { type: "string" } },
      required: ["confirmation_code"],
      additionalProperties: false,
    },
  },
];

class ToolError extends Error {}

const slotKey = (minute) => `repair#${formatTime(minute)}`;

/** Drop-off times on a date: every 30 minutes until two hours before closing, none in the past. */
export function dropOffTimes(date, now = new Date()) {
  const hours = openingHours(date);
  if (!hours) return [];
  const { date: today, minute } = shopNow(now);
  const times = [];
  for (let t = hours.open; t <= hours.close - LAST_DROP_OFF_BEFORE_CLOSE; t += DROP_OFF_MINUTES) {
    if (date === today && t <= minute + 15) continue;
    times.push(t);
  }
  return times;
}

/** When a bike dropped off at this time is ready: same day before noon, else the next open day. */
export function readyBy(date, minute) {
  if (minute < SAME_DAY_CUTOFF) return `${date} after 4 PM`;
  let next = addDays(date, 1);
  for (let i = 0; i < 7 && !openingHours(next); i += 1) next = addDays(next, 1);
  return `${next} after noon`;
}

/** Bikes already booked in by phone, made up but stable, so the calendar looks lived-in. */
function phoneBookings(date, minute) {
  let hash = 2166136261;
  for (const ch of `${date}|repair|${minute}`) {
    hash ^= ch.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 3 === 0 ? 1 : 0;
}

function listRepairs() {
  const text = REPAIRS.map((r) => `${r.name} (${r.id}): $${r.price}, about ${r.minutes} min on the bench. Signs: ${r.signs}`).join("\n");
  return {
    text:
      "Repair menu (prices include a standard part; an e-bike chain is $20 more, a tubeless tire $15 more):\n" +
      text +
      "\nDrop off at 12 Harbor Row. No charge for a look if no repair is needed.",
  };
}

async function dropOffs({ date }, store, now) {
  const problem = dateProblem(date, now);
  if (problem) throw new ToolError(problem.replace("Test rides", "Repairs"));
  const booked = await store.slotCounts(date);
  const free = dropOffTimes(date, now).filter((t) => DROP_OFFS_PER_SLOT - phoneBookings(date, t) - (booked.get(slotKey(t)) ?? 0) > 0);
  const hours = openingHours(date);
  return {
    text:
      `Workshop drop-offs on ${date} (today is ${shopNow(now).date}). Open ${formatTime(hours.open)} to ${formatTime(hours.close)}.\n` +
      (free.length ? `Free: ${free.map(formatTime).join(", ")}. Before 12:00, ready ${readyBy(date, 0)}; later, ready ${readyBy(date, SAME_DAY_CUTOFF)}.` : "Fully booked."),
  };
}

async function book({ repairs, date, time }, store, now) {
  const list = Array.isArray(repairs) ? repairs.map(repairById) : [];
  if (!list.length || list.length > 6 || list.some((r) => !r)) {
    throw new ToolError(`Choose one to six repairs from: ${REPAIR_IDS.join(", ")}.`);
  }
  const problem = dateProblem(date, now);
  if (problem) throw new ToolError(problem.replace("Test rides", "Repairs"));
  const minute = parseTime(time);
  if (minute === null || !dropOffTimes(date, now).includes(minute)) {
    throw new ToolError(`${time} isn't a drop-off time on ${date}. Check the drop-off times first.`);
  }
  if (!(await store.reserve(date, slotKey(minute), DROP_OFFS_PER_SLOT - phoneBookings(date, minute)))) {
    throw new ToolError(`Sorry, ${formatTime(minute)} was just taken. Check the drop-off times again.`);
  }
  if (!(await store.countBooking(shopNow(now).date, MAX_BOOKINGS_PER_DAY))) {
    await store.release(date, slotKey(minute));
    throw new ToolError("The demo has taken all the bookings it can today. Please try again tomorrow.");
  }
  const code = newConfirmationCode("LR-");
  const total = list.reduce((sum, r) => sum + r.price, 0);
  const services = list.map((r) => r.name).join(", ");
  const dropOffEpoch = Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 1000) + (minute + 8 * 60) * 60;
  await store.putBooking(
    code,
    { kind: "repair", bike: "workshop", services: list.map((r) => r.id).join(","), date, time: formatTime(minute) },
    dropOffEpoch + BOOKING_TTL_SECONDS_AFTER_DROP_OFF,
  );
  return {
    text:
      `Booked. Confirmation code ${code}: drop-off ${date} at ${formatTime(minute)} for ${services}. ` +
      `Estimated total $${total}, paid at pickup. Ready ${readyBy(date, minute)}. Bring the bike to 12 Harbor Row.`,
  };
}

async function cancel({ confirmation_code: raw }, store) {
  const code = String(raw ?? "").trim().toUpperCase();
  const booking = /^LR-[A-F0-9]{16}$/.test(code) ? await store.takeBooking(code) : null;
  if (!booking) throw new ToolError(`No repair booking matches that code.`);
  await store.release(booking.date, slotKey(parseTime(booking.time)));
  return { text: `Cancelled ${code}: drop-off on ${booking.date} at ${booking.time}.` };
}

/** Run one repair tool. Same result shape as tools.mjs::callTool. */
export async function callRepairTool(name, args, store, now = new Date()) {
  const input = args && typeof args === "object" ? args : {};
  try {
    let out;
    if (name === "list_repair_services") out = listRepairs();
    else if (name === "check_repair_drop_off_times") out = await dropOffs(input, store, now);
    else if (name === "book_repair") out = await book(input, store, now);
    else if (name === "cancel_repair") out = await cancel(input, store);
    else return { unknown: true };
    return { result: { content: [{ type: "text", text: out.text }] }, ok: true };
  } catch (error) {
    if (!(error instanceof ToolError)) throw error;
    return { result: { content: [{ type: "text", text: `Not done: ${error.message}` }] }, ok: false };
  }
}
