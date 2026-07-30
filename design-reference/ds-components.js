// components/core/Button.jsx
try { (() => {
const {
  useState
} = React;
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
function Button({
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
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    className: doClip ? "hud-clip" : undefined,
    style: {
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
    }
  }, children);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/CornerBracketCard.jsx
try { (() => {
const {
  useState
} = React;
const Bracket = ({
  pos,
  color
}) => {
  const s = {
    position: "absolute",
    width: "var(--bracket)",
    height: "var(--bracket)",
    pointerEvents: "none"
  };
  const b = `var(--bracket-w) solid ${color}`;
  const map = {
    tl: {
      top: -1,
      left: -1,
      borderTop: b,
      borderLeft: b
    },
    tr: {
      top: -1,
      right: -1,
      borderTop: b,
      borderRight: b
    },
    bl: {
      bottom: -1,
      left: -1,
      borderBottom: b,
      borderLeft: b
    },
    br: {
      bottom: -1,
      right: -1,
      borderBottom: b,
      borderRight: b
    }
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      ...s,
      ...map[pos]
    }
  });
};

/* HUD panel: flat surface + hairline; corner brackets when selected/focused */
function CornerBracketCard({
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
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClick,
    tabIndex: interactive ? 0 : undefined,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    className: clip ? "hud-clip" : undefined,
    style: {
      position: "relative",
      background: hover && interactive ? "var(--bg-2)" : "var(--bg-1)",
      border: `1px solid ${selected ? accent : "var(--hairline)"}`,
      boxShadow: selected ? `0 0 12px ${tone === "red" ? "rgba(228,87,76,0.16)" : "rgba(200,165,91,0.14)"}` : "var(--inner-sheen)",
      padding,
      cursor: interactive ? "pointer" : "default",
      transition: "background var(--dur-fast) var(--ease-hud), border-color var(--dur-fast) var(--ease-hud), box-shadow var(--dur-base) var(--ease-hud)",
      outline: "none",
      ...style
    }
  }, showBrackets ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Bracket, {
    pos: "tl",
    color: accent
  }), /*#__PURE__*/React.createElement(Bracket, {
    pos: "tr",
    color: accent
  }), /*#__PURE__*/React.createElement(Bracket, {
    pos: "bl",
    color: accent
  }), /*#__PURE__*/React.createElement(Bracket, {
    pos: "br",
    color: accent
  })) : null, children);
}
Object.assign(__ds_scope, { CornerBracketCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/CornerBracketCard.jsx", error: String((e && e.message) || e) }); }

// components/core/SectionLabel.jsx
try { (() => {
/* — SECTION LABEL : thin rule + uppercase mono micro-label above a section */
function SectionLabel({
  label,
  action,
  color,
  style
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      alignItems: "center",
      gap: "var(--sp-3)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--fs-micro)",
      textTransform: "uppercase",
      letterSpacing: "var(--ls-label)",
      color: color || "var(--text-2)",
      whiteSpace: "nowrap"
    }
  }, "— ", label), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      height: 1,
      background: "var(--hairline)"
    }
  }), action ? /*#__PURE__*/React.createElement("span", {
    style: {
      flexShrink: 0
    }
  }, action) : null);
}
Object.assign(__ds_scope, { SectionLabel });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/SectionLabel.jsx", error: String((e && e.message) || e) }); }

// components/core/TwoPartPrompt.jsx
try { (() => {
const {
  useState
} = React;
const TONES = {
  gold: {
    accent: "var(--gold)",
    dim: "var(--gold-dim)",
    on: "var(--bg-0)"
  },
  red: {
    accent: "var(--red)",
    dim: "var(--red-dim)",
    on: "var(--bg-0)"
  },
  ice: {
    accent: "var(--ice)",
    dim: "var(--ice-dim)",
    on: "var(--bg-0)"
  },
  green: {
    accent: "var(--green)",
    dim: "var(--green-dim)",
    on: "var(--bg-0)"
  }
};

/* Two-part command prompt: LABEL | ACTION (e.g. EMAIL 4211 | APPROVE ARCHIVE) */
function TwoPartPrompt({
  label,
  action,
  tone = "gold",
  filled = true,
  onClick,
  disabled,
  style
}) {
  const [hover, setHover] = useState(false);
  const t = TONES[tone] || TONES.gold;
  const mono = {
    fontFamily: "var(--font-mono)",
    fontSize: "var(--fs-micro)",
    textTransform: "uppercase",
    letterSpacing: "var(--ls-label)",
    padding: "6px 12px",
    whiteSpace: "nowrap"
  };
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    disabled: disabled,
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
    className: "hud-clip",
    style: {
      display: "inline-flex",
      alignItems: "stretch",
      padding: 0,
      background: "transparent",
      border: `1px solid ${t.accent}`,
      cursor: disabled ? "not-allowed" : "pointer",
      opacity: disabled ? 0.4 : 1,
      transition: "all var(--dur-fast) var(--ease-hud)",
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      ...mono,
      color: t.accent,
      background: hover && !disabled ? t.dim : "transparent",
      borderRight: `1px solid ${t.accent}`,
      transition: "background var(--dur-fast) var(--ease-hud)"
    }
  }, label), /*#__PURE__*/React.createElement("span", {
    style: {
      ...mono,
      color: filled ? t.on : t.accent,
      background: filled ? t.accent : hover && !disabled ? t.dim : "transparent",
      fontWeight: "var(--fw-semibold)",
      transition: "background var(--dur-fast) var(--ease-hud)"
    }
  }, action));
}
Object.assign(__ds_scope, { TwoPartPrompt });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/TwoPartPrompt.jsx", error: String((e && e.message) || e) }); }

// components/indicators/Chip.jsx
try { (() => {
const CATS = {
  URGENT: "red",
  PERSONAL: "ice",
  WORK: "gold",
  NEWSLETTER: "text",
  TRANSACTIONAL: "green",
  SPAM: "text",
  PENDING: "amber"
};
const TONE = {
  red: ["var(--red)", "var(--red-dim)"],
  ice: ["var(--ice)", "var(--ice-dim)"],
  gold: ["var(--gold)", "var(--gold-dim)"],
  green: ["var(--green)", "var(--green-dim)"],
  amber: ["var(--amber)", "var(--amber-dim)"],
  text: ["var(--text-2)", "rgba(255,255,255,0.05)"]
};

/* Category chip: uppercase mono, tinted hairline capsule (square) */
function Chip({
  label,
  tone,
  children,
  style
}) {
  const key = tone || CATS[label] || "text";
  const [fg, bg] = TONE[key] || TONE.text;
  return /*#__PURE__*/React.createElement("span", {
    style: {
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
    }
  }, children || label);
}
Object.assign(__ds_scope, { Chip });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/indicators/Chip.jsx", error: String((e && e.message) || e) }); }

// components/indicators/ConnectionDot.jsx
try { (() => {
/* Connection health dot for a provider (Gmail, Teams, Whoop, …). */
function ConnectionDot({
  label,
  status = "ok",
  style
}) {
  const color = status === "error" ? "var(--red)" : status === "warn" ? "var(--amber)" : status === "off" ? "var(--text-3)" : "var(--green)";
  return /*#__PURE__*/React.createElement("span", {
    title: label,
    style: {
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: "50%",
      background: color,
      boxShadow: status === "off" ? "none" : `0 0 5px ${color}`
    }
  }), label ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--fs-micro)",
      textTransform: "uppercase",
      letterSpacing: "0.08em",
      color: "var(--text-2)"
    }
  }, label) : null);
}
Object.assign(__ds_scope, { ConnectionDot });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/indicators/ConnectionDot.jsx", error: String((e && e.message) || e) }); }

// components/indicators/MonoStat.jsx
try { (() => {
/* Mono readout of a key metric: big tabular figure + micro-label. */
function MonoStat({
  value,
  label,
  unit,
  tone = "gold",
  size = "md",
  align = "left",
  style
}) {
  const color = {
    gold: "var(--gold)",
    ice: "var(--ice)",
    red: "var(--red)",
    amber: "var(--amber)",
    green: "var(--green)",
    text: "var(--text-1)"
  }[tone] || "var(--gold)";
  const fs = size === "lg" ? "var(--fs-metric)" : size === "sm" ? "var(--fs-lead)" : "var(--fs-hero)";
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: "flex",
      flexDirection: "column",
      gap: 3,
      alignItems: align === "right" ? "flex-end" : "flex-start",
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontVariantNumeric: "tabular-nums",
      fontSize: fs,
      lineHeight: 1,
      color,
      fontWeight: "var(--fw-medium)"
    }
  }, value, unit ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: "0.5em",
      color: "var(--text-2)",
      marginLeft: 3
    }
  }, unit) : null), label ? /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: "var(--font-mono)",
      fontSize: "var(--fs-micro)",
      textTransform: "uppercase",
      letterSpacing: "var(--ls-label)",
      color: "var(--text-2)"
    }
  }, label) : null);
}
Object.assign(__ds_scope, { MonoStat });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/indicators/MonoStat.jsx", error: String((e && e.message) || e) }); }

// components/indicators/StatusPill.jsx
try { (() => {
const TONES = {
  ONLINE: ["var(--green)", "var(--green-dim)"],
  EXECUTED: ["var(--green)", "var(--green-dim)"],
  HEALTHY: ["var(--green)", "var(--green-dim)"],
  OFFLINE: ["var(--text-2)", "rgba(255,255,255,0.05)"],
  PENDING: ["var(--amber)", "var(--amber-dim)"],
  PROPOSED: ["var(--amber)", "var(--amber-dim)"],
  ERROR: ["var(--red)", "var(--red-dim)"],
  URGENT: ["var(--red)", "var(--red-dim)"],
  REJECTED: ["var(--red)", "var(--red-dim)"],
  APPROVED: ["var(--gold)", "var(--gold-dim)"]
};

/* Status pill: dot + uppercase mono label. Live device / action state. */
function StatusPill({
  status,
  tone,
  dot = true,
  style
}) {
  const key = (status || "").toUpperCase();
  const [fg, bg] = TONES[tone ? tone.toUpperCase() : key] || ["var(--text-2)", "rgba(255,255,255,0.05)"];
  return /*#__PURE__*/React.createElement("span", {
    style: {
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
    }
  }, dot ? /*#__PURE__*/React.createElement("span", {
    style: {
      width: 6,
      height: 6,
      borderRadius: "50%",
      background: fg,
      boxShadow: `0 0 5px ${fg}`
    }
  }) : null, status);
}
Object.assign(__ds_scope, { StatusPill });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/indicators/StatusPill.jsx", error: String((e && e.message) || e) }); }

