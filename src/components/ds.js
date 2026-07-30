import { h, Fragment } from "preact";
import { useState } from "preact/hooks";

// ─── Shared style objects ─────────────────────────────────────────────────────
export const LABEL = { fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", textTransform: "uppercase", letterSpacing: "var(--ls-label)", color: "var(--text-2)" };
export const MONO = { fontFamily: "var(--font-mono)", fontVariantNumeric: "tabular-nums" };

// ─── Button ───────────────────────────────────────────────────────────────────
const VARIANTS = {
  primary: {
    base: {
      background: "var(--gold)",
      color: "var(--bg-0)",
      border: "1px solid var(--gold)"
    },
    hover: {
      background: "var(--gold-bright)",
      borderColor: "var(--gold-bright)"
    }
  },
  outline: {
    base: {
      background: "transparent",
      color: "var(--gold)",
      border: "1px solid var(--gold)"
    },
    hover: {
      background: "var(--gold-dim)"
    }
  },
  danger: {
    base: {
      background: "transparent",
      color: "var(--red)",
      border: "1px solid var(--red)"
    },
    hover: {
      background: "var(--red-dim)"
    }
  },
  ghost: {
    base: {
      background: "transparent",
      color: "var(--text-2)",
      border: "1px solid transparent"
    },
    hover: {
      color: "var(--text-1)",
      borderColor: "var(--hairline)"
    }
  }
};

/* HUD button: uppercase mono label, square, clipped top-right corner on primary */
export function Button({
  variant = "primary",
  size = "md",
  clip,
  children,
  disabled,
  onClick,
  style
}) {
  const [hover, setHover] = useState(false);
  const v = VARIANTS[variant] || VARIANTS.primary;
  const doClip = clip !== undefined ? clip : variant === "primary";
  const pad = size === "sm" ? "5px 12px" : "8px 18px";
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={doClip ? "hud-clip" : undefined}
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: size === "sm" ? "var(--fs-micro)" : "var(--fs-caption)",
        textTransform: "uppercase",
        letterSpacing: "var(--ls-label)",
        padding: pad,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "all var(--dur-fast) var(--ease-hud)",
        ...v.base,
        ...(hover && !disabled ? v.hover : null),
        ...style
      }}
    >
      {children}
    </button>
  );
}

// ─── CornerBracketCard ────────────────────────────────────────────────────────
const Bracket = ({ pos, color }) => {
  const s = {
    position: "absolute",
    width: "var(--bracket)",
    height: "var(--bracket)",
    pointerEvents: "none"
  };
  const b = `var(--bracket-w) solid ${color}`;
  const map = {
    tl: { top: -1, left: -1, borderTop: b, borderLeft: b },
    tr: { top: -1, right: -1, borderTop: b, borderRight: b },
    bl: { bottom: -1, left: -1, borderBottom: b, borderLeft: b },
    br: { bottom: -1, right: -1, borderBottom: b, borderRight: b }
  };
  return <span style={{ ...s, ...map[pos] }} />;
};

/* HUD panel: flat surface + hairline; corner brackets when selected/focused */
export function CornerBracketCard({
  selected,
  tone = "gold",
  clip,
  interactive,
  onClick,
  padding = "var(--sp-4)",
  children,
  style
}) {
  const [hover, setHover] = useState(false);
  const accent = tone === "red" ? "var(--red)" : tone === "ice" ? "var(--ice)" : tone === "green" ? "var(--green)" : "var(--gold)";
  const showBrackets = selected || interactive && hover;
  return (
    <div
      onClick={onClick}
      tabIndex={interactive ? 0 : undefined}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className={clip ? "hud-clip" : undefined}
      style={{
        position: "relative",
        background: hover && interactive ? "var(--bg-2)" : "var(--bg-1)",
        border: `1px solid ${selected ? accent : "var(--hairline)"}`,
        boxShadow: selected ? `0 0 12px ${tone === "red" ? "rgba(228,87,76,0.16)" : "rgba(200,165,91,0.14)"}` : "var(--inner-sheen)",
        padding,
        cursor: interactive ? "pointer" : "default",
        transition: "background var(--dur-fast) var(--ease-hud), border-color var(--dur-fast) var(--ease-hud), box-shadow var(--dur-base) var(--ease-hud)",
        outline: "none",
        ...style
      }}
    >
      {showBrackets ? (
        <Fragment>
          <Bracket pos="tl" color={accent} />
          <Bracket pos="tr" color={accent} />
          <Bracket pos="bl" color={accent} />
          <Bracket pos="br" color={accent} />
        </Fragment>
      ) : null}
      {children}
    </div>
  );
}

// ─── SectionLabel ─────────────────────────────────────────────────────────────
/* — SECTION LABEL : thin rule + uppercase mono micro-label above a section */
export function SectionLabel({ label, action, color, style }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--sp-3)", ...style }}>
      <span style={{
        fontFamily: "var(--font-mono)",
        fontSize: "var(--fs-micro)",
        textTransform: "uppercase",
        letterSpacing: "var(--ls-label)",
        color: color || "var(--text-2)",
        whiteSpace: "nowrap"
      }}>
        {"— "}{label}
      </span>
      <span style={{ flex: 1, height: 1, background: "var(--hairline)" }} />
      {action ? <span style={{ flexShrink: 0 }}>{action}</span> : null}
    </div>
  );
}

// ─── TwoPartPrompt ────────────────────────────────────────────────────────────
const TONES_PROMPT = {
  gold: { accent: "var(--gold)", dim: "var(--gold-dim)", on: "var(--bg-0)" },
  red:  { accent: "var(--red)",  dim: "var(--red-dim)",  on: "var(--bg-0)" },
  ice:  { accent: "var(--ice)",  dim: "var(--ice-dim)",  on: "var(--bg-0)" },
  green:{ accent: "var(--green)",dim: "var(--green-dim)",on: "var(--bg-0)" }
};

/* Two-part command prompt: LABEL | ACTION (e.g. EMAIL 4211 | APPROVE ARCHIVE) */
export function TwoPartPrompt({
  label,
  action,
  tone = "gold",
  filled = true,
  onClick,
  disabled,
  style
}) {
  const [hover, setHover] = useState(false);
  const t = TONES_PROMPT[tone] || TONES_PROMPT.gold;
  const mono = {
    fontFamily: "var(--font-mono)",
    fontSize: "var(--fs-micro)",
    textTransform: "uppercase",
    letterSpacing: "var(--ls-label)",
    padding: "6px 12px",
    whiteSpace: "nowrap"
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="hud-clip"
      style={{
        display: "inline-flex",
        alignItems: "stretch",
        padding: 0,
        background: "transparent",
        border: `1px solid ${t.accent}`,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.4 : 1,
        transition: "all var(--dur-fast) var(--ease-hud)",
        ...style
      }}
    >
      <span style={{
        ...mono,
        color: t.accent,
        background: hover && !disabled ? t.dim : "transparent",
        borderRight: `1px solid ${t.accent}`,
        transition: "background var(--dur-fast) var(--ease-hud)"
      }}>
        {label}
      </span>
      <span style={{
        ...mono,
        color: filled ? t.on : t.accent,
        background: filled ? t.accent : hover && !disabled ? t.dim : "transparent",
        fontWeight: "var(--fw-semibold)",
        transition: "background var(--dur-fast) var(--ease-hud)"
      }}>
        {action}
      </span>
    </button>
  );
}

// ─── Chip ─────────────────────────────────────────────────────────────────────
const CATS = {
  URGENT: "red",
  PERSONAL: "ice",
  WORK: "gold",
  NEWSLETTER: "text",
  TRANSACTIONAL: "green",
  SPAM: "text",
  PENDING: "amber"
};
const TONE_CHIP = {
  red:   ["var(--red)",    "var(--red-dim)"],
  ice:   ["var(--ice)",    "var(--ice-dim)"],
  gold:  ["var(--gold)",   "var(--gold-dim)"],
  green: ["var(--green)",  "var(--green-dim)"],
  amber: ["var(--amber)",  "var(--amber-dim)"],
  text:  ["var(--text-2)", "rgba(255,255,255,0.05)"]
};

/* Category chip: uppercase mono, tinted hairline capsule (square) */
export function Chip({ label, tone, children, style }) {
  const key = tone || CATS[label] || "text";
  const [fg, bg] = TONE_CHIP[key] || TONE_CHIP.text;
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--sp-1)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--fs-micro)",
      textTransform: "uppercase",
      letterSpacing: "var(--ls-label)",
      color: fg,
      background: bg,
      border: `1px solid ${fg}`,
      padding: "2px 7px",
      lineHeight: 1.4,
      ...style
    }}>
      {children || label}
    </span>
  );
}

// ─── ConnectionDot ────────────────────────────────────────────────────────────
/* Connection health dot for a provider (Gmail, Teams, Whoop, …). */
export function ConnectionDot({ label, status = "ok", style }) {
  const color = status === "error" ? "var(--red)" : status === "warn" ? "var(--amber)" : status === "off" ? "var(--text-3)" : "var(--green)";
  return (
    <span title={label} style={{ display: "inline-flex", alignItems: "center", gap: 5, ...style }}>
      <span style={{
        width: 6,
        height: 6,
        borderRadius: "50%",
        background: color,
        boxShadow: status === "off" ? "none" : `0 0 5px ${color}`
      }} />
      {label ? (
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-micro)",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "var(--text-2)"
        }}>
          {label}
        </span>
      ) : null}
    </span>
  );
}

// ─── MonoStat ─────────────────────────────────────────────────────────────────
/* Mono readout of a key metric: big tabular figure + micro-label. */
export function MonoStat({ value, label, unit, tone = "gold", size = "md", align = "left", style }) {
  const color = {
    gold:  "var(--gold)",
    ice:   "var(--ice)",
    red:   "var(--red)",
    amber: "var(--amber)",
    green: "var(--green)",
    text:  "var(--text-1)"
  }[tone] || "var(--gold)";
  const fs = size === "lg" ? "var(--fs-metric)" : size === "sm" ? "var(--fs-lead)" : "var(--fs-hero)";
  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      gap: 3,
      alignItems: align === "right" ? "flex-end" : "flex-start",
      ...style
    }}>
      <span style={{
        fontFamily: "var(--font-mono)",
        fontVariantNumeric: "tabular-nums",
        fontSize: fs,
        lineHeight: 1,
        color,
        fontWeight: "var(--fw-medium)"
      }}>
        {value}
        {unit ? <span style={{ fontSize: "0.5em", color: "var(--text-2)", marginLeft: 3 }}>{unit}</span> : null}
      </span>
      {label ? (
        <span style={{
          fontFamily: "var(--font-mono)",
          fontSize: "var(--fs-micro)",
          textTransform: "uppercase",
          letterSpacing: "var(--ls-label)",
          color: "var(--text-2)"
        }}>
          {label}
        </span>
      ) : null}
    </div>
  );
}

// ─── StatusPill ───────────────────────────────────────────────────────────────
const TONES_PILL = {
  ONLINE:      ["var(--green)",  "var(--green-dim)"],
  EXECUTED:    ["var(--green)",  "var(--green-dim)"],
  HEALTHY:     ["var(--green)",  "var(--green-dim)"],
  OFFLINE:     ["var(--text-2)", "rgba(255,255,255,0.05)"],
  PENDING:     ["var(--amber)",  "var(--amber-dim)"],
  PROPOSED:    ["var(--amber)",  "var(--amber-dim)"],
  ERROR:       ["var(--red)",    "var(--red-dim)"],
  URGENT:      ["var(--red)",    "var(--red-dim)"],
  REJECTED:    ["var(--red)",    "var(--red-dim)"],
  APPROVED:    ["var(--gold)",   "var(--gold-dim)"],
  INFO:        ["var(--ice)",    "var(--ice-dim)"]
};

/* Status pill: dot + uppercase mono label. Live device / action state. */
export function StatusPill({ status, tone, dot = true, style }) {
  const key = (status || "").toUpperCase();
  const [fg, bg] = TONES_PILL[tone ? tone.toUpperCase() : key] || ["var(--text-2)", "rgba(255,255,255,0.05)"];
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: "var(--sp-2)",
      fontFamily: "var(--font-mono)",
      fontSize: "var(--fs-micro)",
      textTransform: "uppercase",
      letterSpacing: "var(--ls-label)",
      color: fg,
      background: bg,
      border: `1px solid ${fg}`,
      padding: "2px 8px 2px 7px",
      ...style
    }}>
      {dot ? (
        <span style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: fg,
          boxShadow: `0 0 5px ${fg}`
        }} />
      ) : null}
      {status}
    </span>
  );
}

// ─── Spark ────────────────────────────────────────────────────────────────────
export function Spark({ data, max }) {
  const w = 100, h2 = 30;
  const peak = Math.max(max * 0.25, ...data) || 1;
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * w},${h2 - (v / peak) * h2}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h2}`} preserveAspectRatio="none" style={{ width: "100%", height: 44, display: "block" }}>
      <polyline points={`0,${h2} ${pts} ${w},${h2}`} fill="var(--gold-dim)" stroke="none" />
      <polyline points={pts} fill="none" stroke="var(--gold)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
