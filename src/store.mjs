import { stamp } from "./lib/format.mjs";

const HISTORY_LEN = 60;
const LOG_CAP = 60;

export function makeConnector(id) {
  return {
    id: String(id),
    evPlugged: false, evsePlugged: true, evReady: false, evseReady: false,
    chargePointStatus: "",
    transactionId: -1, idTag: "",
    energy: 0, power: 0, current: 0, voltage: 0,
    maxPower: 11000, maxCurrent: 16,
    history: new Array(HISTORY_LEN).fill(0),
  };
}

export class CockpitStore {
  constructor(api) {
    this.api = api;
    this.state = {
      connectors: [],
      backend: { backendUrl: "", chargeBoxId: "", authorizationKey: "", pingInterval: 0, reconnectInterval: 30 },
      link: "init",
      log: [],
    };
    this.listeners = new Set();
    this.polling = false;
  }

  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn); }
  emit() { for (const fn of this.listeners) fn(); }

  trace(cid, line, tone = "text") {
    this.state.log.unshift({ t: stamp(), cid, line, tone });
    if (this.state.log.length > LOG_CAP) this.state.log.length = LOG_CAP;
    this.emit();
  }

  connector(id) { return this.state.connectors.find((c) => c.id === String(id)); }

  markLink(ok) {
    const prev = this.state.link;
    const next = ok ? "ok" : "down";
    if (prev === next) return;
    this.state.link = next;
    if (next === "down") this.trace(0, "POLL FAILED · SIMULATOR UNREACHABLE", "red");
    else if (prev === "down") this.trace(0, "LINK RESTORED · POLLING RESUMED", "green");
    this.emit();
  }

  async init() {
    const ids = await this.api.get("/connectors");
    this.state.connectors = ids.map(makeConnector);
    try { await this.loadBackend(); } catch (e) { /* backend config panel shows blanks */ }
    this.emit();
  }

  async loadBackend() {
    const cfg = await this.api.get("/websocket");
    this.state.backend = { ...this.state.backend, ...cfg };
    this.emit();
  }

  async pollFast() {
    if (this.polling || this.state.connectors.length === 0) return;
    this.polling = true;
    try {
      await Promise.all(this.state.connectors.map(async (c) => {
        const [evse, meter, txn] = await Promise.all([
          this.api.get(`/connector/${c.id}/evse`),
          this.api.get(`/connector/${c.id}/meter`),
          this.api.get(`/connector/${c.id}/transaction`),
        ]);
        Object.assign(c, evse, meter, {
          idTag: txn.idTag || "",
          transactionId: typeof txn.transactionId === "number" ? txn.transactionId : -1,
        });
        c.history.push(c.power || 0);
        if (c.history.length > HISTORY_LEN) c.history.shift();
      }));
      this.markLink(true);
    } catch (e) {
      this.markLink(false);
    } finally {
      this.polling = false;
      this.emit();
    }
  }

  async pollSlow() {
    try {
      await Promise.all(this.state.connectors.map(async (c) => {
        const sc = await this.api.get(`/connector/${c.id}/smartcharging`);
        c.maxPower = sc.maxPower ?? c.maxPower;
        c.maxCurrent = sc.maxCurrent ?? c.maxCurrent;
      }));
      this.emit();
    } catch (e) { /* smartcharging is cosmetic; fast poll owns link state */ }
  }

  async postEvse(id, body) {
    const c = this.connector(id);
    try {
      const resp = await this.api.post(`/connector/${id}/evse`, body);
      Object.assign(c, resp);
      this.trace(id, `POST /connector/${id}/evse ${JSON.stringify(body)} → 200`, "ice");
    } catch (e) {
      this.trace(id, `POST /connector/${id}/evse FAILED`, "red");
    }
    this.emit();
  }

  // A docked gun is tethered. Fresh simulators start with both charger
  // flags off, and unplug clears readiness again. OCPP still gates power.
  connectTethered(id) {
    return this.postEvse(id, {
      evPlugged: true, evReady: true, evsePlugged: true, evseReady: true,
    });
  }

  plugIn(id) { return this.postEvse(id, { evPlugged: true, evReady: true }); }
  unplug(id) { return this.postEvse(id, { evPlugged: false, evReady: false, evseReady: false }); }
  toggle(id, key) {
    const c = this.connector(id);
    return this.postEvse(id, { [key]: !c[key] });
  }

  async tapCard(id, idTag) {
    const c = this.connector(id);
    try {
      const resp = await this.api.post(`/connector/${id}/transaction`, { idTag });
      c.idTag = resp.idTag ?? c.idTag;
      if (typeof resp.transactionId === "number") c.transactionId = resp.transactionId;
      this.trace(id, `POST /connector/${id}/transaction {idTag:"${idTag}"} → 200`, "green");
    } catch (e) {
      this.trace(id, `POST /connector/${id}/transaction FAILED`, "red");
    }
    this.emit();
  }

  endSession(id) {
    const c = this.connector(id);
    return this.tapCard(id, c.idTag);
  }

  async saveBackend(form) {
    const body = {
      backendUrl: form.backendUrl,
      chargeBoxId: form.chargeBoxId,
      authorizationKey: form.authorizationKey,
      pingInterval: parseInt(form.pingInterval, 10) || this.state.backend.pingInterval,
      reconnectInterval: parseInt(form.reconnectInterval, 10) || this.state.backend.reconnectInterval,
    };
    const resp = await this.api.post("/websocket", body);
    this.state.backend = { ...this.state.backend, ...resp };
    this.trace(0, `POST /api/websocket {chargeBoxId:"${body.chargeBoxId}"} → 200 · RECONNECTING`, "gold");
    this.emit();
  }

  async loadCert() {
    const resp = await this.api.get("/ca_cert");
    return resp.caCert || "";
  }

  async saveCert(pem) {
    await this.api.post("/ca_cert", { caCert: pem });
    this.trace(0, "POST /api/ca_cert → 200 · CERTIFICATE UPDATED", "gold");
    this.emit();
  }
}
