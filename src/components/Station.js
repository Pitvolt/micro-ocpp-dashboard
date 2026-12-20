import { h, Fragment } from "preact";
import { useEffect, useState } from "preact/hooks";
import { actionFor, portrait, wide } from "../lib/charger.mjs";
import { statusLabel } from "../lib/status.mjs";
import { kw, kwh, amps, pad2 } from "../lib/format.mjs";
import { Nozzle } from "./Nozzle";
import { Trace } from "./Trace";
import Mark from "../art/mark.svg";
import "../css/station.css";

function Brand() {
  return (
    <div className="brand">
      <Mark aria-hidden="true" />
      Pitvolt
    </div>
  );
}

function Wave() {
  return (
    <svg className="wave" aria-hidden="true" viewBox="0 0 460 82">
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          d={`M0 49 Q100 ${68 - i * 4} 180 48 T325 ${30 + i * 4} T460 28`}
          stroke={i % 3 ? "#c79731" : "#746a3e"}
          opacity=".42"
          fill="none"
        />
      ))}
    </svg>
  );
}

function Readout({ c, right, run, disabled }) {
  const action = actionFor(c);
  const [label, tone] = statusLabel(c.chargePointStatus);
  const side = right ? "right" : "left";
  const active = action === "stop" || action === "return";
  const prompt = {
    plug: ["Plug in to start", `Drag the ${side} plug to the car.`],
    authorize: ["Tap your card", "Use the RFID reader below."],
    pending: ["Card presented", "Waiting for authorization."],
    wait: ["Stand by", "Check connector diagnostics."],
  }[action];
  const status = action === "authorize" ? "Connected" : label.toLowerCase();
  return (
    <article>
      <Wave />
      <div className="line">
        <span className="label">
          {pad2(c.id)} · {side.toUpperCase()}
        </span>
        <span className={"pill " + (tone === "gold" ? "on" : tone)}>
          {status}
        </span>
      </div>
      {active ? (
        <Fragment>
          <h1>
            {kw(c.power)} <span>kW</span>
          </h1>
          <div className="meter">
            {kwh(c.energy)} kWh · {amps(c.current)} A
          </div>
        </Fragment>
      ) : (
        <Fragment>
          <h1 className="prompt">{prompt[0]}</h1>
          <p>{prompt[1]}</p>
        </Fragment>
      )}
      <div className="line base">
        Type 2 · AC
        {action === "stop" ? (
          <button disabled={disabled} onClick={() => run(c, "endSession")}>
            Stop charge
          </button>
        ) : action === "return" ? (
          <span>Return plug</span>
        ) : (
          <span>{c.maxPower / 1000} kW max</span>
        )}
      </div>
    </article>
  );
}

function Reader({ connectors, run, disabled }) {
  const [id, setId] = useState("");
  const [tag, setTag] = useState("D7A4-1180");
  const waiting = connectors.filter((c) => actionFor(c) === "authorize");
  const target = waiting.find((c) => c.id === id) || waiting[0];
  return (
    <Fragment>
      {target && (
        <div className="tag">
          {waiting.length > 1 && (
            <select
              aria-label="Connector"
              value={target.id}
              onChange={(e) => setId(e.target.value)}
            >
              {waiting.map((c) => (
                <option key={c.id} value={c.id}>
                  Bay {c.id}
                </option>
              ))}
            </select>
          )}
          <label>
            RFID{" "}
            <input
              aria-label="Card ID"
              value={tag}
              maxLength={20}
              onInput={(e) => setTag(e.target.value)}
            />
          </label>
        </div>
      )}
      <button
        id="reader"
        className={target ? "ready" : ""}
        disabled={!target || disabled || !tag.trim()}
        onClick={() => run(target, "tapCard", tag.trim())}
      >
        <svg viewBox="0 0 40 40" aria-hidden="true">
          <path d="M7 15q4 5 0 10M14 11q7 9 0 18M21 7q10 13 0 26M28 3q13 17 0 34" />
        </svg>
        {target ? "Tap RFID card · " + pad2(target.id) : "RFID reader"}
      </button>
    </Fragment>
  );
}

function instruction(cs) {
  const actions = cs.map(actionFor);
  const side = (action) => (actions.indexOf(action) === 0 ? "left" : "right");
  if (actions.includes("authorize")) return "Tap RFID below";
  if (actions.includes("return"))
    return "Return " + side("return") + " plug to dock";
  if (actions.includes("plug"))
    return "Drag " + side("plug") + " plug to socket";
  if (cs.length === 2 && cs.every((c) => c.chargePointStatus === "Charging"))
    return "Both cars charging";
  return "See status below";
}

function viewport() {
  const mobile = matchMedia("(max-width:1000px)").matches;
  const width = Math.min(
    mobile ? Math.min(580, Math.max(375, innerHeight * 1.1)) : 1800,
    document.documentElement.clientWidth,
  );
  const layout = mobile ? portrait : wide;
  return { mobile, layout, width, scale: width / layout.width };
}

export function Station({
  store,
  total,
  energy,
  active,
  onDiagnostics,
  onSettings,
}) {
  const [{ mobile, layout, width, scale }, resize] = useState(viewport);
  const [log, setLog] = useState(false);
  const [busy, setBusy] = useState({});
  useEffect(() => {
    const update = () => resize(viewport());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const { link, connectors, backend } = store.state;
  const online = link === "ok";
  async function run(c, method, tag) {
    if (!online || busy[c.id]) return;
    setBusy((old) => ({ ...old, [c.id]: true }));
    try {
      await store[method](c.id, tag);
    } finally {
      setBusy((old) => ({ ...old, [c.id]: false }));
    }
  }
  const screen = (
    <section id="screen">
      <div className="line">
        <Brand />
        <small>
          {online ? (
            <Fragment>
              <i />
              ONLINE
            </Fragment>
          ) : (
            "OFFLINE"
          )}
        </small>
      </div>
      {connectors.map((c, i) => (
        <Readout
          key={c.id}
          c={c}
          right={i === 1}
          run={run}
          disabled={!online || busy[c.id]}
        />
      ))}
      <Reader
        connectors={connectors}
        run={run}
        disabled={!online || Object.values(busy).some(Boolean)}
      />
    </section>
  );
  return (
    <main className="station">
      <header>
        <Brand />
        <div className="divider" />
        Charger simulator <small>{backend.chargeBoxId}</small>
        <nav>
          <span>
            {online ? (
              <Fragment>
                <i />
                Simulation online
              </Fragment>
            ) : (
              "Offline"
            )}
          </span>
          <button onClick={onSettings}>Setup</button>
          <button aria-label="Diagnostics" onClick={onDiagnostics}>
            Diagnostics ↗
          </button>
        </nav>
      </header>
      {!online && (
        <div className="offline" role="status">
          {link === "down"
            ? "Simulator unreachable. Showing last known readings."
            : "Connecting to simulator…"}
        </div>
      )}
      <div id="view">
        <div id="frame" style={{ width, height: layout.height * scale }}>
          <div id="bay" style={{ transform: `scale(${scale})` }}>
            {connectors.map((c, i) => (
              <Nozzle
                key={c.id + ":" + layout.width}
                layout={layout}
                c={c}
                right={i === 1}
                run={run}
                disabled={!online || busy[c.id]}
              />
            ))}
            {mobile ? (
              <div id="console">
                <Brand />
                <small>SITE POWER</small>
                <strong>{kw(total)}</strong>
                <small>kW</small>
                <div>{online ? instruction(connectors) : "Offline"}</div>
              </div>
            ) : (
              screen
            )}
          </div>
        </div>
      </div>
      {mobile && screen}
      <footer>
        <div>
          <small>Site power</small>
          <strong>{kw(total)}</strong> <span>kW</span>
        </div>
        <div>
          <small>Delivered</small>
          <strong>{(energy / 1000).toFixed(2)}</strong> <span>kWh</span>
        </div>
        <div>
          <small>Charging</small>
          <strong>{active}</strong> <span>/ {connectors.length}</span>
        </div>
        <div>
          <small>Connector type</small>
          <strong>Type 2</strong> <span>AC</span>
        </div>
        <button aria-expanded={log} onClick={() => setLog(!log)}>
          {log ? "Hide log" : "Event log ↗"}
        </button>
      </footer>
      {log && (
        <div className="log">
          <Trace log={store.state.log} />
        </div>
      )}
    </main>
  );
}
