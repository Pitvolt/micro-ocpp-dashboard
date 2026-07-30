import { test } from "node:test";
import assert from "node:assert/strict";
import { statusLabel, PILL_TONE, isActiveStatus } from "../src/lib/status.mjs";

test("known OCPP statuses map to human labels and tones", () => {
  assert.deepEqual(statusLabel("Available"), ["AVAILABLE", "green"]);
  assert.deepEqual(statusLabel("Preparing"), ["CAR CONNECTED", "ice"]);
  assert.deepEqual(statusLabel("Charging"), ["CHARGING", "gold"]);
  assert.deepEqual(statusLabel("SuspendedEV"), ["PAUSED BY CAR", "amber"]);
  assert.deepEqual(statusLabel("SuspendedEVSE"), ["PAUSED BY CHARGER", "amber"]);
  assert.deepEqual(statusLabel("Finishing"), ["SESSION ENDING", "ice"]);
  assert.deepEqual(statusLabel("Reserved"), ["RESERVED", "amber"]);
  assert.deepEqual(statusLabel("Unavailable"), ["UNAVAILABLE", "text"]);
  assert.deepEqual(statusLabel("Faulted"), ["FAULT", "red"]);
});

test("unknown status falls back to uppercase text tone", () => {
  assert.deepEqual(statusLabel("SomethingNew"), ["SOMETHINGNEW", "text"]);
  assert.deepEqual(statusLabel(""), ["UNKNOWN", "text"]);
  assert.deepEqual(statusLabel(undefined), ["UNKNOWN", "text"]);
});

test("tone → StatusPill palette mapping is total", () => {
  for (const tone of ["text", "green", "amber", "red", "ice", "gold"]) {
    assert.ok(PILL_TONE[tone], `missing ${tone}`);
  }
});

test("isActiveStatus true only while energy can flow", () => {
  assert.equal(isActiveStatus("Charging"), true);
  assert.equal(isActiveStatus("Available"), false);
  assert.equal(isActiveStatus("Faulted"), false);
});
