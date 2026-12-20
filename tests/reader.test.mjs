import { test } from "node:test";
import assert from "node:assert/strict";
import { CockpitStore } from "../src/store.mjs";
import { DEFAULT_CARD_TAGS, defaultTagFor, readerState } from "../src/lib/reader.mjs";

const plugged = (id) => ({ id, chargePointStatus: "Preparing", evPlugged: true, idTag: "", transactionId: -1 });
const hexBytes = (tag) => tag.replace(/[^0-9a-f]/gi, "");

test("each bay has its own valid default tag", () => {
  assert.equal(defaultTagFor("1"), "D7A4-1180");
  assert.notEqual(defaultTagFor("2"), defaultTagFor("1"));
  for (const tag of Object.values(DEFAULT_CARD_TAGS)) {
    const hex = hexBytes(tag);
    assert.match(hex, /^[0-9a-f]+$/i);
    assert.ok(hex.length >= 8 && hex.length <= 20 && hex.length % 2 === 0);
  }
});

test("bay 1 busy does not disable bay 2's reader", () => {
  const one = readerState(plugged("1"), "AAAA-0001", { online: true, busy: true });
  const two = readerState(plugged("2"), "BBBB-0002", { online: true, busy: false });
  assert.equal(one.disabled, true);
  assert.equal(two.disabled, false);
});

test("a reader is disabled when its bay is not waiting, offline, or its tag is blank", () => {
  assert.equal(readerState({ ...plugged("2"), evPlugged: false }, "BBBB-0002", { online: true }).disabled, true);
  assert.equal(readerState(plugged("2"), "BBBB-0002", { online: false }).disabled, true);
  assert.equal(readerState(plugged("2"), "  ", { online: true }).disabled, true);
});

test("a tap on bay 2 posts bay 2's own tag to /connector/2/transaction", async () => {
  const calls = [];
  const api = {
    get: async (p) => (p === "/connectors" ? ["1", "2"] : Promise.reject(new Error(p))),
    post: async (p, body) => (calls.push([p, body]), { transactionId: 7, ...body }),
  };
  const store = new CockpitStore(api);
  await store.init();
  const tags = { 1: "AAAA-0001", 2: defaultTagFor("2") };
  assert.notEqual(tags[1], tags[2]);
  await store.tapCard("2", tags[2]);
  assert.deepEqual(calls, [["/connector/2/transaction", { idTag: tags[2] }]]);
});
