import { h } from "preact";
import { useEffect, useReducer, useState } from "preact/hooks";
import { Station } from "./Station";
import { TopStrip } from "./TopStrip";
import { Trace } from "./Trace";
import { Bay } from "./Bay";
import { SettingsDrawer } from "./SettingsDrawer";
import { MonoStat, Chip, LABEL, MONO } from "./ds";
import { isActiveStatus } from "../lib/status.mjs";
import { kw, pad2 } from "../lib/format.mjs";
import IForbidden from "./icons/IForbidden.svg";

export default function App({ store }) {
  const [, bump] = useReducer((n) => n + 1, 0);
  const [diagnostics, setDiagnostics] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const unsub = store.subscribe(bump);
    store.init().then(() => store.pollFast()).catch(() => store.markLink(false));
    const fast = setInterval(() => store.pollFast(), 1000);
    const slow = setInterval(() => store.pollSlow(), 5000);
    return () => { unsub(); clearInterval(fast); clearInterval(slow); };
  }, []);

  const cs = store.state.connectors;
  const down = store.state.link === "down";
  const active = cs.filter((c) => isActiveStatus(c.chargePointStatus)).length;
  const total = cs.reduce((a, c) => a + (c.power || 0), 0);
  const energy = cs.reduce((a, c) => a + (c.energy || 0), 0);

  if (!diagnostics) {
    return (
      <div>
        <Station store={store} total={total} energy={energy} active={active}
          onDiagnostics={() => setDiagnostics(true)} onSettings={() => setOpen(true)} />
        <SettingsDrawer store={store} open={open} onClose={() => setOpen(false)} />
      </div>
    );
  }

  return (
    <div className="hud-grid-bg" style={{ minHeight: "100vh", background: "var(--bg-0)" }}>
      <button className="back-to-station" onClick={() => setDiagnostics(false)}>← Back to charger</button>
      <TopStrip store={store} onSettings={() => setOpen(true)} />
      {down && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px var(--sp-4)", background: "var(--red-dim)", borderBottom: "1px solid var(--red)" }}>
          <IForbidden style={{ width: 14, height: 14 }} />
          <span style={{ ...MONO, fontSize: 11, color: "var(--red)", letterSpacing: "0.06em" }}>
            SIMULATOR UNREACHABLE · SHOWING LAST KNOWN STATE · RETRYING EVERY 1S
          </span>
        </div>
      )}
      <main className="app-main" style={{ display: "flex", flexDirection: "column", gap: "var(--sp-5)", padding: "var(--sp-5)", maxWidth: 1320, margin: "0 auto" }}>
        <div className="app-head" style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--sp-4)", flexWrap: "wrap" }}>
          <div className="app-title" style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <h1 className="hud-display hud-decode" style={{ fontSize: 21, color: "var(--text-1)", margin: 0 }}>CHARGE BAYS</h1>
            <span style={LABEL}>{pad2(cs.length)} SIMULATED CONNECTORS</span>
            {active > 0 && <Chip label="LIVE SESSION" tone="green" />}
          </div>
          <div className="app-stats" style={{ display: "flex", gap: "var(--sp-6)" }}>
            <MonoStat value={kw(total)} unit="KW" label="SITE DRAW" tone={active ? "gold" : "text"} size="sm" />
            <MonoStat value={(energy / 1000).toFixed(2)} unit="KWH" label="DELIVERED" tone="ice" size="sm" />
            <MonoStat value={pad2(active)} label="CHARGING" tone={active ? "green" : "text"} size="sm" />
          </div>
        </div>
        <div className="bay-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(440px,100%),1fr))", gap: "var(--sp-4)", alignItems: "start" }}>
          {cs.map((c) => <Bay key={c.id} store={store} c={c} />)}
        </div>
        <Trace log={store.state.log} />
      </main>
      <SettingsDrawer store={store} open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
