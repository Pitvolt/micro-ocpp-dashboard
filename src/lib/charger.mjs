// Coordinates are relative to the left edge of the artwork. Mirror for bay 2.
export const portrait = {
  width: 780,
  height: 540,
  size: 114,
  socket: [115, 293],
  dock: [247, 150],
  radius: 98,
};
export const wide = {
  width: 1774,
  height: 887,
  size: 181,
  socket: [185, 446],
  dock: [591, 406],
  radius: 144,
};

export function actionFor(c) {
  if (c.chargePointStatus === "Finishing")
    return c.evPlugged ? "return" : "wait";
  if (c.transactionId >= 0 || c.chargePointStatus === "Charging") return "stop";
  if (
    ["Faulted", "Unavailable", "Reserved", ""].includes(c.chargePointStatus)
  ) {
    return c.evPlugged ? "return" : "wait";
  }
  if (!c.evPlugged) return "plug";
  return c.idTag ? "pending" : "authorize";
}

export function atTarget(layout, plugged, x, y) {
  const [tx, ty] = plugged ? layout.dock : layout.socket;
  return Math.hypot(x - tx, y - ty) < layout.radius;
}

export function placement(layout, plugged, pointer) {
  const mobile = layout === portrait;
  const facingCar = plugged || !!pointer;
  const [x, y] = pointer || (plugged ? layout.socket : layout.dock);
  const left = x - (facingCar ? 0.13 : 0.87) * layout.size;
  const end = x + (facingCar ? 1 : -1) * layout.size * 0.746;
  const path = mobile
    ? `M249 349 C223 360 259 476 212 476 S${end} 436 ${end} ${y + 82}`
    : `M600 585 C535 602 595 809 ${(end + 580) / 2} 809 S${end} 708 ${end} ${y + 130}`;
  return { left, top: y - 0.2 * layout.size, path, facingCar };
}
