/**
 * Where bookings live. One DynamoDB table in production; an in-memory copy for
 * tests and local runs. Every row expires on its own (DynamoDB TTL), so the
 * demo never accumulates data.
 *
 * Rows (pk / sk):
 *   day#<date>        / <bike>#<HH:MM>   n = test rides booked in that slot
 *   day#<date>        / repair#<HH:MM>   n = repair drop-offs booked in that slot
 *   booking#<code>    / -                the booking: bike, date, time (repairs: kind, services)
 *   stats             / bookings#<date>  n = bookings made that day (daily cap)
 *   activity          / <iso time>#<id>  one test-ride tool call, for the demo page's feed
 *   activity#repairs  / <iso time>#<id>  the same for the repair desk tools
 */

/** The public feed keeps two hours of tool calls. */
export const ACTIVITY_TTL_SECONDS = 2 * 60 * 60;
export const ACTIVITY_LIMIT = 25;

const epoch = (date) => Math.floor(new Date(`${date}T00:00:00Z`).getTime() / 1000);
const nowEpoch = () => Math.floor(Date.now() / 1000);

export function createMemoryStore() {
  const slots = new Map(); // `${date}|${key}` -> n
  const bookings = new Map();
  const daily = new Map();
  const activity = new Map(); // feed -> entries, newest first
  return {
    async slotCounts(date) {
      const out = new Map();
      for (const [k, n] of slots) if (k.startsWith(`${date}|`)) out.set(k.slice(date.length + 1), n);
      return out;
    },
    async reserve(date, key, capacity) {
      const n = slots.get(`${date}|${key}`) ?? 0;
      if (n >= capacity) return false;
      slots.set(`${date}|${key}`, n + 1);
      return true;
    },
    async release(date, key) {
      const n = slots.get(`${date}|${key}`) ?? 0;
      if (n > 0) slots.set(`${date}|${key}`, n - 1);
    },
    async countBooking(day, max) {
      const n = daily.get(day) ?? 0;
      if (n >= max) return false;
      daily.set(day, n + 1);
      return true;
    },
    async putBooking(code, booking) {
      bookings.set(code, booking);
    },
    async takeBooking(code) {
      const booking = bookings.get(code) ?? null;
      bookings.delete(code);
      return booking;
    },
    async logActivity({ tool, ok, ms }, feed = "") {
      const list = activity.get(feed) ?? [];
      list.unshift({ tool, ok, ms, at: new Date().toISOString() });
      list.length = Math.min(list.length, ACTIVITY_LIMIT);
      activity.set(feed, list);
    },
    async listActivity(feed = "") {
      return (activity.get(feed) ?? []).slice();
    },
  };
}

/** Production store. `ddb` is a DynamoDBClient from @aws-sdk/client-dynamodb. */
export function createDynamoStore(ddb, tableName, commands) {
  const { QueryCommand, UpdateItemCommand, PutItemCommand, DeleteItemCommand } = commands;
  const S = (value) => ({ S: String(value) });
  const N = (value) => ({ N: String(value) });
  const conditionFailed = (error) => error?.name === "ConditionalCheckFailedException";

  return {
    async slotCounts(date) {
      const out = new Map();
      const res = await ddb.send(
        new QueryCommand({
          TableName: tableName,
          KeyConditionExpression: "pk = :pk",
          ExpressionAttributeValues: { ":pk": S(`day#${date}`) },
        }),
      );
      for (const item of res.Items ?? []) out.set(item.sk.S, Number(item.n?.N ?? 0));
      return out;
    },
    async reserve(date, key, capacity) {
      if (capacity < 1) return false;
      try {
        await ddb.send(
          new UpdateItemCommand({
            TableName: tableName,
            Key: { pk: S(`day#${date}`), sk: S(key) },
            UpdateExpression: "ADD n :one SET #ttl = :ttl",
            ConditionExpression: "attribute_not_exists(n) OR n < :cap",
            ExpressionAttributeNames: { "#ttl": "ttl" },
            ExpressionAttributeValues: { ":one": N(1), ":cap": N(capacity), ":ttl": N(epoch(date) + 3 * 86400) },
          }),
        );
        return true;
      } catch (error) {
        if (conditionFailed(error)) return false;
        throw error;
      }
    },
    async release(date, key) {
      try {
        await ddb.send(
          new UpdateItemCommand({
            TableName: tableName,
            Key: { pk: S(`day#${date}`), sk: S(key) },
            UpdateExpression: "ADD n :minus",
            ConditionExpression: "n > :zero",
            ExpressionAttributeValues: { ":minus": N(-1), ":zero": N(0) },
          }),
        );
      } catch (error) {
        if (!conditionFailed(error)) throw error;
      }
    },
    async countBooking(day, max) {
      try {
        await ddb.send(
          new UpdateItemCommand({
            TableName: tableName,
            Key: { pk: S("stats"), sk: S(`bookings#${day}`) },
            UpdateExpression: "ADD n :one SET #ttl = :ttl",
            ConditionExpression: "attribute_not_exists(n) OR n < :max",
            ExpressionAttributeNames: { "#ttl": "ttl" },
            ExpressionAttributeValues: { ":one": N(1), ":max": N(max), ":ttl": N(epoch(day) + 3 * 86400) },
          }),
        );
        return true;
      } catch (error) {
        if (conditionFailed(error)) return false;
        throw error;
      }
    },
    async putBooking(code, booking, expiresAt) {
      await ddb.send(
        new PutItemCommand({
          TableName: tableName,
          Item: {
            pk: S(`booking#${code}`),
            sk: S("-"),
            bike: S(booking.bike),
            date: S(booking.date),
            time: S(booking.time),
            ...(booking.kind ? { kind: S(booking.kind) } : {}),
            ...(booking.services ? { services: S(booking.services) } : {}),
            ttl: N(expiresAt),
          },
          ConditionExpression: "attribute_not_exists(pk)",
        }),
      );
    },
    async takeBooking(code) {
      if (!/^L[BR]-[A-F0-9]{16}$/.test(code)) return null;
      const res = await ddb.send(
        new DeleteItemCommand({ TableName: tableName, Key: { pk: S(`booking#${code}`), sk: S("-") }, ReturnValues: "ALL_OLD" }),
      );
      const item = res.Attributes;
      if (!item) return null;
      return {
        bike: item.bike.S,
        date: item.date.S,
        time: item.time.S,
        ...(item.kind ? { kind: item.kind.S } : {}),
        ...(item.services ? { services: item.services.S } : {}),
      };
    },
    async logActivity({ tool, ok, ms }, feed = "") {
      const at = new Date().toISOString();
      await ddb.send(
        new PutItemCommand({
          TableName: tableName,
          Item: {
            pk: S(feed ? `activity#${feed}` : "activity"),
            sk: S(`${at}#${Math.random().toString(36).slice(2, 8)}`),
            tool: S(tool),
            ok: { BOOL: Boolean(ok) },
            ms: N(ms ?? 0),
            ttl: N(nowEpoch() + ACTIVITY_TTL_SECONDS),
          },
        }),
      );
    },
    async listActivity(feed = "") {
      const res = await ddb.send(
        new QueryCommand({
          TableName: tableName,
          KeyConditionExpression: "pk = :pk",
          ExpressionAttributeValues: { ":pk": S(feed ? `activity#${feed}` : "activity") },
          ScanIndexForward: false,
          Limit: ACTIVITY_LIMIT,
        }),
      );
      const cutoff = nowEpoch();
      return (res.Items ?? [])
        // TTL deletion can lag by hours; never show an expired row.
        .filter((item) => Number(item.ttl?.N ?? 0) > cutoff)
        .map((item) => ({
          at: item.sk.S.split("#")[0],
          tool: item.tool.S,
          ok: item.ok?.BOOL ?? true,
          ms: Number(item.ms?.N ?? 0),
        }));
    },
  };
}
