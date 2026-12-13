export const SVG_NS = "http://www.w3.org/2000/svg";

//create the svg elemnt
export function el(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [key, value] of Object.entries(attrs)) {
    node.setAttribute(key, value);
  }
  return node;
}

// linear scale: maps a vaule from domain d0,d1 date to r0,r1 which is pixels

export function scale(domain, range) {
  const [d0, d1] = domain.map(Number); // - dates convet to ms
  const [r0, r1] = range;
  const span = d1 - d0;
  return (v) =>
    span === 0 ? (r0 + r1) / 2 : r0 + ((v - d0) / span) * (r1 - r0);
}

// one svg <text>; textContent keeps it safe like the rest of the ui
function label(text, attrs) {
  const t = el("text", { "font-size": 12, fill: "currentColor", ...attrs });
  t.textContent = text;
  return t;
}

// svg <title>: the browser shows it as a tooltip on hover
function tip(text) {
  const t = el("title");
  t.textContent = text;
  return t;
}

// cumulative xp as a line with the area under it, points = cumulativeXP(rows)
export function xpOverTime(points) {
  const W = 600,
    H = 300,
    LEFT = 60,
    RIGHT = 20,
    TOP = 20,
    BOTTOM = 30;
  const first = points[0].date;
  const last = points.at(-1).date;
  const max = Math.max(...points.map((p) => p.total));

  const x = scale([first, last], [LEFT, W - RIGHT]);
  const y = scale([0, max], [H - BOTTOM, TOP]); // reversed: more xp = higher

  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"}${x(p.date)},${y(p.total)}`)
    .join(" ");
  const area = `${line} L${x(last)},${y(0)} L${x(first)},${y(0)} Z`;

  const fmt = (d) =>
    d.toLocaleDateString(undefined, { month: "short", year: "numeric" });

  const svg = el("svg", {
    viewBox: `0 0 ${W} ${H}`,
    width: "100%",
    role: "img",
    "aria-label": `XP grew to ${max.toLocaleString()} between ${fmt(first)} and ${fmt(last)}`,
  });
  svg.append(
    el("path", { d: area, fill: "steelblue", "fill-opacity": 0.2 }),
    el("path", {
      d: line,
      fill: "none",
      stroke: "steelblue",
      "stroke-width": 2,
    }),
    el("line", {
      x1: LEFT,
      y1: H - BOTTOM,
      x2: W - RIGHT,
      y2: H - BOTTOM,
      stroke: "gray",
    }),
    label(max.toLocaleString(), {
      x: LEFT - 8,
      y: TOP,
      "text-anchor": "end",
      "dominant-baseline": "middle",
    }),
    label("0", {
      x: LEFT - 8,
      y: H - BOTTOM,
      "text-anchor": "end",
      "dominant-baseline": "middle",
    }),
    label(fmt(first), { x: LEFT, y: H - 8 }),
    label(fmt(last), { x: W - RIGHT, y: H - 8, "text-anchor": "end" }),
  );
  for (const p of points) {
    const dot = el("circle", { cx: x(p.date), cy: y(p.total), r: 3, fill: "steelblue" });
    dot.append(tip(`${p.date.toLocaleDateString()}: ${p.total.toLocaleString()} XP`));
    svg.append(dot);
  }
  return svg;
}

// top projects by xp as horizontal bars, items = xpByProject(rows)
export function xpByProjectBars(items, n = 10) {
  const top = items.slice(0, n);
  const W = 600,
    ROW = 28,
    LEFT = 160,
    RIGHT = 70;
  const H = top.length * ROW;
  const x = scale([0, top[0].xp], [LEFT, W - RIGHT]);
  const short = (s) => (s.length > 20 ? s.slice(0, 19) + "…" : s);

  const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, width: "100%" });
  top.forEach((p, i) => {
    const mid = i * ROW + ROW / 2;
    const row = el("g");
    row.append(
      tip(`${p.name}: ${p.xp.toLocaleString()} XP`),
      label(short(p.name), {
        x: LEFT - 8,
        y: mid,
        "text-anchor": "end",
        "dominant-baseline": "middle",
      }),
      el("rect", {
        x: LEFT,
        y: mid - 10,
        width: Math.max(0, x(p.xp) - LEFT),
        height: 20,
        fill: "steelblue",
      }),
      label(p.xp.toLocaleString(), {
        x: x(p.xp) + 6,
        y: mid,
        "dominant-baseline": "middle",
      }),
    );
    svg.append(row);
  });
  return svg;
}
