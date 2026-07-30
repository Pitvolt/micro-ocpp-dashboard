import { h, Fragment } from "preact";
import { useState, useEffect } from "preact/hooks";
import { SectionLabel, Button, Chip, ConnectionDot, LABEL, MONO } from "./ds.js";
import { stamp } from "../lib/format.mjs";

const field = { ...MONO, width: "100%", fontSize: 12, padding: "8px 10px", color: "var(--text-1)", background: "var(--bg-inset)", border: "1px solid var(--hairline)", boxSizing: "border-box" };

function Field({ name, hint, value, onInput, rows }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={LABEL}>{name}</span>
      {rows
        ? <textarea rows={rows} value={value} onInput={(e) => onInput(e.target.value)} style={{ ...field, resize: "vertical", lineHeight: 1.5 }} />
        : <input value={value} onInput={(e) => onInput(e.target.value)} style={field} />}
      {hint && <span style={{ ...MONO, fontSize: 10, color: "var(--text-3)" }}>{hint}</span>}
    </label>
  );
}

export function SettingsDrawer({ store, open, onClose }) {
  const [form, setForm] = useState({ ...store.state.backend });
  const [cert, setCert] = useState("");
  const [certDirty, setCertDirty] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setForm({ ...store.state.backend });
      setSaved(false);
      setSaveFailed(false);
      setCertDirty(false);
      setCert("");
      store.loadCert().then(setCert).catch(() => {});
    }
  }, [open]);

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const handleCertInput = (v) => {
    setCert(v);
    setCertDirty(true);
  };

  const save = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await store.saveBackend(form);
      if (certDirty) await store.saveCert(cert);
      setSaved(true);
      setCertDirty(false);
      setSaveFailed(false);
    } catch (_) {
      setSaveFailed(true);
      setSaved(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Fragment>
      <div
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,.6)",
          opacity: open ? 1 : 0,
          pointerEvents: open ? "auto" : "none",
          transition: "opacity var(--dur-fast) var(--ease-hud)",
          zIndex: 40
        }}
      />
      <aside style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: 420,
        maxWidth: "92vw",
        zIndex: 41,
        background: "var(--bg-1)",
        borderLeft: "1px solid var(--hairline-strong)",
        transform: open ? "translateX(0)" : "translateX(100%)",
        transition: "transform var(--dur-med, 220ms) var(--ease-hud)",
        display: "flex",
        flexDirection: "column"
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--sp-4)", borderBottom: "1px solid var(--hairline)" }}>
          <span className="hud-display hud-decode" style={{ fontSize: 13, color: "var(--text-1)" }}>STATION SETUP</span>
          <button onClick={onClose} style={{ ...LABEL, cursor: "pointer", background: "transparent", border: "1px solid var(--hairline)", color: "var(--text-2)", padding: "4px 9px" }}>CLOSE</button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "var(--sp-4)", display: "flex", flexDirection: "column", gap: "var(--sp-5)" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            <SectionLabel
              label="BACKEND LINK"
              action={<ConnectionDot label="CSMS" status={store.state.link === "ok" ? "ok" : "error"} />}
            />
            <Field
              name="BACKEND SERVER"
              hint="WEBSOCKET ENDPOINT OF THE CENTRAL SYSTEM"
              value={form.backendUrl}
              onInput={set("backendUrl")}
            />
            <Field
              name="STATION ID"
              hint="IDENTITY THIS CHARGER REPORTS"
              value={form.chargeBoxId}
              onInput={set("chargeBoxId")}
            />
            <Field
              name="AUTH KEY"
              hint="LEAVE BLANK FOR UNAUTHENTICATED LINKS"
              value={form.authorizationKey}
              onInput={set("authorizationKey")}
            />
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--sp-3)" }}>
              <Field name="PING (S)" value={form.pingInterval} onInput={set("pingInterval")} />
              <Field name="RECONNECT (S)" value={form.reconnectInterval} onInput={set("reconnectInterval")} />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            <SectionLabel
              label="TRUSTED CERTIFICATE"
              action={<Chip label="LIVE" tone="green" />}
            />
            <Field
              name="CA CERTIFICATE"
              hint="PEM, POSTED TO THE SIMULATOR ON SAVE"
              value={cert}
              onInput={handleCertInput}
              rows={5}
            />
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)", padding: "var(--sp-4)", borderTop: "1px solid var(--hairline)" }}>
          <Button clip onClick={save} disabled={saving}>SAVE &amp; RECONNECT</Button>
          {saved && <span style={{ ...MONO, fontSize: 11, color: "var(--green)" }}>WRITTEN · {stamp()}</span>}
          {saveFailed && <span style={{ ...MONO, fontSize: 11, color: "var(--red)" }}>SAVE FAILED</span>}
        </div>
      </aside>
    </Fragment>
  );
}
