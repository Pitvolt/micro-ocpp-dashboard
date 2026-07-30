export const kw = (w) => (w / 1000).toFixed(2);
export const kwh = (wh) => (wh / 1000).toFixed(3);
export const amps = (a) => Number(a).toFixed(1);
export const volts = (v) => Number(v).toFixed(1);
export const pad2 = (n) => String(n).padStart(2, "0");

export function stamp() {
  const d = new Date();
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map(pad2).join(":");
}
