// HomeLedger charts: small pure-SVG chart builders, no library.
//
// Each function takes plain data and returns an SVG string. All numbers are
// formatted by the caller; these functions only draw. They are used by
// views.js, which is the only file that puts charts on a page.

function esc(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function fmtMoney(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function fmtMoney0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

// Donut of spending by category. `slices` is [{label, value, color}].
// The centre shows the total; each slice gets a legend row underneath.
export function donutChart(slices, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 82;
  const inner = 56;
  let angle = -Math.PI / 2;
  let paths = "";
  for (const s of slices) {
    if (s.value <= 0) continue;
    const frac = s.value / total;
    const a0 = angle;
    const a1 = angle + frac * Math.PI * 2;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    const xi1 = cx + inner * Math.cos(a1);
    const yi1 = cy + inner * Math.sin(a1);
    const xi0 = cx + inner * Math.cos(a0);
    const yi0 = cy + inner * Math.sin(a0);
    paths += `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} L ${xi1.toFixed(1)} ${yi1.toFixed(1)} A ${inner} ${inner} 0 ${large} 0 ${xi0.toFixed(1)} ${yi0.toFixed(1)} Z" fill="${s.color}"><title>${esc(s.label)}: ${fmtMoney(s.value)}</title></path>`;
  }
  const legend = slices
    .map(
      (s) =>
        `<li><span class="dot" style="background:${s.color}"></span>${esc(s.label)}<b>${fmtMoney0(s.value)}</b><span class="pct">${Math.round((s.value / total) * 100)}%</span></li>`,
    )
    .join("");
  return `<div class="donut-wrap"><svg viewBox="0 0 ${size} ${size}" role="img" aria-label="Spending by category, total ${fmtMoney(total)}">${paths}<text x="${cx}" y="${cy - 6}" text-anchor="middle" class="donut-total">${fmtMoney0(total)}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" class="donut-label">spent in Nov</text></svg><ul class="legend">${legend}</ul></div>`;
}

// Vertical bar chart. `bars` is [{label, value}], `highlight` is the index
// to colour differently (the current month). Values are shown on top.
export function barChart(bars, highlight) {
  const w = 560;
  const h = 240;
  const padL = 46;
  const padB = 30;
  const padT = 26;
  const max = Math.max(...bars.map((b) => b.value), 1);
  const slot = (w - padL - 8) / bars.length;
  const bw = Math.min(64, slot * 0.62);
  let out = "";
  for (let i = 0; i < 4; i++) {
    const v = (max * i) / 3;
    const y = padT + (h - padT - padB) * (1 - i / 3);
    out += `<line x1="${padL}" y1="${y}" x2="${w - 4}" y2="${y}" class="grid"/><text x="${padL - 6}" y="${y + 4}" text-anchor="end" class="axis">${fmtMoney0(v)}</text>`;
  }
  bars.forEach((b, i) => {
    const bh = (h - padT - padB) * (b.value / max);
    const x = padL + slot * i + (slot - bw) / 2;
    const y = h - padB - bh;
    const fill = i === highlight ? "#2563eb" : "#93c5fd";
    out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" rx="4" fill="${fill}"><title>${esc(b.label)}: ${fmtMoney(b.value)}</title></rect>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" class="bar-val">${fmtMoney0(b.value)}</text>`;
    out += `<text x="${(x + bw / 2).toFixed(1)}" y="${h - 10}" text-anchor="middle" class="axis">${esc(b.label)}</text>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Monthly totals chart">${out}</svg>`;
}

// One horizontal progress bar: label, value vs target, coloured fill.
export function progressBar(label, value, target, color, note) {
  const pct = Math.min(100, Math.round((value / target) * 100));
  const over = value > target;
  return `<div class="prog-row"><div class="prog-head"><span>${esc(label)}</span><span><b>${fmtMoney(value)}</b> of ${fmtMoney(target)} · ${pct}%${over ? " — over budget" : ""}</span></div><div class="prog-track"><div class="prog-fill${over ? " over" : ""}" style="width:${pct}%;background:${over ? "#dc2626" : color}"></div></div>${note ? `<p class="prog-note">${esc(note)}</p>` : ""}</div>`;
}
