import test from "node:test";
import assert from "node:assert/strict";
import {
  actionFor,
  atTarget,
  placement,
  portrait,
  wide,
} from "../src/lib/charger.mjs";
import { makeConnector } from "../src/store.mjs";

test("only present a card to a connected car without a transaction", () => {
  const c = makeConnector("1");
  assert.equal(actionFor(c), "wait");
  c.chargePointStatus = "Available";
  assert.equal(actionFor(c), "plug");
  c.evPlugged = true;
  c.chargePointStatus = "Preparing";
  assert.equal(actionFor(c), "authorize");
  c.idTag = "test";
  assert.equal(actionFor(c), "pending");
  c.transactionId = 0;
  for (const status of ["Charging", "SuspendedEV", "SuspendedEVSE"]) {
    c.chargePointStatus = status;
    assert.equal(actionFor(c), "stop");
  }
  c.chargePointStatus = "Finishing";
  assert.equal(actionFor(c), "return");
});

test("an unavailable connector never prompts for authorization", () => {
  for (const chargePointStatus of ["Faulted", "Reserved", "Unavailable"]) {
    const c = { ...makeConnector(2), chargePointStatus };
    assert.equal(actionFor(c), "wait");
    assert.equal(actionFor({ ...c, evPlugged: true }), "return");
  }
});

for (const layout of [portrait, wide]) {
  test("drop zones and cable ends at " + layout.width, () => {
    for (const plugged of [true, false]) {
      const target = plugged ? layout.dock : layout.socket;
      const other = plugged ? layout.socket : layout.dock;
      assert.ok(atTarget(layout, plugged, ...target));
      assert.ok(!atTarget(layout, plugged, ...other));
      assert.ok(
        !atTarget(layout, plugged, layout.width - target[0], target[1]),
      );
      const resting = placement(layout, plugged);
      const dragging = placement(layout, plugged, target);
      assert.notEqual(dragging.path, resting.path);
      assert.equal(resting.facingCar, plugged);
    }
  });
}
