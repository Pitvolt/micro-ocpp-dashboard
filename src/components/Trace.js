import { h } from "preact";
import { MONO, SectionLabel } from "./ds.js";

export function Trace({ log }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
      <SectionLabel label="WIRE TRACE" action={<span style={{ ...MONO, fontSize: 11, color: "var(--text-3)" }}>{String(log.length).padStart(2, "0")} EVENTS</span>} />
      <div className="trace" style={{ maxHeight: 150, overflowY: "auto", background: "var(--bg-inset)", border: "1px solid var(--hairline)", padding: "var(--sp-3)", display: "flex", flexDirection: "column", gap: 5 }}>
        {log.length === 0 && <span style={{ ...MONO, fontSize: 11, color: "var(--text-3)" }}>&gt; IDLE · AWAITING OPERATOR INPUT</span>}
        {log.map((l, i) => (
          <div key={i} className="trace-row" style={{ ...MONO, fontSize: 11, display: "flex", gap: 12, color: "var(--text-2)" }}>
            <span style={{ color: "var(--text-3)" }}>{l.t}</span>
            <span style={{ color: "var(--ice)", width: 22, flexShrink: 0 }}>{l.cid ? "C" + l.cid : "SYS"}</span>
            <span className="trace-line" style={{ color: `var(--${l.tone === "text" ? "text-2" : l.tone})` }}>{l.line}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
