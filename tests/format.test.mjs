import { test } from "node:test";
import assert from "node:assert/strict";
import { kw, kwh, amps, volts, pad2, stamp } from "../src/lib/format.mjs";

test("power formats W → kW with 2 decimals", () => {
  assert.equal(kw(7400), "7.40");
  assert.equal(kw(0), "0.00");
});

test("energy formats Wh → kWh with 3 decimals", () => {
  assert.equal(kwh(1234), "1.234");
});

test("current and voltage format with 1 decimal", () => {
  assert.equal(amps(16.04), "16.0");
  assert.equal(volts(229.96), "230.0");
});

test("pad2 zero-pads", () => {
  assert.equal(pad2(3), "03");
  assert.equal(pad2(12), "12");
});

test("stamp is HH:MM:SS", () => {
  assert.match(stamp(), /^\d{2}:\d{2}:\d{2}$/);
});
