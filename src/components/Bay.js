import { h } from "preact";
import { useState } from "preact/hooks";
import {
  LABEL, MONO,
  CornerBracketCard, SectionLabel, Button,
  StatusPill, MonoStat, Chip, TwoPartPrompt, Spark
} from "./ds.js";
import { statusLabel, PILL_TONE, isActiveStatus } from "../lib/status.mjs";
import { kw, kwh, amps, volts } from "../lib/format.mjs";
import IEvseIcon from "./icons/IEvseIcon.svg";
import IEv from "./icons/IEv.svg";

function Toggle({ on, name, onClick }) {
  return (
    <button onClick={onClick} style={{ ...LABEL, display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", cursor: "pointer", background: on ? "var(--gold-dim)" : "transparent", border: `1px solid ${on ? "var(--gold)" : "var(--hairline)"}`, color: on ? "var(--gold)" : "var(--text-2)" }}>
      <span style={{ width: 6, height: 6, background: on ? "var(--gold)" : "var(--text-3)", boxShadow: on ? "var(--glow-gold)" : "none" }}></span>
      {name}
    </button>
  );
}

function FlowScene({ status, plugged }) {
  const charging = status === "Charging";
  const paused = status === "SuspendedEV" || status === "SuspendedEVSE";
  const wire = charging ? "var(--gold)" : paused ? "var(--amber)" : plugged ? "var(--ice)" : "var(--hairline-strong)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)", padding: "var(--sp-4) var(--sp-3)", background: "var(--bg-inset)", border: "1px solid var(--hairline)" }}>
      <span style={{ display: "flex" }}>
        <IEvseIcon width={34} height={34} style={{ color: status === "Faulted" ? "var(--red)" : "var(--text-1)" }} />
      </span>
      <div style={{ flex: 1, display: "flex", gap: 3, alignItems: "center" }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <span key={i} className={charging ? "flow-bar" : ""} style={{ flex: 1, height: 3, background: plugged || charging ? wire : "var(--hairline)", opacity: plugged ? 1 : 0.5, animationDelay: `${i * 60}ms` }}></span>
        ))}
      </div>
      <span style={{ display: "flex" }}>
        <IEv width={34} height={34} style={{ color: plugged ? "var(--text-1)" : "var(--text-3)", opacity: plugged ? 1 : 0.55 }} />
      </span>
    </div>
  );
}

export function Bay({ store, c }) {
  const [adv, setAdv] = useState(false);
  const [tag, setTag] = useState("D7A4-1180");
  const status = c.chargePointStatus;
  const [text, tone] = statusLabel(status);
  const charging = isActiveStatus(status);
  return (
    <CornerBracketCard selected={charging} clip tone={charging ? "gold" : "ice"} style={{ display: "flex", flexDirection: "column", gap: "var(--sp-4)" }}>
      <div className="bay-head" style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="bay-title" style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span className="hud-display" style={{ fontSize: 13, color: "var(--text-1)" }}>CONNECTOR {String(c.id).padStart(2, "0")}</span>
          <span style={{ ...MONO, fontSize: 11, color: "var(--text-3)" }}>TYPE 2 · {(c.maxPower / 1000).toFixed(1)} KW LIMIT</span>
        </div>
        <StatusPill status={text} tone={PILL_TONE[tone]} />
      </div>

      <FlowScene status={status} plugged={c.evPlugged} />

      <div className="bay-stats" style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "var(--sp-3)" }}>
        <MonoStat value={kw(c.power)} unit="KW" label="POWER" tone={charging ? "gold" : "text"} size="sm" />
        <MonoStat value={kwh(c.energy)} unit="KWH" label="ENERGY" tone="ice" size="sm" />
        <MonoStat value={amps(c.current)} unit="A" label="CURRENT" tone="text" size="sm" />
        <MonoStat value={volts(c.voltage)} unit="V" label="VOLTAGE" tone="text" size="sm" />
      </div>

      <div>
        <SectionLabel label="POWER · LAST 60 S" action={<span style={{ ...MONO, fontSize: 11, color: "var(--text-3)" }}>PEAK {kw(Math.max(...c.history))} KW</span>} />
        <Spark data={c.history} max={c.maxPower} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)" }}>
        {!c.evPlugged
          ? <TwoPartPrompt label={"BAY " + c.id} action="PLUG IN CAR" onClick={() => store.plugIn(c.id)} />
          : c.transactionId < 0
            ? <TwoPartPrompt label={"BAY " + c.id} action="TAP RFID CARD" onClick={() => store.tapCard(c.id, tag)} />
            : <TwoPartPrompt label={"TXN " + c.transactionId} action="STOP CHARGING" tone="amber" onClick={() => store.endSession(c.id)} />}
        {c.evPlugged && <Button variant="outline" size="sm" onClick={() => store.unplug(c.id)}>UNPLUG</Button>}
        <Button variant="ghost" size="sm" onClick={() => setAdv(!adv)}>{adv ? "HIDE ADVANCED" : "ADVANCED"}</Button>
      </div>

      {adv && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)", padding: "var(--sp-3)", background: "var(--bg-inset)", border: "1px solid var(--hairline)" }}>
          <SectionLabel label="RAW EVSE STATE" action={<Chip label="ADVANCED" tone="ice" />} />
          <div style={{ display: "flex", gap: "var(--sp-2)", flexWrap: "wrap" }}>
            <Toggle name="EVPLUGGED" on={c.evPlugged} onClick={() => store.toggle(c.id, "evPlugged")} />
            <Toggle name="EVSEPLUGGED" on={c.evsePlugged} onClick={() => store.toggle(c.id, "evsePlugged")} />
            <Toggle name="EVREADY" on={c.evReady} onClick={() => store.toggle(c.id, "evReady")} />
            <Toggle name="EVSEREADY" on={c.evseReady} onClick={() => store.toggle(c.id, "evseReady")} />
          </div>
          <div className="bay-idtag" style={{ display: "flex", gap: "var(--sp-2)", alignItems: "center" }}>
            <span style={LABEL}>IDTAG</span>
            <input value={tag} onInput={(e) => setTag(e.target.value)} style={{ ...MONO, flex: 1, fontSize: 12, padding: "6px 8px", color: "var(--text-1)", background: "var(--bg-0)", border: "1px solid var(--hairline)" }} />
            <Button variant="outline" size="sm" onClick={() => store.tapCard(c.id, tag)}>AUTHORISE</Button>
          </div>
          <div style={{ ...MONO, fontSize: 11, color: "var(--text-3)", display: "flex", gap: 18, flexWrap: "wrap" }}>
            <span>CHARGEPOINTSTATUS <span style={{ color: "var(--ice)" }}>{status || "—"}</span></span>
            <span>TRANSACTIONID <span style={{ color: "var(--text-2)" }}>{c.transactionId}</span></span>
            <span>MAXCURRENT <span style={{ color: "var(--text-2)" }}>{c.maxCurrent} A</span></span>
          </div>
        </div>
      )}
    </CornerBracketCard>
  );
}
