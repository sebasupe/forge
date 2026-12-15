// language: JavaScript, file: js/charts.js, target: browser (Forge PWA)
// Gráficas ligeras en canvas: línea y barras. Sin librerías externas.
(function () {
  const FONT = '11px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif';
  const MUTED = '#8E8EA3';
  const GRID = 'rgba(255,255,255,0.07)';

  function setup(canvas, height) {
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const parent = canvas.parentElement;
    const width = canvas.clientWidth || (parent ? parent.clientWidth : 300) || 300;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.round(height * dpr);
    canvas.style.width = '100%';
    canvas.style.height = height + 'px';
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.font = FONT;
    return { ctx, w: width, h: height };
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function compact(n) {
    const abs = Math.abs(n);
    if (abs >= 1000000) return (n / 1000000).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + 'M';
    if (abs >= 1000) return (n / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 }) + 'k';
    return n.toLocaleString('es-CO', { maximumFractionDigits: abs < 10 ? 1 : 0 });
  }

  function niceMax(v) {
    if (!(v > 0)) return 1;
    const exp = Math.floor(Math.log10(v));
    const base = Math.pow(10, exp);
    const f = v / base;
    let nf;
    if (f <= 1) nf = 1;
    else if (f <= 2) nf = 2;
    else if (f <= 2.5) nf = 2.5;
    else if (f <= 5) nf = 5;
    else nf = 10;
    return nf * base;
  }

  function empty(ctx, w, h, text) {
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = FONT;
    const words = String(text).split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? line + ' ' + word : word;
      if (ctx.measureText(test).width > w - 40 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    const lh = 16;
    const startY = h / 2 - ((lines.length - 1) * lh) / 2;
    lines.forEach((l, i) => ctx.fillText(l, w / 2, startY + i * lh));
  }

  function line(canvas, points, opts) {
    if (!canvas) return;
    opts = opts || {};
    const color = opts.color || '#C9F73A';
    const height = opts.height || 210;
    const { ctx, w, h } = setup(canvas, height);
    if (!points || points.length === 0) {
      empty(ctx, w, h, opts.emptyText || 'Sin datos aún');
      return;
    }

    const pad = { l: 46, r: 18, t: 18, b: 28 };
    const plotW = Math.max(10, w - pad.l - pad.r);
    const plotH = Math.max(10, h - pad.t - pad.b);
    const values = points.map(p => Number(p.y) || 0);
    const minV = Math.min.apply(null, values);
    const maxV = Math.max.apply(null, values);
    let lo, hi;
    if (maxV === minV) {
      if (maxV === 0) { lo = 0; hi = 1; }
      else { lo = Math.max(0, maxV - Math.abs(maxV) * 0.15); hi = maxV + Math.abs(maxV) * 0.15; }
    } else {
      const range = maxV - minV;
      lo = Math.max(0, minV - range * 0.18);
      hi = maxV + range * 0.12;
    }
    const span = hi - lo || 1;
    const yOf = v => pad.t + plotH - ((v - lo) / span) * plotH;
    const xOf = i => points.length === 1 ? pad.l + plotW / 2 : pad.l + (i * plotW) / (points.length - 1);

    // Rejilla y etiquetas Y
    ctx.font = FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let i = 0; i < 4; i++) {
      const val = lo + (span * i) / 3;
      const y = pad.t + plotH - (plotH * i) / 3;
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, Math.round(y) + 0.5);
      ctx.lineTo(pad.l + plotW, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillStyle = MUTED;
      ctx.fillText(compact(val), pad.l - 8, y);
    }

    // Área degradada
    const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + plotH);
    grad.addColorStop(0, hexA(color, 0.26));
    grad.addColorStop(1, hexA(color, 0));
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = xOf(i), y = yOf(values[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(xOf(points.length - 1), pad.t + plotH);
    ctx.lineTo(xOf(0), pad.t + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    // Línea
    ctx.beginPath();
    points.forEach((p, i) => {
      const x = xOf(i), y = yOf(values[i]);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();

    // Puntos
    points.forEach((p, i) => {
      const x = xOf(i), y = yOf(values[i]);
      const last = i === points.length - 1;
      ctx.beginPath();
      ctx.arc(x, y, last ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fillStyle = last ? color : '#15151C';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.fill();
      ctx.stroke();
    });

    // Etiquetas X (máximo 4, sin solapar)
    const n = points.length;
    let idxs;
    if (n <= 4) idxs = points.map((_, i) => i);
    else if (n <= 7) idxs = [0, Math.round((n - 1) / 2), n - 1];
    else idxs = [0, Math.round((n - 1) / 3), Math.round((2 * (n - 1)) / 3), n - 1];
    idxs = Array.from(new Set(idxs));
    ctx.fillStyle = MUTED;
    ctx.textBaseline = 'top';
    idxs.forEach((idx, k) => {
      const x = xOf(idx);
      const label = String(points[idx].label || '');
      if (k === 0 && idx !== n - 1) { ctx.textAlign = 'left'; ctx.fillText(label, Math.max(2, x - 4), pad.t + plotH + 9); }
      else if (k === idxs.length - 1 && idx !== 0) { ctx.textAlign = 'right'; ctx.fillText(label, Math.min(w - 2, x + 4), pad.t + plotH + 9); }
      else { ctx.textAlign = 'center'; ctx.fillText(label, x, pad.t + plotH + 9); }
    });

    // Valor de la última sesión
    const lastX = xOf(n - 1), lastY = yOf(values[n - 1]);
    const lastText = (opts.formatLast ? opts.formatLast(values[n - 1]) : compact(values[n - 1]));
    ctx.font = '600 11px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif';
    ctx.fillStyle = color;
    ctx.textBaseline = 'bottom';
    ctx.textAlign = 'right';
    ctx.fillText(lastText, Math.min(w - 4, lastX + 10), Math.max(11, lastY - 9));
  }

  function bars(canvas, items, opts) {
    if (!canvas) return;
    opts = opts || {};
    const color = opts.color || '#C9F73A';
    const height = opts.height || 200;
    const { ctx, w, h } = setup(canvas, height);
    if (!items || items.length === 0 || items.every(it => !(it.value > 0))) {
      empty(ctx, w, h, opts.emptyText || 'Sin datos aún');
      return;
    }

    const pad = { l: 42, r: 10, t: 22, b: 26 };
    const plotW = Math.max(10, w - pad.l - pad.r);
    const plotH = Math.max(10, h - pad.t - pad.b);
    const maxValue = Math.max.apply(null, items.map(it => Number(it.value) || 0));
    const top = niceMax(maxValue);

    ctx.font = FONT;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (let i = 0; i < 3; i++) {
      const val = (top * i) / 2;
      const y = pad.t + plotH - (plotH * i) / 2;
      ctx.strokeStyle = GRID;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(pad.l, Math.round(y) + 0.5);
      ctx.lineTo(pad.l + plotW, Math.round(y) + 0.5);
      ctx.stroke();
      ctx.fillStyle = MUTED;
      ctx.fillText(compact(val), pad.l - 8, y);
    }

    const n = items.length;
    const slot = plotW / n;
    const barW = Math.min(30, Math.max(8, slot * 0.56));
    items.forEach((it, i) => {
      const value = Number(it.value) || 0;
      const cx = pad.l + slot * i + slot / 2;
      const barH = Math.max(value > 0 ? 3 : 0, (value / top) * plotH);
      const x = cx - barW / 2;
      const y = pad.t + plotH - barH;
      const isLast = i === n - 1;
      ctx.fillStyle = value > 0 ? (isLast ? color : hexA(color, 0.34)) : 'rgba(255,255,255,0.06)';
      if (barH > 0) {
        roundRect(ctx, x, y, barW, barH, 6);
        ctx.fill();
      } else {
        roundRect(ctx, x, pad.t + plotH - 3, barW, 3, 1.5);
        ctx.fill();
      }
      if (value > 0 && n <= 8) {
        ctx.font = '600 10px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif';
        ctx.fillStyle = isLast ? color : MUTED;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'bottom';
        ctx.fillText(opts.formatValue ? opts.formatValue(value) : compact(value), cx, Math.max(10, y - 5));
      }
      ctx.font = FONT;
      ctx.fillStyle = MUTED;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(String(it.label || ''), cx, pad.t + plotH + 8);
    });
  }

  function hexA(hex, a) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!m) return 'rgba(201,247,58,' + a + ')';
    const r = parseInt(m[1], 16), g = parseInt(m[2], 16), b = parseInt(m[3], 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a + ')';
  }

  const BOLD = '800 29px -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Segoe UI", sans-serif';

  // Anillo de progreso con valor central (0..1). Para resúmenes tipo historia.
  function ring(canvas, ratio, opts) {
    if (!canvas) return;
    opts = opts || {};
    const color = opts.color || '#C9F73A';
    const height = opts.height || 168;
    const { ctx, w, h } = setup(canvas, height);
    const cx = w / 2, cy = h / 2;
    const thickness = opts.thickness || 13;
    const r = Math.max(8, Math.min(w, h) / 2 - thickness / 2 - 6);
    ctx.lineWidth = thickness;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();
    const p = Math.max(0, Math.min(1, Number(ratio) || 0));
    if (p > 0.001) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2);
      ctx.strokeStyle = color;
      ctx.stroke();
    }
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = opts.ink || '#F5F5F7';
    ctx.font = opts.font || BOLD;
    ctx.fillText(String(opts.label == null ? Math.round(p * 100) + '%' : opts.label), cx, cy - (opts.sub ? 9 : 0));
    if (opts.sub) {
      ctx.font = FONT;
      ctx.fillStyle = MUTED;
      ctx.fillText(String(opts.sub), cx, cy + 17);
    }
  }

  // Dona por categorías (reparto muscular, etc.). segments: [{ label, value, color }]
  function donut(canvas, segments, opts) {
    if (!canvas) return;
    opts = opts || {};
    const height = opts.height || 196;
    const { ctx, w, h } = setup(canvas, height);
    const items = (segments || []).filter(s => s && Number(s.value) > 0);
    if (!items.length) {
      empty(ctx, w, h, opts.emptyText || 'Sin datos aún');
      return;
    }
    const total = items.reduce((a, s) => a + Number(s.value), 0);
    const cx = w / 2, cy = h / 2;
    const thickness = opts.thickness || Math.max(20, Math.min(30, Math.min(w, h) * 0.17));
    const r = Math.max(8, Math.min(w, h) / 2 - thickness / 2 - 4);
    const gap = items.length > 1 ? 0.03 : 0;
    let a0 = -Math.PI / 2;
    items.forEach(s => {
      const sweep = (Number(s.value) / total) * Math.PI * 2;
      const a1 = a0 + sweep;
      ctx.beginPath();
      if (sweep > gap * 2 + 0.02) ctx.arc(cx, cy, r, a0 + gap, a1 - gap);
      else ctx.arc(cx, cy, r, a0, a1);
      ctx.strokeStyle = s.color || color;
      ctx.lineWidth = thickness;
      ctx.lineCap = 'butt';
      ctx.stroke();
      a0 = a1;
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F5F5F7';
    ctx.font = opts.font || '800 26px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif';
    ctx.fillText(String(opts.label != null ? opts.label : total), cx, cy - (opts.sub ? 9 : 0));
    if (opts.sub) {
      ctx.font = FONT;
      ctx.fillStyle = MUTED;
      ctx.fillText(String(opts.sub), cx, cy + 15);
    }
  }

  window.ForgeCharts = { line, bars, ring, donut };
})();
