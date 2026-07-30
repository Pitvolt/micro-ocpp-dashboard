// OCPP simulator cockpit — connector bays, live telemetry, scenario verbs.
(function () {
const { CornerBracketCard, SectionLabel, Button, StatusPill, MonoStat, Chip, TwoPartPrompt } = window.AlfredDesignSystem_a2f879;
const S = window.OcppSim;
const label = { fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", textTransform: "uppercase", letterSpacing: "var(--ls-label)", color: "var(--text-2)" };
const mono = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };
const PILL_TONE = { text: "OFFLINE", green: "ONLINE", amber: "PENDING", red: "ERROR", ice: "APPROVED" };

function Spark({ data, max }) {
  const w = 100, h = 30;
  const peak = Math.max(max * 0.25, ...data) || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h - (v / peak) * h}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none" style={{ width: "100%", height: 44, display: "block" }}>
      <polyline points={`0,${h} ${pts} ${w},${h}`} fill="var(--gold-dim)" stroke="none" />
      <polyline points={pts} fill="none" stroke="var(--gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

function FlowScene({ status, plugged }) {
  const charging = status === "Charging";
  const paused = status === "SuspendedEV" || status === "SuspendedEVSE";
  const wire = charging ? "var(--gold)" : paused ? "var(--amber)" : plugged ? "var(--ice)" : "var(--hairline-strong)";
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)", padding: "var(--sp-4) var(--sp-3)", background: "var(--bg-inset)", border: "1px solid var(--hairline)" }}>
      <i className="ri-charging-pile-2-line" style={{ fontSize: 34, color: status === "Faulted" ? "var(--red)" : "var(--text-1)" }}></i>
      <div style={{ flex: 1, display: "flex", gap: 3, alignItems: "center" }}>
        {Array.from({ length: 16 }).map((_, i) => (
          <span key={i} className={charging ? "flow-bar" : ""} style={{ flex: 1, height: 3, background: plugged || charging ? wire : "var(--hairline)", opacity: plugged ? 1 : 0.5, animationDelay: `${i * 60}ms` }}></span>
        ))}
      </div>
      <i className="ri-car-line" style={{ fontSize: 34, color: plugged ? "var(--text-1)" : "var(--text-3)", opacity: plugged ? 1 : 0.55 }}></i>
    </div>
  );
}

function Toggle({ on, name, onClick }) {
  return (
    <button onClick={onClick} style={{ ...label, display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", cursor: "pointer", background: on ? "var(--gold-dim)" : "transparent", border: `1px solid ${on ? "var(--gold)" : "var(--hairline)"}`, color: on ? "var(--gold)" : "var(--text-2)" }}>
      <span style={{ width: 6, height: 6, background: on ? "var(--gold)" : "var(--text-3)", boxShadow: on ? "var(--glow-gold)" : "none" }}></span>
      {name}
    </button>
  );
}

function Bay({ c, bump }) {
  const [adv, setAdv] = React.useState(false);
  const [tag, setTag] = React.useState("D7A4-1180");
  const status = S.status(c);
  const [text, tone] = S.label(c);
  const charging = status === "Charging";
  const act = (fn) => { fn(); bump(); };
  return (
    <CornerBracketCard selected={charging} clip tone={charging ? "gold" : "ice"} style={{ display: "flex", flexDirection: "column", gap: "var(--sp-4)" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <span className="hud-display" style={{ fontSize: 13, color: "var(--text-1)" }}>CONNECTOR {String(c.id).padStart(2, "0")}</span>
          <span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>TYPE 2 · {(c.maxPower / 1000).toFixed(1)} KW LIMIT</span>
        </div>
        <StatusPill status={text} tone={PILL_TONE[tone]} />
      </div>

      <FlowScene status={status} plugged={c.evPlugged} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: "var(--sp-3)" }}>
        <MonoStat value={(c.power / 1000).toFixed(2)} unit="KW" label="POWER" tone={charging ? "gold" : "text"} size="sm" />
        <MonoStat value={(c.energy / 1000).toFixed(3)} unit="KWH" label="SESSION" tone="ice" size="sm" />
        <MonoStat value={c.current.toFixed(1)} unit="A" label="CURRENT" tone="text" size="sm" />
        <MonoStat value={c.voltage.toFixed(1)} unit="V" label="VOLTAGE" tone="text" size="sm" />
      </div>

      <div>
        <SectionLabel label="POWER · LAST 60 S" action={<span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>PEAK {(Math.max(...c.history) / 1000).toFixed(2)} KW</span>} />
        <Spark data={c.history} max={c.maxPower} />
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-2)" }}>
        {!c.evPlugged
          ? <TwoPartPrompt label={`BAY ${c.id}`} action="PLUG IN CAR" onClick={() => act(() => S.plugIn(c))} />
          : c.transactionId < 0
            ? <TwoPartPrompt label={`BAY ${c.id}`} action="TAP RFID CARD" onClick={() => act(() => S.tapCard(c, tag))} />
            : <TwoPartPrompt label={`TXN ${c.transactionId}`} action="STOP CHARGING" tone="amber" onClick={() => act(() => S.endSession(c))} />}
        {c.evPlugged && <Button variant="outline" size="sm" onClick={() => act(() => S.unplug(c))}>UNPLUG</Button>}
        <Button variant={c.faulted ? "danger" : "ghost"} size="sm" onClick={() => act(() => S.fault(c))}>{c.faulted ? "CLEAR FAULT" : "INJECT FAULT"}</Button>
        <Button variant="ghost" size="sm" onClick={() => setAdv(!adv)}>{adv ? "HIDE ADVANCED" : "ADVANCED"}</Button>
      </div>

      {adv && (
        <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)", padding: "var(--sp-3)", background: "var(--bg-inset)", border: "1px solid var(--hairline)" }}>
          <SectionLabel label="RAW EVSE STATE" action={<Chip label="ADVANCED" tone="ice" />} />
          <div style={{ display: "flex", gap: "var(--sp-2)", flexWrap: "wrap" }}>
            <Toggle name="EVPLUGGED" on={c.evPlugged} onClick={() => act(() => S.toggle(c, "evPlugged"))} />
            <Toggle name="EVREADY" on={c.evReady} onClick={() => act(() => S.toggle(c, "evReady"))} />
            <Toggle name="EVSEREADY" on={c.evseReady} onClick={() => act(() => S.toggle(c, "evseReady"))} />
          </div>
          <div style={{ display: "flex", gap: "var(--sp-2)", alignItems: "center" }}>
            <span style={label}>IDTAG</span>
            <input value={tag} onChange={(e) => setTag(e.target.value)} style={{ ...mono, flex: 1, fontSize: 12, padding: "6px 8px", color: "var(--text-1)", background: "var(--bg-0)", border: "1px solid var(--hairline)" }} />
            <Button variant="outline" size="sm" onClick={() => act(() => S.tapCard(c, tag))}>AUTHORISE</Button>
          </div>
          <div style={{ ...mono, fontSize: 11, color: "var(--text-3)", display: "flex", gap: 18, flexWrap: "wrap" }}>
            <span>CHARGEPOINTSTATUS <span style={{ color: "var(--ice)" }}>{status}</span></span>
            <span>TRANSACTIONID <span style={{ color: "var(--text-2)" }}>{c.transactionId}</span></span>
            <span>MAXCURRENT <span style={{ color: "var(--text-2)" }}>{c.maxCurrent} A</span></span>
          </div>
        </div>
      )}
    </CornerBracketCard>
  );
}

window.OcppBay = Bay;
window.OcppUI = { label, mono, PILL_TONE };
})();
