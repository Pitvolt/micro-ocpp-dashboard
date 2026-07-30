// Mock OCPP charge-point engine. Mirrors the simulator's real API shapes
// (/connector/{id}/evse|meter|transaction|smartcharging) with no protocol
// behaviour invented beyond the J1772 truth table in the brief.
(function () {
  const STATUS_LABEL = {
    Available: ["AVAILABLE", "text"],
    Preparing: ["CAR CONNECTED", "ice"],
    Charging: ["CHARGING", "green"],
    SuspendedEV: ["PAUSED BY CAR", "amber"],
    SuspendedEVSE: ["PAUSED BY CHARGER", "amber"],
    Finishing: ["SESSION ENDING", "ice"],
    Faulted: ["FAULT", "red"],
  };

  function derive(c) {
    if (c.faulted) return "Faulted";
    const tx = c.transactionId >= 0;
    if (!tx) return c.evPlugged ? "Preparing" : "Available";
    if (!c.evPlugged) return "Finishing";
    if (!c.evReady) return "SuspendedEV";
    if (!c.evseReady) return "SuspendedEVSE";
    return "Charging";
  }

  function makeConnector(id, maxPower) {
    return {
      id,
      evPlugged: false, evsePlugged: true, evReady: false, evseReady: false,
      faulted: false,
      transactionId: -1, idTag: "", authorizationStatus: "",
      energy: 0, power: 0, current: 0, voltage: 230.4,
      maxPower, maxCurrent: Math.round((maxPower / 230 / 3) * 10) / 10,
      history: new Array(60).fill(0),
      ramp: 0,
    };
  }

  const state = {
    connectors: [makeConnector(1, 7400), makeConnector(2, 11000)],
    txSeq: 1180,
    backend: {
      backendUrl: "ws://csms.internal.q:8180/steve/websocket/CentralSystemService",
      chargeBoxId: "MO-SIM-01",
      authorizationKey: "••••••••••••",
      pingInterval: 30, reconnectInterval: 10,
    },
    link: "ok",
    log: [],
  };

  function stamp() {
    const d = new Date();
    return [d.getHours(), d.getMinutes(), d.getSeconds()].map((n) => String(n).padStart(2, "0")).join(":");
  }

  function log(cid, line, tone) {
    state.log.unshift({ t: stamp(), cid, line, tone: tone || "text" });
    if (state.log.length > 60) state.log.pop();
  }

  const api = {
    state,
    STATUS_LABEL,
    status: (c) => derive(c),
    label: (c) => STATUS_LABEL[derive(c)] || ["UNKNOWN", "text"],
    log,
    stamp,

    plugIn(c) {
      c.evPlugged = true; c.evReady = true;
      log(c.id, `POST /connector/${c.id}/evse {evPlugged:true, evReady:true} → 200`, "ice");
      if (c.transactionId >= 0) c.evseReady = true;
    },
    unplug(c) {
      if (c.transactionId >= 0) api.endSession(c, true);
      c.evPlugged = false; c.evReady = false; c.evseReady = false;
      c.power = 0; c.current = 0; c.ramp = 0;
      log(c.id, `POST /connector/${c.id}/evse {evPlugged:false} → 200`, "text");
    },
    tapCard(c, tag) {
      const idTag = tag || "D7A4-" + (1000 + Math.floor(Math.random() * 8999));
      if (c.transactionId >= 0) { api.endSession(c); return; }
      c.idTag = idTag;
      c.authorizationStatus = "Accepted";
      c.transactionId = ++state.txSeq;
      c.evseReady = c.evPlugged;
      log(c.id, `POST /connector/${c.id}/transaction {idTag:"${idTag}"} → 200 ACCEPTED · txn ${c.transactionId}`, "green");
    },
    endSession(c, silent) {
      if (c.transactionId < 0) return;
      if (!silent) log(c.id, `POST /connector/${c.id}/transaction {idTag:"${c.idTag}"} → 200 STOPPED · txn ${c.transactionId}`, "amber");
      c.transactionId = -1; c.authorizationStatus = "";
      c.evseReady = false; c.power = 0; c.current = 0; c.ramp = 0;
    },
    toggle(c, key) {
      c[key] = !c[key];
      log(c.id, `POST /connector/${c.id}/evse {${key}:${c[key]}} → 200`, "text");
    },
    fault(c) {
      c.faulted = !c.faulted;
      if (c.faulted) { api.endSession(c, true); c.power = 0; c.current = 0; c.ramp = 0; }
      log(c.id, c.faulted ? `CONNECTOR ${c.id} → StatusNotification Faulted` : `CONNECTOR ${c.id} → StatusNotification Available`, c.faulted ? "red" : "green");
    },

    tick() {
      state.connectors.forEach((c) => {
        const charging = derive(c) === "Charging";
        const target = charging ? c.maxPower : 0;
        c.ramp += (target - c.ramp) * (charging ? 0.28 : 0.55);
        const jitter = charging ? (Math.random() - 0.5) * c.maxPower * 0.012 : 0;
        c.power = Math.max(0, Math.round(c.ramp + jitter));
        c.voltage = 230.4 + (Math.random() - 0.5) * 1.6;
        c.current = Math.round((c.power / c.voltage / 3) * 10) / 10;
        c.energy += c.power / 3600;
        c.history.push(c.power);
        if (c.history.length > 60) c.history.shift();
      });
    },
  };

  window.OcppSim = api;
})();
