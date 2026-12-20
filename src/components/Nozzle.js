import { h, Fragment } from "preact";
import { useState, useRef } from "preact/hooks";
import { actionFor, atTarget, placement, portrait } from "../lib/charger.mjs";
import { pad2 } from "../lib/format.mjs";

const hints = {
  plug: "Drag to socket",
  authorize: "Connected",
  pending: "Connected",
  return: "Return plug",
  stop: "Connected",
  wait: "Standby",
};

export function Nozzle({ c, layout, right, disabled, run }) {
  const [pointer, setPointer] = useState(null);
  const drag = useRef(null);
  const mobile = layout === portrait;
  const action = actionFor(c);
  const locked = disabled || action === "stop" || action === "wait";
  const { left, top, path, facingCar } = placement(
    layout,
    c.evPlugged,
    pointer,
  );
  const charging = c.chargePointStatus === "Charging" && !disabled;
  const mirrored = (x, w) => (right ? layout.width - x - w : x);
  const color = ["#030303", "#252526", "#111113", "#ffe600"];
  const widths = mobile ? [18, 14, 10, 4] : [26, 21, 15, 5];
  function point(e) {
    const rect = e.currentTarget.parentElement.getBoundingClientRect();
    const scale = layout.width / rect.width;
    return [
      (right ? rect.right - e.clientX : e.clientX - rect.left) * scale,
      (e.clientY - rect.top) * scale,
    ];
  }
  function start(e) {
    if (locked || !e.isPrimary || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { id: e.pointerId, plugged: c.evPlugged };
  }
  function move(e) {
    if (drag.current?.id !== e.pointerId) return;
    const [x, y] = point(e);
    const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
    setPointer(
      mobile
        ? [clamp(x - 39, 64, 204), clamp(y - 38, 90, 325)]
        : [clamp(x - 62, 120, 525), clamp(y - 24, 160, 630)],
    );
  }
  function cancel() {
    drag.current = null;
    setPointer(null);
  }
  function toggle() {
    if (!locked) run(c, c.evPlugged ? "unplug" : "connectTethered");
  }
  function release(e) {
    if (drag.current?.id !== e.pointerId) return;
    const valid =
      drag.current.plugged === c.evPlugged &&
      atTarget(layout, c.evPlugged, ...point(e));
    cancel();
    if (valid) toggle();
  }

  return (
    <Fragment>
      <svg
        width={layout.width}
        height={layout.height}
        aria-hidden="true"
        style={{ pointerEvents: "none" }}
      >
        <g
          transform={
            right ? `translate(${layout.width} 0) scale(-1 1)` : undefined
          }
        >
          {widths.map((width, n) =>
            n === 3 && !charging ? null : (
              <path
                key={n}
                className={n === 3 ? "power" : ""}
                d={path}
                stroke={color[n]}
                strokeWidth={width}
                strokeLinecap="round"
                fill="none"
              />
            ),
          )}
        </g>
      </svg>
      <div
        className={action === "return" ? "dock return" : "dock"}
        style={{
          left: mobile ? mirrored(225, 24) : mirrored(564, 40),
          top: mobile ? 118 : 358,
        }}
      />
      {action === "plug" && !disabled && (
        <div
          className="target"
          style={{
            left: mobile ? mirrored(66, 98) : mirrored(124, 123),
            top: mobile ? 240 : 377,
          }}
        />
      )}
      <div className="hint" style={{ left: mirrored(424, 0), top: 271 }}>
        <b>{pad2(c.id)}</b>
        {disabled ? "Waiting" : charging ? "Charging" : hints[action]}
      </div>
      <button
        className="gun"
        disabled={locked}
        aria-label={`${c.evPlugged ? "Unplug" : "Plug in"} ${right ? "right" : "left"} car`}
        style={{
          left: mirrored(left, layout.size),
          top,
          transform: `scaleX(${right === facingCar ? -1 : 1})`,
        }}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={release}
        onLostPointerCapture={cancel}
        onPointerCancel={cancel}
        onClick={(e) => {
          if (e.detail === 0) toggle();
        }}
      />
    </Fragment>
  );
}
