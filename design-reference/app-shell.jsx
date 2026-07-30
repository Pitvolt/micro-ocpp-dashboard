<script src="77e7e4f7-dc52-47c3-b3f1-adea58c47a61"></script>
<script src="b25972a3-4c32-45eb-ad81-951d1335b114"></script>
<style>
html,body{height:100%}body{margin:0;background:var(--bg-0);overflow-x:hidden}#root{min-height:100vh}
a{color:var(--ice);text-decoration:none}a:hover{color:var(--gold)}
@keyframes flow{0%{opacity:.18}45%{opacity:1}100%{opacity:.18}}
.flow-bar{animation:flow 1.15s var(--ease-hud) infinite}
@keyframes livepulse{0%,100%{opacity:.35}50%{opacity:1}}
.live-dot{animation:livepulse 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.flow-bar,.live-dot{animation:none}}
@media (max-width:1000px){.strip-min{display:none!important}}
.trace::-webkit-scrollbar{width:8px}.trace::-webkit-scrollbar-thumb{background:var(--hairline-strong)}
</style>
</head>
<body>

<div id="root"></div>
<script type="text/babel" src="aad0eb96-91e1-4547-bc73-36ab4f91bf43" data-presets="react"></script>
<script type="text/babel" src="dce36987-53b7-4f31-a772-a6711f388abd" data-presets="react"></script>
<script type="text/babel" data-presets="react">
const { SectionLabel, MonoStat, ConnectionDot, Chip } = window.AlfredDesignSystem_a2f879;
const S = window.OcppSim;

function TopStrip({ onSettings, tick }) {
  const b = S.state.backend;
  const down = S.state.link !== "ok";
  const lab = { fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", textTransform: "uppercase", letterSpacing: "var(--ls-label)", color: "var(--text-2)" };
  const mono = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };
  return (
    <header style={{ minHeight: "var(--strip-h)", display: "flex", alignItems: "center", gap: "var(--sp-4)", padding: "0 var(--sp-4)", background: "var(--bg-1)", borderBottom: "1px solid var(--hairline)", position: "sticky", top: 0, zIndex: 20 }}>
      <span className="hud-display" style={{ fontSize: 12, color: "var(--text-1)", whiteSpace: "nowrap" }}>OCPP SIM<span style={{ color: "var(--gold)" }}>·</span></span>
      <span className="strip-min" style={{ ...lab, color: "var(--text-3)", whiteSpace: "nowrap" }}>OCPP 1.6J CHARGE POINT</span>
      <div className="strip-min" style={{ width: 1, height: 16, background: "var(--hairline)" }}></div>
      <span style={{ ...mono, fontSize: 11, color: down ? "var(--red)" : "var(--text-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{b.backendUrl}</span>
      <span style={{ ...mono, fontSize: 11, color: "var(--gold)", whiteSpace: "nowrap" }}>{b.chargeBoxId}</span>
      <div style={{ flex: 1 }}></div>
      <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-4)" }}>
        <ConnectionDot label="CSMS" status={down ? "error" : "ok"} />
        <span className="strip-min" style={{ display: "flex" }}><ConnectionDot label="METER" status="ok" /></span>
        <span style={{ display: "flex", alignItems: "center", gap: 6, ...lab, color: down ? "var(--red)" : "var(--ice)", whiteSpace: "nowrap" }}>
          <span className="live-dot" style={{ width: 6, height: 6, background: down ? "var(--red)" : "var(--ice)", boxShadow: down ? "var(--glow-red)" : "var(--glow-ice)" }}></span>
          {down ? "NO POLL" : "LIVE · 1S"}
        </span>
        <span className="strip-min" style={{ ...mono, fontSize: 11, color: "var(--text-2)" }}>{S.stamp()}</span>
        <button onClick={onSettings} style={{ ...lab, display: "flex", alignItems: "center", gap: 7, cursor: "pointer", background: "transparent", border: "1px solid var(--hairline)", color: "var(--text-2)", padding: "5px 10px" }}>
          <i className="ri-settings-3-line" style={{ fontSize: 13 }}></i>SETUP
        </button>
      </div>
    </header>
  );
}

function Trace({ log }) {
  const mono = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <SectionLabel label="WIRE TRACE" action={<span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>{String(log.length).padStart(2, "0")} EVENTS</span>} />
      <div className="trace" style={{ maxHeight: 150, overflowY: "auto", background: "var(--bg-inset)", border: "1px solid var(--hairline)", padding: "var(--sp-3)", display: "flex", flexDirection: "column", gap: 5 }}>
        {log.length === 0 && <span style={{ ...mono, fontSize: 11, color: "var(--text-3)" }}>&gt; IDLE · AWAITING OPERATOR INPUT</span>}
        {log.map((l, i) => (
          <div key={i} style={{ ...mono, fontSize: 11, display: "flex", gap: 12, color: "var(--text-2)" }}>
            <span style={{ color: "var(--text-3)" }}>{l.t}</span>
            <span style={{ color: "var(--ice)", width: 22, flexShrink: 0 }}>{l.cid ? "C" + l.cid : "SYS"}</span>
            <span style={{ color: `var(--${l.tone === "text" ? "text-2" : l.tone})` }}>{l.line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Cockpit() {
  const [, bump] = React.useReducer((n) => n + 1, 0);
  const [open, setOpen] = React.useState(false);
  React.useEffect(() => {
    const t = setInterval(() => { if (S.state.link === "ok") S.tick(); bump(); }, 1000);
    return () => clearInterval(t);
  }, []);
  const cs = S.state.connectors;
  const active = cs.filter((c) => S.status(c) === "Charging").length;
  const total = cs.reduce((a, c) => a + c.power, 0);
  const energy = cs.reduce((a, c) => a + c.energy, 0);
  const down = S.state.link !== "ok";
  const mono = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };
  return (
    <div className="hud-grid-bg" style={{ minHeight: "100vh", background: "var(--bg-0)" }}>
      <TopStrip onSettings={() => setOpen(true)} />
      {down && (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px var(--sp-4)", background: "var(--red-dim)", borderBottom: "1px solid var(--red)" }}>
          <i className="ri-alert-line" style={{ color: "var(--red)", fontSize: 14 }}></i>
          <span style={{ ...mono, fontSize: 11, color: "var(--red)", letterSpacing: "0.06em" }}>SIMULATOR UNREACHABLE · SHOWING LAST KNOWN STATE · RETRYING EVERY {S.state.backend.reconnectInterval}S</span>
        </div>
      )}
      <main style={{ display: "flex", flexDirection: "column", gap: "var(--sp-5)", padding: "var(--sp-5)", maxWidth: 1320, margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: "var(--sp-4)", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
            <h1 className="hud-display hud-decode" style={{ fontSize: 21, color: "var(--text-1)", margin: 0 }}>CHARGE BAYS</h1>
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", textTransform: "uppercase", letterSpacing: "var(--ls-label)", color: "var(--text-2)" }}>{String(cs.length).padStart(2, "0")} SIMULATED CONNECTORS</span>
            {active > 0 && <Chip label="LIVE SESSION" tone="green" />}
          </div>
          <div style={{ display: "flex", gap: "var(--sp-6)" }}>
            <MonoStat value={(total / 1000).toFixed(2)} unit="KW" label="SITE DRAW" tone={active ? "gold" : "text"} size="sm" />
            <MonoStat value={(energy / 1000).toFixed(2)} unit="KWH" label="DELIVERED" tone="ice" size="sm" />
            <MonoStat value={String(active).padStart(2, "0")} label="CHARGING" tone={active ? "green" : "text"} size="sm" />
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(min(440px,100%),1fr))", gap: "var(--sp-4)", alignItems: "start" }}>
          {cs.map((c) => <window.OcppBay key={c.id} c={c} bump={bump} />)}
        </div>
        <Trace log={S.state.log} />
      </main>
      <window.OcppSettingsDrawer open={open} onClose={() => setOpen(false)} bump={bump} />
    </div>
  );
}
ReactDOM.createRoot(document.getElementById("root")).render(<Cockpit />);
</script>


</body></html>