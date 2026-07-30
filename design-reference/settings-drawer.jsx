// Backend / station settings drawer — slides in from the right edge.
(function () {
const { SectionLabel, Button, Chip, ConnectionDot } = window.AlfredDesignSystem_a2f879;
const S = window.OcppSim;
const { label, mono } = window.OcppUI;
const field = { ...mono, width: "100%", fontSize: 12, padding: "8px 10px", color: "var(--text-1)", background: "var(--bg-inset)", border: "1px solid var(--hairline)", boxSizing: "border-box" };

function Field({ name, hint, value, onChange, rows }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={label}>{name}</span>
      {rows
        ? <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} style={{ ...field, resize: "vertical", lineHeight: 1.5 }} />
        : <input value={value} onChange={(e) => onChange(e.target.value)} style={field} />}
      {hint && <span style={{ ...mono, fontSize: 10, color: "var(--text-3)" }}>{hint}</span>}
    </label>
  );
}

function SettingsDrawer({ open, onClose, bump }) {
  const b = S.state.backend;
  const [form, setForm] = React.useState(b);
  const [cert, setCert] = React.useState("-----BEGIN CERTIFICATE-----\nMIIDdzCCAl+gAwIBAgIEAgAAuTANBgkqhkiG9w0BAQUFADBaMQswCQYDVQQGEwJJ\n-----END CERTIFICATE-----");
  const [saved, setSaved] = React.useState(false);
  React.useEffect(() => { if (open) { setForm(S.state.backend); setSaved(false); } }, [open]);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const save = () => {
    S.state.backend = { ...form, pingInterval: +form.pingInterval || 30, reconnectInterval: +form.reconnectInterval || 10 };
    S.log(0, `POST /api/websocket {chargeBoxId:"${form.chargeBoxId}"} → 200 · RECONNECTING`, "gold");
    setSaved(true); bump();
  };
  return (
    <>
      <div onClick={onClose} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.6)", opacity: open ? 1 : 0, pointerEvents: open ? "auto" : "none", transition: "opacity var(--dur-fast) var(--ease-hud)", zIndex: 40 }}></div>
      <aside style={{ position: "fixed", top: 0, right: 0, bottom: 0, width: 420, maxWidth: "92vw", zIndex: 41, background: "var(--bg-1)", borderLeft: "1px solid var(--hairline-strong)", transform: open ? "translateX(0)" : "translateX(100%)", transition: "transform var(--dur-med, 220ms) var(--ease-hud)", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--sp-4)", borderBottom: "1px solid var(--hairline)" }}>
          <span className="hud-display hud-decode" style={{ fontSize: 13, color: "var(--text-1)" }}>STATION SETUP</span>
          <button onClick={onClose} style={{ ...label, cursor: "pointer", background: "transparent", border: "1px solid var(--hairline)", color: "var(--text-2)", padding: "4px 9px" }}>CLOSE</button>
        </div>
        <div style={{ flex: 1, overflowY: "auto", padding: "var(--sp-4)", display: "flex", flexDirection: "column", gap: "var(--sp-5)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            <SectionLabel label="BACKEND LINK" action={<ConnectionDot label="CSMS" status={S.state.link === "ok" ? "ok" : "error"} />} />
            <Field name="BACKEND SERVER" hint="WEBSOCKET ENDPOINT OF THE CENTRAL SYSTEM" value={form.backendUrl} onChange={set("backendUrl")} />
            <Field name="STATION ID" hint="IDENTITY THIS CHARGER REPORTS" value={form.chargeBoxId} onChange={set("chargeBoxId")} />
            <Field name="AUTH KEY" hint="LEAVE BLANK FOR UNAUTHENTICATED LINKS" value={form.authorizationKey} onChange={set("authorizationKey")} />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-3)" }}>
              <Field name="PING (S)" value={form.pingInterval} onChange={set("pingInterval")} />
              <Field name="RECONNECT (S)" value={form.reconnectInterval} onChange={set("reconnectInterval")} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            <SectionLabel label="TRUSTED CERTIFICATE" action={<Chip label="REAL" tone="green" />} />
            <Field name="CA CERTIFICATE" hint="PEM, POSTED TO THE SIMULATOR ON SAVE" value={cert} onChange={setCert} rows={5} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            <SectionLabel label="DIAGNOSTICS" />
            <button onClick={() => { S.state.link = S.state.link === "ok" ? "down" : "ok"; S.log(0, S.state.link === "ok" ? "LINK RESTORED · POLLING RESUMED" : "POLL FAILED · GET /connectors TIMEOUT", S.state.link === "ok" ? "green" : "red"); bump(); }}
                style={{ ...label, cursor: "pointer", textAlign: "left", padding: "8px 10px", background: "transparent", border: "1px solid var(--hairline)", color: S.state.link === "ok" ? "var(--text-2)" : "var(--red)" }}>
              {S.state.link === "ok" ? "SIMULATE LINK LOSS" : "RESTORE LINK"}
            </button>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)", padding: "var(--sp-4)", borderTop: "1px solid var(--hairline)" }}>
          <Button clip onClick={save}>SAVE &amp; RECONNECT</Button>
          {saved && <span style={{ ...mono, fontSize: 11, color: "var(--green)" }}>WRITTEN · {S.stamp()}</span>}
        </div>
      </aside>
    </>
  );
}

window.OcppSettingsDrawer = SettingsDrawer;
})();
