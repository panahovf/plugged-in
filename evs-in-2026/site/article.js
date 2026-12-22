// Draws the cover and the six charts as SVG, with no library. The numbers come from data.js (written by data/05_build_charts.ipynb).

const BLUE = "#2148cc", ORANGE = "#c8571f", GRID = "#e7e3dc", LIGHT = "#d5d8dd", INK = "#14171c", SLATE = "#3d444e";
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const month = m => MONTHS[+m.slice(5, 7) - 1];                                              // "2026-10" -> "Oct"
const time = m => { const [y, n] = m.split("-").map(Number); return y + (n - 1) / 12; };    // "2026-10" -> 2026.75
const box = id => document.getElementById(id);

// one SVG element, with its attributes and text, added to a parent
function el(tag, attrs, parent, text) {
  const e = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (text != null) e.textContent = text;
  if (parent) parent.appendChild(e);
  return e;
}
// an empty chart, drawn at a fixed size and scaled to its column; the label is read out by screen readers
const chart = (id, w, h, label) => el("svg", {viewBox: `0 0 ${w} ${h}`, class: "ch", role: "img", "aria-label": label}, box(id));

// ---------- the lines picked out on the cover and in chart 1 (Germany only in chart 1) ----------
const PICKED = [
  {name: "World", data: DATA.share.world, colour: INK, width: 2.6, onCover: "#ffffff", coverWidth: 3},
  {name: "China", data: DATA.share.countries["China"], colour: "#9e1f3a", width: 2.2, onCover: "#e2607d", coverWidth: 2.2},
  {name: "Germany", data: DATA.share.countries["Germany"], colour: "#d9822b", width: 2.2},
  {name: "Canada", data: DATA.share.canada, colour: BLUE, width: 3, onCover: "#7f99ff", coverWidth: 3.5},
];
// a line's path, from [[month, value], ...] and the two scales
const path = (data, X, Y) => data.map(([m, v], i) => (i ? "L" : "M") + X(time(m)).toFixed(1) + "," + Y(v).toFixed(1)).join("");

// ---------- cover ----------
(function () {
  const W = 1600, H = 700, svg = el("svg", {viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: "none", "aria-hidden": "true"}, box("art"));
  const X = t => (t - 2019) / (2026.9 - 2019) * W, Y = v => H - 40 - v / 100 * (H - 90);
  const draw = (data, stroke, width, opacity) => el("path", {d: path(data, X, Y), fill: "none", stroke, "stroke-width": width, opacity,
    "vector-effect": "non-scaling-stroke", "stroke-linejoin": "round"}, svg);
  for (const data of Object.values(DATA.share.countries)) draw(data, "#ffffff", 1.1, .18);
  for (const p of PICKED) if (p.onCover) draw(p.data, p.onCover, p.coverWidth, 1);
})();

// ---------- 1. EV share of new car sales: a line per country ----------
(function () {
  const W = 760, H = 440, L = 44, R = 120, T = 12, B = 24, svg = chart("ch-world", W, H, "EV share of new car sales by country, with the world");
  const X = t => L + (t - 2019) / 8 * (W - L - R), Y = v => T + (1 - v / 100) * (H - T - B);
  for (const v of [0, 25, 50, 75, 100]) {
    el("line", {x1: L, x2: W - R, y1: Y(v), y2: Y(v), stroke: GRID}, svg);
    el("text", {x: L - 6, y: Y(v) + 4, "text-anchor": "end"}, svg, v + "%");
  }
  for (let y = 2019; y <= 2027; y++) el("text", {x: X(y), y: H - 6, "text-anchor": "middle"}, svg, y);
  const draw = (data, stroke, width) => el("path", {d: path(data, X, Y), fill: "none", stroke, "stroke-width": width, "stroke-linejoin": "round"}, svg);
  for (const data of Object.values(DATA.share.countries)) draw(data, LIGHT, 1);
  for (const p of PICKED) draw(p.data, p.colour, p.width);

  // each line's name and latest value on the right, moved apart where they would overlap
  const ends = PICKED.map(p => { const [m, v] = p.data[p.data.length - 1]; return {...p, v, x: X(time(m)), y: Y(v)}; }).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) ends[i].y = Math.max(ends[i].y, ends[i - 1].y + 14);
  for (const e of ends) {
    el("circle", {cx: e.x, cy: Y(e.v), r: 3, fill: e.colour}, svg);
    el("text", {x: W - R + 8, y: e.y + 4, "text-anchor": "start", class: "lab"}, svg, `${e.name} ${e.v.toFixed(0)}%`).style.fill = e.colour;
    if (W - R - e.x > 2) el("line", {x1: e.x + 4, x2: W - R + 5, y1: Y(e.v), y2: e.y, stroke: e.colour, "stroke-width": .6, opacity: .5}, svg);
  }
})();

// ---------- 2. car exports: one grid for the world, a square for every 50,000 cars ----------
(function () {
  const SIX = DATA.exports.countries, WORLD = DATA.exports.world, UNIT = 5e4, COLS = 39, ROWS = 25, P = 760 / COLS, SQ = P - 2.4, top = 30;
  const svg = chart("ch-exports", 760, top + ROWS * P + 4, "Car exports in 2025, the six largest exporters and the rest of the world");
  const millions = v => (v / 1e6).toFixed(1) + "M", pct = v => (v < 1 ? v.toFixed(1) : Math.round(v)) + "%";
  // Where each block sits: [first column, width, first row, last row, in the bottom band?]. Two bands of three, smallest to largest:
  // Mexico, Germany, China on top (rows 0-10), Korea, US, Japan below (rows 12-19), in columns 10-15, 17-24 and 26-38. Column 9 and
  // row 20 are the gap. The rest of the world fills columns 0-8 and rows 21-24. Top blocks fill downward and bottom blocks upward, so
  // the outer edges are straight and an incomplete row sits next to the gap, pushed right. EVs start at a block's top right.
  const BLOCKS = {"Mexico": [10, 6, 0, 10, 0], "Germany": [17, 8, 0, 10, 0], "China": [26, 13, 0, 10, 0],
                  "Korea": [10, 6, 12, 19, 1], "US": [17, 8, 12, 19, 1], "Japan": [26, 13, 12, 19, 1]};
  const COLOURS = {"China": ["#9e1f3a", "#ecc3cc"], "Japan": ["#6a42b8", "#d9cdf0"], "Germany": ["#d9822b", "#f7dcc0"],      // [EVs, gas cars]
                   "Mexico": ["#2e8b57", "#c3e2cf"], "US": ["#2148cc", "#c6d1f5"], "Korea": ["#d4478c", "#f6cfe2"], "rest": ["#b4bac3", "#e6e8ec"]};
  const square = (c, r, fill, g) => el("rect", {x: c * P, y: top + r * P, width: SQ, height: SQ, fill}, g);
  const label = (x, y, text, size, fill, g, bold) => {
    const t = el("text", {x, y, "text-anchor": "start", class: bold ? "lab" : ""}, g, text);
    t.style.fontSize = size + "px"; t.style.fill = fill;
  };

  // the rest of the world
  const rest = {cars: WORLD.cars - SIX.reduce((s, d) => s + d.cars, 0), ev: WORLD.ev - SIX.reduce((s, d) => s + d.ev, 0)};
  const n = Math.round(rest.cars / UNIT), evs = Math.round(rest.ev / UNIT), places = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if ((c <= 8 && r <= 20) || r >= 21) places.push([c, r]);
  if (places.length > n) places.splice(places.findIndex(([c, r]) => c === 8 && r === 20), 1);        // a place to spare: leave the inner corner empty
  const world = el("g", {}, svg);
  el("title", {}, world, `Rest of world: ${millions(rest.cars)} cars exported, ${pct(100 * rest.ev / rest.cars)} EVs`);
  places.slice(0, n).forEach(([c, r], i) => square(c, r, COLOURS.rest[i < evs ? 0 : 1], world));

  // the six
  for (const d of SIX) {
    const [c0, w, r0, r1, bottom] = BLOCKS[d.name], n = Math.round(d.cars / UNIT), evs = Math.round(d.ev / UNIT);
    const share = pct(100 * d.ev / d.cars), rows = Math.ceil(n / w), last = n - (rows - 1) * w, spots = [], g = el("g", {}, svg);
    el("title", {}, g, `${d.name}: ${millions(d.cars)} cars exported, ${share} EVs`);
    if (bottom) {                                                                             // the incomplete row first, at the top
      for (let i = 0; i < last; i++) spots.push([c0 + w - 1 - i, r1 - rows + 1]);
      for (let r = r1 - rows + 2; r <= r1; r++) for (let i = 0; i < w; i++) spots.push([c0 + w - 1 - i, r]);
    } else for (let i = 0; i < n; i++) spots.push([c0 + w - 1 - i % w, r0 + Math.floor(i / w)]);
    spots.forEach(([c, r], i) => square(c, r, COLOURS[d.name][i < evs ? 0 : 1], g));
    const x = c0 * P + 4, y = top + (bottom ? r1 + 1 : r0 + Math.floor(n / w)) * P, wide = w >= 11;
    label(x, y - 25, d.name, 14, COLOURS[d.name][0], g, true);
    label(x, y - 8, wide ? `${millions(d.cars)} cars · ${share} EVs` : `${millions(d.cars)} · ${share}`, wide ? 12 : 11, INK, g);
  }
  label(6, top + 22 * P + 2, "Rest of world", 14, SLATE, svg, true);
  label(6, top + 23 * P + 3, `${millions(rest.cars)} cars · ${pct(100 * rest.ev / rest.cars)} EVs`, 12, SLATE, svg);

  // the notes above the grid: what a square is, and which shade is which (from the two ends of Mexico's top row)
  const note = (x, text, fill) => {
    el("path", {d: `M${x},${top - 4} L${x},${top - 18} L${x + 7},${top - 18}`, fill: "none", stroke: SLATE}, svg);
    if (fill) el("rect", {x: x + 10, y: top - 23, width: 10, height: 10, fill}, svg);
    el("text", {x: x + (fill ? 25 : 11), y: top - 14, "text-anchor": "start"}, svg, text).style.fontStyle = "italic";
  };
  const [first, width] = BLOCKS.Mexico;
  note(5, "Each square is 50,000 cars");
  note(first * P + SQ / 2, "Gas cars", COLOURS.Mexico[1]);
  note((first + width - 1) * P + SQ / 2, "EVs", COLOURS.Mexico[0]);
})();

// ---------- 3. fuel prices: countries by months, against January-February 2026 ----------
(function () {
  const ROWS = DATA.fuel.countries, COLS = DATA.fuel.months, W = 760, L = 92, cw = (W - L) / COLS.length, ch = 34, top = 56, bottom = top + ROWS.length * ch;
  const svg = chart("ch-fuel", W, bottom + 74, "Fuel prices by country and month");
  // price level (100 = January-February 2026) -> colour, blending between these steps
  const STEPS = [[84, [70, 108, 210]], [94, [188, 202, 240]], [100, [246, 244, 240]], [110, [247, 205, 170]], [122, [232, 140, 80]], [136, [196, 72, 30]], [152, [120, 30, 12]]];
  const colour = v => {
    let i = 1;
    while (i < STEPS.length - 1 && v > STEPS[i][0]) i++;
    const [a, from] = STEPS[i - 1], [b, to] = STEPS[i], k = Math.max(0, Math.min(1, (v - a) / (b - a)));
    return `rgb(${from.map((c, j) => Math.round(c + (to[j] - c) * k)).join(",")})`;
  };
  COLS.forEach((m, i) => {
    el("text", {x: L + i * cw + cw / 2, y: top - 8, "text-anchor": "middle"}, svg, month(m));
    if (i === 0 || m.endsWith("-01")) el("text", {x: L + i * cw + 3, y: top - 26, "text-anchor": "start", class: "pt"}, svg, m.slice(0, 4));
  });
  ROWS.forEach((row, j) => {
    const y = top + j * ch, canada = row.name === "Canada";
    const name = el("text", {x: L - 8, y: y + ch / 2 + 4, "text-anchor": "end", class: canada ? "lab" : ""}, svg, row.name);
    name.style.fill = canada ? BLUE : INK; name.style.fontSize = "13px";
    row.level.forEach((v, i) => {
      if (v == null) return;                                                                  // no figure for that month
      const cell = el("rect", {x: L + i * cw, y, width: cw - 2, height: ch - 2, fill: colour(v)}, svg);
      el("title", {}, cell, `${row.name}, ${month(COLS[i])} ${COLS[i].slice(0, 4)}: ${v >= 100 ? "+" : ""}${(v - 100).toFixed(1)}% against January–February 2026`);
    });
  });
  const war = L + COLS.indexOf("2026-03") * cw - 1;
  el("line", {x1: war, x2: war, y1: top - 42, y2: bottom + 2, stroke: INK, "stroke-width": 2}, svg);
  el("text", {x: war + 6, y: top - 40, "text-anchor": "start", class: "pt"}, svg, "War begins, 28 Feb");
  // the key, centred under the months
  const KEY = [-10, 0, 10, 20, 30, 40, 50], kw = 52, middle = L + (W - L) / 2, left = middle - (KEY.length * kw - 2) / 2, ky = bottom + 34;
  el("text", {x: middle, y: ky - 8, "text-anchor": "middle"}, svg, "Percent change from Jan–Feb 2026");
  KEY.forEach((v, i) => {
    el("rect", {x: left + i * kw, y: ky, width: kw - 2, height: 11, fill: colour(100 + v)}, svg);
    el("text", {x: left + i * kw + (kw - 2) / 2, y: ky + 25, "text-anchor": "middle"}, svg, (v > 0 ? "+" : "") + v);
  });
})();

// ---------- 4. Canada's EVs by subsidy: a column of squares per year, a square for every 1,000 EVs ----------
(function () {
  const KEYS = [["both", "Federal and provincial", "#2148cc"], ["federal", "Federal only", "#6f8be3"], ["provincial", "Provincial only", "#b3c3f4"], ["none", "No subsidy", "#d5d9df"]];
  const YEARS = DATA.subsidies.map(r => ({...r, total: r.both + r.federal + r.provincial + r.none}));
  const UNIT = 1000, PER_ROW = 10, SQ = 6.8, P = SQ + 1.4, colW = PER_ROW * P, W = 760, step = W / YEARS.length, top = 64;
  const floor = top + Math.ceil(Math.max(...YEARS.map(r => r.total)) / UNIT / PER_ROW) * P;                  // the line the columns stand on
  const svg = chart("ch-subsidy", W, floor + 52, "EVs sold in Canada by subsidy received");
  KEYS.forEach(([, name, colour], i) => {
    el("rect", {x: i * 160, y: 4, width: 12, height: 12, fill: colour, rx: 2}, svg);
    el("text", {x: i * 160 + 18, y: 14, "text-anchor": "start"}, svg, name);
  });
  const thousands = v => Math.round(v / 1000) + "k", shares = [];                            // shares: where each column's % sits
  YEARS.forEach((r, i) => {
    const x0 = i * step + (step - colW) / 2, x = x0 + colW / 2, partial = String(r.year) === DATA.latest.slice(0, 4), g = el("g", {}, svg);
    el("title", {}, g, `${r.year}${partial ? ` (to ${month(DATA.latest)})` : ""}: ${thousands(r.total)} EVs. ` +
       KEYS.map(([k, name]) => `${name} ${thousands(r[k])} (${Math.round(100 * r[k] / r.total)}%)`).join(", "));
    let n = 0;
    for (const [k, , colour] of KEYS) for (let j = 0; j < Math.round(r[k] / UNIT); j++, n++)
      el("rect", {x: x0 + (n % PER_ROW) * P, y: floor - (Math.floor(n / PER_ROW) + 1) * P, width: SQ, height: SQ, fill: colour}, g);
    const y = floor - Math.ceil(n / PER_ROW) * P - 7;
    el("text", {x, y, "text-anchor": "middle", class: "pt"}, g, Math.round(100 * (r.total - r.none) / r.total) + "%").style.fill = BLUE;
    shares.push([x, y]);
    el("text", {x, y: floor + 18, "text-anchor": "middle", class: "lab"}, g, partial ? `${r.year} to ${month(DATA.latest)}` : r.year).style.fill = INK;
    el("text", {x, y: floor + 34, "text-anchor": "middle"}, g, thousands(r.total) + " EVs");
  });
  // what the % is: two lines of text joined to the first column's %, halfway between the key and the %s they pass over
  const [cx, cy] = shares[0];
  const lines = ["The share of that year's", "EVs that got a subsidy"].map(s => el("text", {x: cx + 11, y: 0, "text-anchor": "start"}, svg, s));
  lines.forEach(t => t.style.fontStyle = "italic");
  const right = cx + 11 + Math.max(...lines.map(t => t.getComputedTextLength()));
  const y = (16 + Math.min(...shares.filter(([x]) => x + 18 > cx && x - 18 < right).map(s => s[1] - 11))) / 2;
  lines.forEach((t, i) => t.setAttribute("y", y - 4 + i * 16));
  el("path", {d: `M${cx},${cy - 14} L${cx},${y} L${cx + 7},${y}`, fill: "none", stroke: SLATE}, svg);
})();

// ---------- 5. prices: two half circles per country, gas car on the left, EV on the right; height = price ----------
(function () {
  const W = 760, SCALE = 2.7 / 1000, GAS = "#e3a27f", rows = [DATA.prices.slice(0, 2), DATA.prices.slice(2)];
  const tall = rows.map(r => Math.max(...r.flatMap(d => [d.gas, d.ev])) * SCALE), floors = [48 + tall[0] + 14];              // where each row stands
  floors.push(floors[0] + 50 + tall[1] + 14);
  const svg = chart("ch-prices", W, floors[1] + 32, "Average price of a gas car and an EV by country");
  const dollars = v => "$" + (v / 1000).toFixed(1) + "k";
  [["Gas car", GAS], ["EV", BLUE]].forEach(([name, colour], i) => {
    el("rect", {x: i * 90, y: 4, width: 12, height: 12, fill: colour, rx: 2}, svg);
    el("text", {x: i * 90 + 18, y: 14, "text-anchor": "start"}, svg, name);
  });
  const label = (g, x, y, text, size, fill, anchor) => {
    const t = el("text", {x, y, "text-anchor": anchor, class: "lab"}, g, text);
    t.style.fontSize = size + "px"; t.style.fill = fill;
  };
  rows.forEach((row, r) => row.forEach((d, i) => {
    const y = floors[r], x = W * (.31 + .38 * i), gas = d.gas * SCALE / 2, ev = d.ev * SCALE / 2, g = el("g", {}, svg);       // gas, ev: radius
    el("title", {}, g, `${d.name}: average gas car ${dollars(d.gas)}, average EV ${dollars(d.ev)}`);
    el("path", {d: `M${x - 1},${y} A${gas},${gas} 0 0 1 ${x - 1},${y - 2 * gas} Z`, fill: GAS}, g);
    el("path", {d: `M${x + 1},${y} A${ev},${ev} 0 0 0 ${x + 1},${y - 2 * ev} Z`, fill: BLUE}, g);
    label(g, x - 6, y - 2 * gas - 8, dollars(d.gas), 14, ORANGE, "end");
    label(g, x + 6, y - 2 * ev - 8, dollars(d.ev), 14, BLUE, "start");
    label(g, x, y + 24, d.name, 15, INK, "middle");
  }));
})();

// ---------- 6. targets: one bar from 0 to 100%; sales so far and the new goal above it, the old mandate below ----------
(function () {
  const svg = chart("ch-policy", 760, 166, "EV sales share in Canada, the new goal and the old mandate");
  const share = name => DATA.targets.find(t => t.name === name).share, sold = share("Sold"), goal = share("New goal");
  const X = v => 4 + v * 7.52, y = 78, h = 12;
  for (const [a, b, fill] of [[0, sold, BLUE], [sold, goal, "#a9b9ee"], [goal, 100, "#efc7b2"]]) el("rect", {x: X(a), y, width: X(b) - X(a), height: h, fill}, svg);
  for (const t of DATA.targets) {
    const old = t.name === "Old mandate", colour = old ? ORANGE : BLUE, last = t.share === 100, at = old ? y + h + 36 : y - 54, g = el("g", {}, svg);
    const label = (dy, text, size, fill, weight) => {
      const e = el("text", {x: X(t.share), y: at + dy, "text-anchor": last ? "end" : "middle"}, g, text);
      e.style.fontSize = size + "px"; e.style.fill = fill; e.style.fontWeight = weight; return e;
    };
    el("title", {}, g, `${t.name}, ${t.year}: ${Math.round(t.share)}% of new cars sold`);
    el("rect", {x: X(t.share) - (last ? 2 : 1), y: old ? y : y - 14, width: 2, height: h + 14, fill: colour}, g);
    label(0, Math.round(t.share) + "%", 26, colour, 700).style.fontFamily = "var(--display)";
    label(17, t.name, 13.5, INK, 600);
    label(33, t.year, 13, SLATE, 400);
  }
})();
