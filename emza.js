'use strict';
/* امضا: اسم آدم با قلم خودنویس نوشته می‌شود و کشیدگی آخرش زیر اسم برمی‌گردد.
   emza(canvas, 'Amir', 'm'|'w', {t: ۰ تا ۱ چقدرش نوشته شده, ink, glow}) */
const PEN = { m: {font: 'EmzaM', tilt: -.12, gap: -.012, size: 1}, w: {font: 'EmzaW', tilt: -.10, gap: -.03, size: .80} };
const EDGE = {}; // نقطه‌ی پایان هر اسم یک بار پیدا می‌شود، نه در هر فریم
const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u*u*u*p[0][i] + 3*u*u*t*p[1][i] + 3*u*t*t*p[2][i] + t*t*t*p[3][i]); };
function layout(c, name, who, W, H) {
  const pen = PEN[who]; let s = H * .62 * pen.size; c.font = `${s}px "${pen.font}"`; c.letterSpacing = `${pen.gap * s}px`;
  let m = c.measureText(name), w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight; const k = Math.min(1, W * (who === 'm' ? .66 : .70) / w); s *= k;
  c.font = `${s}px "${pen.font}"`; c.letterSpacing = `${pen.gap * s}px`; m = c.measureText(name); w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
  const L = {s, w, x: (W - w) / 2 + m.actualBoundingBoxLeft - s * .12, y: H * .56, down: m.actualBoundingBoxDescent}, id = c.font + name; L.ex = L.x + w; L.ey = L.y;
  if (EDGE[id]) { L.ex = L.x + EDGE[id][0]; L.ey = L.y + EDGE[id][1]; return L }
  // قلم درست از جایی که آخرین حرف تمام شده جدا نمی‌شود: آخرین نقطه‌ی جوهر را نزدیک خط زمینه پیدا کن
  const q = Math.min(1, 220 / s), o = Object.assign(document.createElement('canvas'), {width: Math.ceil((w + s) * q), height: Math.ceil(s * .5 * q)}), k2 = o.getContext('2d', {willReadFrequently: true});
  k2.direction = 'ltr'; k2.scale(q, q); k2.font = c.font; k2.letterSpacing = c.letterSpacing; k2.fillText(name, m.actualBoundingBoxLeft + s * .1, s * .42);
  const d = k2.getImageData(0, 0, o.width, o.height).data;
  find: for (let x = o.width - 1; x >= 0; x--) for (let y = o.height - 1; y >= 0; y--) if (d[(y * o.width + x) * 4 + 3] > 90) { L.ex = L.x + x / q - m.actualBoundingBoxLeft - s * .1; L.ey = L.y + y / q - s * .42; EDGE[id] = [L.ex - L.x, L.ey - L.y]; break find; }
  return L;
}
/* کشیدگی آخر: از آخرین حرف بیرون می‌زند، می‌چرخد، زیر اسم می‌رود و با یک ضربه تمام می‌شود */
function tail(L, who) {
  const x1 = L.ex - L.s * .012, y1 = L.ey, d = L.y + Math.max(L.down * .62, L.s * .16), x0 = L.x, s = L.s;
  return who === 'm'
    ? [[[x1, y1], [x1 + s*.34, y1 - s*.20], [x1 + s*.36, d - s*.03], [x1 - L.w*.42, d + s*.015]], [[x1 - L.w*.42, d + s*.015], [x0 - s*.05, d + s*.05], [x0 - s*.12, d + s*.20], [x0 + L.w*.30, d + s*.135]], [[x0 + L.w*.30, d + s*.135], [x0 + L.w*.62, d + s*.075], [x1 - s*.05, d + s*.03], [x1 + s*.42, d - s*.03]]]
    : [[[x1, y1], [x1 + s*.50, y1 - s*.10], [x1 + s*.62, y1 - s*.52], [x1 + s*.28, y1 - s*.48]], [[x1 + s*.28, y1 - s*.48], [x1 - s*.04, y1 - s*.44], [x1 + s*.22, d + s*.04], [x1 - L.w*.36, d + s*.05]], [[x1 - L.w*.36, d + s*.05], [x0 + L.w*.22, d + s*.05], [x0 - s*.02, d + s*.10], [x0 + s*.06, d + s*.16]]];
}
function stroke(c, segs, s, who, t) {
  const P = []; segs.forEach(b => { for (let i = 0; i <= 60; i++) P.push(bez(b, i / 60)); }); const n = Math.floor(P.length * t); if (n < 3) return;
  const A = [], B = []; for (let i = 0; i < n; i++) {
    const a = P[Math.max(i - 1, 0)], b = P[Math.min(i + 1, P.length - 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, q = i / (P.length - 1);
    const nib = Math.abs(dx / l * .30 + dy / l * .95), w = s * (.0060 + .0125 * nib * Math.sin(Math.PI * Math.min(1, q * 1.02)) + (who === 'm' ? .010 * Math.exp(-(((q - .80) / .10) ** 2)) : .007 * Math.exp(-(((q - .58) / .12) ** 2)))) * Math.min(1, (1 - q) * 9 + .12);
    A.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]); B.unshift([P[i][0] + dy / l * w, P[i][1] - dx / l * w]);
  }
  c.beginPath(); A.concat(B).forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
}
function emza(cv, name, who, o = {}) {
  const W = o.W || cv.clientWidth, H = o.H || cv.clientHeight, r = o.W ? cv.width / o.W : Math.min(3, devicePixelRatio || 1), t = o.t ?? 1; if (!o.W && (cv.width !== Math.round(W * r) || cv.height !== Math.round(H * r))) { cv.width = Math.round(W * r); cv.height = Math.round(H * r); }
  const c = cv.getContext('2d'); c.setTransform(r, 0, 0, r, 0, 0); c.clearRect(0, 0, W, H); c.textBaseline = 'alphabetic'; c.direction = 'ltr'; c.textAlign = 'left';
  c.translate(W / 2, H / 2); c.rotate(PEN[who].tilt); c.translate(-W / 2, -H / 2);
  const L = layout(c, name, who, W, H), g = c.createLinearGradient(L.x, 0, L.x + L.w, L.s * .4); (o.ink || ['#ffffff', '#dff3ea', '#B4E3CE']).forEach((k, i, a) => g.addColorStop(i / (a.length - 1), k)); c.fillStyle = g;
  if (o.glow) { c.shadowColor = o.glow; c.shadowBlur = L.s * .16 * r; }
  const a = Math.min(1, t / .66); c.save(); // نوشتن اسم: لبه‌ی کج مثل حرکت قلم جلو می‌رود
  if (a < 1) { const x = L.x - L.s * .2 + (L.w + L.s * .7) * a; c.beginPath(); c.moveTo(-W, -H); c.lineTo(x + L.s * .45, -H * .2); c.lineTo(x - L.s * .35, H * 1.2); c.lineTo(-W, H * 2); c.closePath(); c.clip(); }
  c.fillText(name, L.x, L.y); c.restore(); if (t > .66) stroke(c, tail(L, who), L.s, who, (t - .66) / .34); c.letterSpacing = '0px';
}
