import { h, render } from "preact";
import "./css/tokens.css";
import {
  CornerBracketCard,
  StatusPill,
  TwoPartPrompt,
  MonoStat,
  Spark
} from "./components/ds.js";

function SmokeTest() {
  return (
    <div class="hud-display" style={{ padding: 24, display: "flex", flexDirection: "column", gap: 16 }}>
      <CornerBracketCard selected tone="ONLINE" style={{ padding: 16 }}>
        <StatusPill status="CHARGING" tone="ONLINE" />
      </CornerBracketCard>
      <TwoPartPrompt label="BAY 1" action="PLUG IN CAR" />
      <MonoStat value="7.40" unit="KW" label="POWER" />
      <Spark data={[0, 2, 5, 3, 8]} max={10} />
    </div>
  );
}

render(<SmokeTest />, document.getElementById("app"));
