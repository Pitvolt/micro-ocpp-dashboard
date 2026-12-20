import { test } from "node:test";
import assert from "node:assert/strict";
import { CockpitStore } from "../src/store.mjs";

function fakeApi(routes = {}) {
  const calls = [];
  return {
    calls,
    get(path) {
      calls.push(["GET", path]);
      if (path in routes) return Promise.resolve(routes[path]);
      return Promise.reject(new Error("no route " + path));
    },
    post(path, body) {
      calls.push(["POST", path, body]);
      if (path in routes) return Promise.resolve({ ...routes[path], ...body });
      return Promise.reject(new Error("no route " + path));
    },
  };
}

const baseRoutes = () => ({
  "/connectors": ["1", "2"],
  "/websocket": { backendUrl: "ws://x", chargeBoxId: "CB01", authorizationKey: "", pingInterval: 5, reconnectInterval: 30 },
  "/connector/1/evse": { evPlugged: false, evsePlugged: true, evReady: false, evseReady: false, chargePointStatus: "Available" },
  "/connector/2/evse": { evPlugged: false, evsePlugged: true, evReady: false, evseReady: false, chargePointStatus: "Available" },
  "/connector/1/meter": { energy: 100, power: 7400, current: 10.7, voltage: 230.1 },
  "/connector/2/meter": { energy: 0, power: 0, current: 0, voltage: 229.8 },
  "/connector/1/transaction": { idTag: "", transactionId: -1 },
  "/connector/2/transaction": { idTag: "", transactionId: -1 },
  "/connector/1/smartcharging": { maxPower: 11000, maxCurrent: 16 },
  "/connector/2/smartcharging": { maxPower: 11000, maxCurrent: 16 },
});

test("init seeds connectors from /connectors and loads backend config", async () => {
  const store = new CockpitStore(fakeApi(baseRoutes()));
  await store.init();
  assert.equal(store.state.connectors.length, 2);
  assert.equal(store.state.connectors[0].id, "1");
  assert.equal(store.state.backend.chargeBoxId, "CB01");
});

test("pollFast merges evse/meter/transaction, pushes power history, sets link ok", async () => {
  const store = new CockpitStore(fakeApi(baseRoutes()));
  await store.init();
  await store.pollFast();
  const c = store.state.connectors[0];
  assert.equal(c.power, 7400);
  assert.equal(c.chargePointStatus, "Available");
  assert.equal(c.history.length, 60);
  assert.equal(c.history[59], 7400);
  assert.equal(store.state.link, "ok");
});

test("pollFast failure flips link to down and logs once; recovery logs restore", async () => {
  const routes = baseRoutes();
  const api = fakeApi(routes);
  const store = new CockpitStore(api);
  await store.init();
  await store.pollFast();
  const good = routes["/connector/1/evse"];
  delete routes["/connector/1/evse"];
  await store.pollFast();
  assert.equal(store.state.link, "down");
  const downLogs = store.state.log.filter((l) => l.line.includes("POLL FAILED"));
  assert.equal(downLogs.length, 1);
  routes["/connector/1/evse"] = good;
  await store.pollFast();
  assert.equal(store.state.link, "ok");
  assert.ok(store.state.log.some((l) => l.line.includes("LINK RESTORED")));
});

test("plugIn posts partial evse body and merges the response", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  await store.plugIn("1");
  const post = api.calls.find(([m, p]) => m === "POST" && p === "/connector/1/evse");
  assert.deepEqual(post[2], { evPlugged: true, evReady: true });
  assert.equal(store.state.connectors[0].evPlugged, true);
});

test("unplug posts all-off body", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  await store.unplug("1");
  const post = api.calls.find(([m, p]) => m === "POST" && p === "/connector/1/evse");
  assert.deepEqual(post[2], { evPlugged: false, evReady: false, evseReady: false });
});

test("tapCard posts idTag; endSession re-presents the current session tag", async () => {
  const routes = baseRoutes();
  const api = fakeApi(routes);
  const store = new CockpitStore(api);
  await store.init();
  await store.tapCard("1", "D7A4-0001");
  let post = api.calls.filter(([m, p]) => m === "POST" && p === "/connector/1/transaction");
  assert.deepEqual(post[0][2], { idTag: "D7A4-0001" });
  store.state.connectors[0].idTag = "D7A4-0001";
  store.state.connectors[0].transactionId = 1181;
  await store.endSession("1");
  post = api.calls.filter(([m, p]) => m === "POST" && p === "/connector/1/transaction");
  assert.deepEqual(post[1][2], { idTag: "D7A4-0001" });
});

test("toggle flips a single evse boolean via partial POST", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  await store.toggle("1", "evseReady");
  const post = api.calls.find(([m, p]) => m === "POST" && p === "/connector/1/evse");
  assert.deepEqual(post[2], { evseReady: true });
});

test("saveBackend coerces intervals to ints and posts /websocket", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  await store.saveBackend({ backendUrl: "ws://y", chargeBoxId: "CB02", authorizationKey: "k", pingInterval: "7", reconnectInterval: "20" });
  const post = api.calls.find(([m, p]) => m === "POST" && p === "/websocket");
  assert.equal(post[2].pingInterval, 7);
  assert.equal(post[2].reconnectInterval, 20);
  assert.equal(store.state.backend.chargeBoxId, "CB02");
});

test("actions append wire-trace entries, capped at 60", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  for (let i = 0; i < 70; i++) store.trace("1", "line " + i, "text");
  assert.equal(store.state.log.length, 60);
  await store.plugIn("1");
  assert.ok(store.state.log[0].line.includes("POST /connector/1/evse"));
});

test("tethered drag readies both ends after unplug without presenting a card", async () => {
  const api = fakeApi(baseRoutes());
  const store = new CockpitStore(api);
  await store.init();
  await store.unplug("2");
  await store.connectTethered("2");
  assert.deepEqual(api.calls.at(-1), ["POST", "/connector/2/evse", {
    evPlugged: true, evReady: true, evsePlugged: true, evseReady: true,
  }]);
  assert.equal(store.connector("2").transactionId, -1);
  assert.equal(store.connector("1").evPlugged, false);
});
