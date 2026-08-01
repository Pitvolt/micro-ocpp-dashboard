import { h, render } from "preact";
import "./css/tokens.css";
import App from "./components/App";
import DataService from "./DataService";
import { CockpitStore } from "./store.mjs";

render(<App store={new CockpitStore(DataService)} />, document.getElementById("app"));
