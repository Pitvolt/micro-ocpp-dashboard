import { h } from "preact";
import { LABEL, MONO, ConnectionDot } from "./ds.js";
import { stamp } from "../lib/format.mjs";
import IControls from "./icons/IControls.svg";

export function TopStrip({ store, onSettings }) {
  const b = store.state.backend;
  const down = store.state.link === "down";
  return (
    <header className="top-strip" style={{ minHeight: "var(--strip-h)", display: "flex", alignItems: "center", gap: "var(--sp-4)", padding: "0 var(--sp-4)", background: "var(--bg-1)", borderBottom: "1px solid var(--hairline)", position: "sticky", top: 0, zIndex: 20 }}>
      <span className="hud-display" style={{ fontSize: 12, color: "var(--text-1)", whiteSpace: "nowrap" }}>MICROOCPP SIM<span style={{ color: "var(--gold)" }}>·</span></span>
      <span className="strip-min" style={{ ...LABEL, color: "var(--text-3)", whiteSpace: "nowrap" }}>OCPP 1.6J CHARGE POINT</span>
      <div className="strip-min" style={{ width: 1, height: 16, background: "var(--hairline)" }}></div>
      <span className="top-url" style={{ ...MONO, fontSize: 11, color: down ? "var(--red)" : "var(--text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.backendUrl}</span>
      <span style={{ ...MONO, fontSize: 11, color: "var(--gold)", whiteSpace: "nowrap" }}>{b.chargeBoxId}</span>
      <div style={{ flex: 1 }}></div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-4)" }}>
        <ConnectionDot label="CSMS" status={down ? "error" : "ok"} />
        <span className="strip-min" style={{ display: "flex" }}><ConnectionDot label="METER" status={store.state.link === "ok" ? "ok" : "error"} /></span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, ...LABEL, color: down ? "var(--red)" : "var(--ice)", whiteSpace: "nowrap" }}>
          <span className="live-dot" style={{ width: 6, height: 6, background: down ? "var(--red)" : "var(--ice)", boxShadow: down ? "var(--glow-red)" : "var(--glow-ice)" }}></span>
          {down ? "NO POLL" : "LIVE · 1S"}
        </span>
        <span className="strip-min" style={{ ...MONO, fontSize: 11, color: "var(--text-2)" }}>{stamp()}</span>
        <button onClick={onSettings} style={{ ...LABEL, display: "flex", alignItems: "center", gap: 7, cursor: "pointer", background: "transparent", border: "1px solid var(--hairline)", color: "var(--text-2)", padding: "5px 10px" }}>
          <IControls width={13} height={13} />SETUP
        </button>
      </div>
    </header>
  );
}
