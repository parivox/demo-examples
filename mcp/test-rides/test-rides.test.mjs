import assert from "node:assert/strict";
import { test } from "node:test";
import { route } from "./http.mjs";
import { handleRpc } from "./server.mjs";
import { BIKES, addDays, dateProblem, openingHours, shopNow, slotTimes, walkInRiders } from "./shop.mjs";
import { createMemoryStore } from "./store.mjs";
import { dropOffTimes, readyBy } from "./repairs.mjs";

// Monday Dec 1 2026, 08:00 in Lantern Bay (16:00 UTC).
const NOW = new Date("2026-12-01T16:00:00Z");
const rpc = (method, params, id = 1) => ({ jsonrpc: "2.0", id, method, params });
const call = (store, name, args, now = NOW) =>
  handleRpc(rpc("tools/call", { name, arguments: args }), store, { now, allowCancellation: true }).then((r) => r.result.content[0].text);

test("opening hours follow the knowledge base", () => {
  assert.deepEqual(openingHours("2026-07-14"), { open: 480, close: 1080 }); // summer Tuesday
  assert.equal(openingHours("2026-12-01"), null); // winter Tuesday
  assert.deepEqual(openingHours("2026-12-03"), { open: 540, close: 1020 }); // winter Thursday
  assert.equal(openingHours("2026-11-26"), null); // Thanksgiving
  assert.equal(openingHours("2026-12-25"), null);
  assert.equal(openingHours("2027-01-01"), null);
});

test("dates outside the window or on closed days are explained", () => {
  assert.equal(shopNow(NOW).date, "2026-12-01");
  assert.match(dateProblem("2026-11-30", NOW), /passed/);
  assert.match(dateProblem("2026-12-01", NOW), /closed/);
  assert.equal(dateProblem("2026-12-03", NOW), null);
  assert.match(dateProblem(addDays("2026-12-01", 14), NOW), /up to/);
  assert.match(dateProblem("12/3/2026", NOW), /YYYY-MM-DD/);
});

test("slots run every 30 minutes until an hour before closing, and skip the past", () => {
  const thursday = slotTimes("2026-12-03", NOW);
  assert.equal(thursday[0], 540);
  assert.equal(thursday.at(-1), 960);
  const laterToday = new Date("2026-12-03T21:00:00Z"); // 13:00 local
  assert.ok(slotTimes("2026-12-03", laterToday).every((t) => t > 13 * 60 + 15));
});

test("initialize and tools/list speak MCP", async () => {
  const store = createMemoryStore();
  const init = await handleRpc(rpc("initialize", { protocolVersion: "2025-03-26" }), store);
  assert.equal(init.result.protocolVersion, "2025-03-26");
  assert.ok(init.result.capabilities.tools);
  assert.equal(await handleRpc({ jsonrpc: "2.0", method: "notifications/initialized" }, store), null);
  const list = await handleRpc(rpc("tools/list", {}), store);
  assert.deepEqual(
    list.result.tools.map((t) => t.name),
    ["list_test_ride_bikes", "check_test_ride_availability", "book_test_ride"],
  );
  const missing = await handleRpc(rpc("tools/call", { name: "nope" }), store);
  assert.equal(missing.error.code, -32602);
});

test("book, see the slot fill, and cancel", async () => {
  const store = createMemoryStore();
  const cargo = BIKES.find((b) => b.id === "cargo-e-bike");
  // A Thursday slot where no made-up walk-in rider has the one cargo bike.
  const time = slotTimes("2026-12-03", NOW).find((t) => walkInRiders("2026-12-03", cargo.id, t) === 0);
  const hhmm = `${String(Math.floor(time / 60)).padStart(2, "0")}:${String(time % 60).padStart(2, "0")}`;

  const before = await call(store, "check_test_ride_availability", { date: "2026-12-03", bike: "cargo-e-bike" });
  assert.ok(before.includes(hhmm));

  const booked = await call(store, "book_test_ride", { bike: "cargo-e-bike", date: "2026-12-03", time: hhmm, first_name: "Ana Lopez" });
  const code = /LB-[A-F0-9]{16}/.exec(booked)[0];
  assert.match(booked, /the Harbor Hauler/);

  const after = await call(store, "check_test_ride_availability", { date: "2026-12-03", bike: "cargo-e-bike" });
  assert.ok(!after.includes(hhmm));
  assert.match(await call(store, "book_test_ride", { bike: "cargo-e-bike", date: "2026-12-03", time: hhmm, first_name: "Bo" }), /^Not done: .*just taken/);

  assert.match(await call(store, "cancel_test_ride", { confirmation_code: code.toLowerCase() }), /Cancelled/);
  assert.ok((await call(store, "check_test_ride_availability", { date: "2026-12-03", bike: "cargo-e-bike" })).includes(hhmm));
  assert.match(await call(store, "cancel_test_ride", { confirmation_code: code }), /^Not done: No test ride/);
});

test("a time that isn't a slot is refused with a reason, not an error", async () => {
  const store = createMemoryStore();
  const text = await call(store, "book_test_ride", { bike: "e-bike", date: "2026-12-03", time: "08:00", first_name: "Ana" });
  assert.match(text, /^Not done: 08:00 isn't a test-ride start time/);
});

test("the HTTP route serves MCP and an activity feed without names", async () => {
  const store = createMemoryStore();
  const post = (msg) => route({ method: "POST", path: "/api/test-rides/mcp", body: JSON.stringify(msg) }, store);
  assert.equal((await post(rpc("tools/list", {}))).status, 200);
  assert.equal((await post({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  assert.equal((await route({ method: "POST", path: "/api/test-rides/mcp", body: "{" }, store)).status, 400);
  assert.equal((await route({ method: "GET", path: "/api/test-rides/mcp", body: "" }, store)).status, 405);

  await post(rpc("tools/call", { name: "list_test_ride_bikes", arguments: {} }));
  const feed = await route({ method: "GET", path: "/api/test-rides/activity/", body: "" }, store);
  const { calls } = JSON.parse(feed.body);
  assert.equal(calls[0].tool, "list_test_ride_bikes");
  assert.equal(feed.headers["access-control-allow-origin"], "*");
});

test("the repair desk quotes, books a drop-off, and keeps its codes apart from test rides", async () => {
  const store = createMemoryStore();
  const post = (msg) => handleRpc(msg, store, { server: "repairs", now: NOW });
  const init = await post(rpc("initialize", {}));
  assert.equal(init.result.serverInfo.name, "lantern-bay-repairs");
  const list = await post(rpc("tools/list", {}));
  assert.deepEqual(list.result.tools.map((t) => t.name), ["list_repair_services", "check_repair_drop_off_times", "book_repair"]);
  const repair = (name, args) => handleRpc(rpc("tools/call", { name, arguments: args }), store, {
    server: "repairs", now: NOW, allowCancellation: true,
    onToolCall: (entry) => store.logActivity(entry, "repairs"),
  }).then((r) => r.result.content[0].text);

  assert.match(await repair("list_repair_services", {}), /Chain and cassette replacement \(chain-and-cassette\): \$145/);
  const times = await repair("check_repair_drop_off_times", { date: "2026-12-03" });
  assert.match(times, /Workshop drop-offs on 2026-12-03/);
  const first = /Free: (\d{2}:\d{2})/.exec(times)[1];
  assert.equal(first, dropOffTimes("2026-12-03", NOW).map((t) => `${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`).find((t) => times.includes(t)));

  const booked = await repair("book_repair", { repairs: ["chain-and-cassette", "brake-pads"], date: "2026-12-03", time: first, first_name: "Sam Lee" });
  assert.match(booked, /^Booked\. Confirmation code LR-[A-F0-9]{16}: drop-off 2026-12-03/);
  assert.match(booked, /Estimated total \$180/);
  const code = /LR-[A-F0-9]{16}/.exec(booked)[0];

  // A repair code can't be cancelled as a test ride, and the reverse.
  assert.match(await call(store, "cancel_test_ride", { confirmation_code: code }), /^Not done: No test ride/);
  assert.match(await repair("cancel_repair", { confirmation_code: "LB-ABCD" }), /^Not done: No repair booking/);
  assert.match(await repair("cancel_repair", { confirmation_code: code }), /Cancelled/);

  assert.match(await repair("book_repair", { repairs: ["new-frame"], date: "2026-12-03", time: first, first_name: "Sam" }), /^Not done: Choose one to six repairs/);
  assert.match(await repair("check_repair_drop_off_times", { date: "2026-12-01" }), /^Not done: The shop is closed/);

  // Its activity feed is its own.
  const feed = JSON.parse((await route({ method: "GET", path: "/api/repairs/activity", body: "" }, store)).body);
  assert.equal(feed.calls[0].tool, "check_repair_drop_off_times");
  assert.ok(feed.calls.some((c) => c.tool === "book_repair" && c.ok));
  assert.ok(!JSON.stringify(feed).includes("Sam"));
  assert.ok(!JSON.stringify(feed).includes(code));
  const rides = JSON.parse((await route({ method: "GET", path: "/api/test-rides/activity", body: "" }, store)).body);
  assert.equal(rides.calls.length, 0);
});

test("a morning drop-off is ready the same day; an afternoon one the next open day", () => {
  assert.equal(readyBy("2026-12-03", 9 * 60), "2026-12-03 after 4 PM");
  assert.equal(readyBy("2026-12-07", 14 * 60), "2026-12-10 after noon"); // Monday -> Thursday (closed Tue, Wed)
});

test("anonymous routes cannot cancel bookings or publish legacy summaries", async () => {
  for (const [path, book, cancel, prefix] of [
    ["test-rides", "book_test_ride", "cancel_test_ride", "LB"],
    ["repairs", "book_repair", "cancel_repair", "LR"],
  ]) {
    const store = createMemoryStore();
    const putBooking = store.putBooking;
    store.putBooking = async (code, booking, expiresAt) => {
      assert.equal(Object.hasOwn(booking, "firstName"), false);
      assert.ok(!JSON.stringify(booking).includes("Visitor Alias"));
      return putBooking(code, booking, expiresAt);
    };
    const args = path === "repairs"
      ? { repairs: ["brake-pads"], date: "2026-12-03", time: "09:00" }
      : { bike: "e-bike", date: "2026-12-03", time: "09:00" };
    const booked = await handleRpc(rpc("tools/call", { name: book, arguments: { ...args, first_name: "Visitor Alias" } }), store, { now: NOW, server: path });
    assert.ok(!booked.result.content[0].text.includes("Visitor Alias"));
    const code = new RegExp(prefix + "-[A-F0-9]{16}").exec(booked.result.content[0].text)[0];
    let cancellations = 0;
    const at = new Date().toISOString();
    const legacyStore = {
      ...store,
      takeBooking: async () => { cancellations += 1; },
      listActivity: async () => [
        { tool: book, ok: false, ms: 12, at, summary: "Visitor Alias " + code, firstName: "Visitor Alias" },
        { tool: "Unexpected " + code, ok: false, ms: 12, at },
      ],
    };
    const request = rpc("tools/call", { name: cancel, arguments: { confirmation_code: code } });
    const result = await route({ method: "POST", path: `/api/${path}/mcp`, body: JSON.stringify(request) }, legacyStore);
    assert.equal(JSON.parse(result.body).error.code, -32602);
    assert.equal(cancellations, 0);

    const feed = await route({ method: "GET", path: `/api/${path}/activity` }, legacyStore);
    assert.deepEqual(JSON.parse(feed.body), { calls: [{ at, tool: book, ok: false, ms: 12 }] });
  }
});
