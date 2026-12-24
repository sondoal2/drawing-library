/* أربع طرق لرسم الشجر بلغة موقع كازا DNA:
   أرضية #161616، أبيض #F3F3ED، بلا ألوان، خط الأرض الأثقل (3) ثم 1.5 / 1 / 0.6 بكسل.
   كل القياسات بالمتر وكل الشجر بنفس المقياس. */
(function () {
  const W = '#F3F3ED';
  const f = n => (+n).toFixed(2);
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const S = (w, x) => `fill="none" stroke="${W}" stroke-width="${w}" vector-effect="non-scaling-stroke" stroke-linecap="round" ${x || ''}`;
  const line = (d, w, x) => d ? `<path d="${d}" ${S(w, x)}/>` : '';
  const solid = (d, op) => d ? `<path d="${d}" fill="${W}"${op ? ` opacity="${op}"` : ''}/>` : '';
  const dot = (x, y, r) => `M${f(x - r)} ${f(y)}a${r} ${r} 0 1 0 ${f(2 * r)} 0a${r} ${r} 0 1 0 ${f(-2 * r)} 0Z`;
  function leaf(x, y, a, L, w) {
    const tx = x + Math.cos(a) * L, ty = y + Math.sin(a) * L, mx = (x + tx) / 2, my = (y + ty) / 2, nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
    return `M${f(x)} ${f(y)}Q${f(mx + nx)} ${f(my + ny)} ${f(tx)} ${f(ty)}Q${f(mx - nx)} ${f(my - ny)} ${f(x)} ${f(y)}Z`;
  }
  function qpt(B, C, T, t) { const u = 1 - t; return [u * u * B[0] + 2 * u * t * C[0] + t * t * T[0], u * u * B[1] + 2 * u * t * C[1] + t * t * T[1]]; }
  function qtan(B, C, T, t) { const u = 1 - t; const x = 2 * u * (C[0] - B[0]) + 2 * t * (T[0] - C[0]), y = 2 * u * (C[1] - B[1]) + 2 * t * (T[1] - C[1]); const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }

  /* هيكل الشجرة العريضة الورق: جذع ثم تفرعات، مضبوط على الارتفاع وعرض التاج الحقيقيين */
  function skeleton(o, r, depthMax) {
    const segs = [], tips = [], th = o.h * o.fork;
    (function grow(x, y, ang, len, d) {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      segs.push([x, y, x2, y2, d]);
      if (d >= depthMax) { tips.push([x2, y2, ang]); return; }
      const n = d === 0 ? o.first : 2;
      for (let i = 0; i < n; i++) {
        const a = ang + (i / (n - 1) - .5) * 2 * o.spread * (d === 0 ? 1 : .72) + (r() - .5) * .3;
        grow(x2, y2, a, d === 0 ? (o.h - th) * .42 : len * (.66 + r() * .14), d + 1);
      }
    })(0, 0, -Math.PI / 2, th, 0);
    let mx = 0, miny = 0;
    segs.forEach(s => { mx = Math.max(mx, Math.abs(s[2])); miny = Math.min(miny, s[3]); });
    const sx = o.cw / 2 * .95 / mx, sy = (o.h * .97 - th) / (-th - miny);
    const X = x => x * sx, Y = y => y < -th ? -th + (y + th) * sy : y;
    segs.forEach(s => { s[0] = X(s[0]); s[1] = Y(s[1]); s[2] = X(s[2]); s[3] = Y(s[3]); });
    tips.forEach(t => { t[0] = X(t[0]); t[1] = Y(t[1]); });
    return { segs, tips, th };
  }
  function drawSegs(k, maxDepth, wf) {
    let out = '';
    [1.5, 1, .6].forEach(w => {
      let d = '';
      k.segs.forEach(g => { if (g[4] <= maxDepth && wf(g[4]) === w) d += `M${f(g[0])} ${f(g[1])}L${f(g[2])} ${f(g[3])}`; });
      out += line(d, w);
    });
    return out;
  }
  const wStd = d => d === 0 ? 1.5 : d < 3 ? 1 : .6;

  /* تيجان النخل: مروحة وريش */
  function fanLeaves(o, r) {
    const cy = -(o.h - o.cw * .45), R = o.cw / 2, lean = (r() - .5) * 1.2, n = 13, L = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * Math.PI * 1.55 + (r() - .5) * .15;
      const px = lean + Math.cos(a) * R * .42, py = cy + Math.sin(a) * R * .42;
      L.push({ a, px, py, len: R * (.5 + r() * .12) });
    }
    return { cx: lean, cy, R, L };
  }
  function fronds(o, r) {
    const ty = -(o.h - o.cw * .4), R = o.cw / 2, lean = (r() - .5) * .7, n = 13, F = [];
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * Math.PI * 1.3 + (r() - .5) * .12, L = R * (.86 + r() * .2);
      const B = [lean, ty], T = [lean + Math.cos(a) * L, ty + Math.sin(a) * L * .8 + L * .32 * Math.abs(Math.cos(a))];
      const C = [lean + Math.cos(a) * L * .5, ty + Math.sin(a) * L * .9 - L * .18];
      F.push({ B, C, T, L });
    }
    return { cx: lean, cy: ty, F };
  }
  const trunkLine = (cx, cy, w) => line(`M0 0Q${f(cx * 1.6)} ${f(cy * .5)} ${f(cx)} ${f(cy)}`, w);
  function trunkScales(cx, cy, tw) {
    let d = '';
    for (let y = -.35; y > cy + .3; y -= .46) {
      const t = y / cy, x = 2 * (1 - t) * t * cx * 1.6 + t * t * cx;
      d += `M${f(x - tw / 2)} ${f(y - .2)}Q${f(x)} ${f(y + .32)} ${f(x + tw / 2)} ${f(y - .2)}`;
    }
    return line(d, .6);
  }

  /* ===== 1 · ورق — كل ورقة مرسومة، بلا حدّ للتاج ===== */
  const A = {
    broad(o, r) {
      const k = skeleton(o, r, 4); let lv = '';
      k.segs.forEach(g => {
        if (g[4] < 3) return;
        const L = Math.hypot(g[2] - g[0], g[3] - g[1]), a = Math.atan2(g[3] - g[1], g[2] - g[0]), n = Math.max(2, Math.round(L / o.lstep));
        for (let i = 1; i <= n; i++) {
          const t = i / n, x = g[0] + (g[2] - g[0]) * t, y = g[1] + (g[3] - g[1]) * t;
          lv += leaf(x, y, a + .9, o.ll, o.lw) + leaf(x, y, a - .9, o.ll, o.lw);
        }
      });
      k.tips.forEach(t => { lv += leaf(t[0], t[1], t[2], o.ll, o.lw); });
      let pl = dot(0, 0, .14); const R = o.cw / 2;
      for (let i = 0; i < o.pn; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * R; pl += leaf(Math.cos(a) * d, Math.sin(a) * d, r() * 6.283, o.ll, o.lw); }
      return { e: drawSegs(k, 4, wStd) + solid(lv), p: solid(pl) };
    },
    fan(o, r) {
      const c = fanLeaves(o, r); let st = '', lv = '', pl = dot(0, 0, .14);
      c.L.forEach(l => {
        st += `M${f(c.cx)} ${f(c.cy)}L${f(l.px)} ${f(l.py)}`;
        for (let k = 0; k < 9; k++) lv += leaf(l.px, l.py, l.a + (k / 8 - .5) * 1.25, l.len, .07);
      });
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; for (let k = 0; k < 7; k++) pl += leaf(Math.cos(a) * c.R * .4, Math.sin(a) * c.R * .4, a + (k / 6 - .5) * 1.1, c.R * .55, .07); }
      return { e: trunkLine(c.cx, c.cy, 1.5) + line(st, .6) + solid(lv), p: solid(pl) };
    },
    feather(o, r) {
      const c = fronds(o, r); let st = '', lv = '', pl = dot(0, 0, .2);
      c.F.forEach(q => {
        st += `M${f(q.B[0])} ${f(q.B[1])}Q${f(q.C[0])} ${f(q.C[1])} ${f(q.T[0])} ${f(q.T[1])}`;
        const n = Math.round(q.L / .34);
        for (let i = 2; i <= n; i++) {
          const t = i / n, p = qpt(q.B, q.C, q.T, t), tg = qtan(q.B, q.C, q.T, t), a = Math.atan2(tg[1], tg[0]), len = q.L * .2 * Math.sin(Math.PI * Math.pow(t, .75)) + .12;
          lv += leaf(p[0], p[1], a + 1.05, len, .05) + leaf(p[0], p[1], a - 1.05, len, .05);
        }
      });
      const R = o.cw / 2;
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.283 + r() * .2;
        for (let j = 2; j <= 12; j++) { const d = R * j / 12, x = Math.cos(a) * d, y = Math.sin(a) * d, len = R * .2 * Math.sin(Math.PI * Math.pow(j / 12, .75)) + .12; pl += leaf(x, y, a + 1.05, len, .05) + leaf(x, y, a - 1.05, len, .05); }
      }
      return { e: trunkLine(c.cx, c.cy, 1.5) + line(st, .6) + solid(lv), p: solid(pl) };
    }
  };

  /* ===== 2 · حراشف — الشكل مملوء بوحدة واحدة مكررة، والحافة من الحراشف نفسها ===== */
  function scales(inside, x0, x1, y0, y1, sw, sh) {
    let d = '', row = 0;
    for (let y = y0; y <= y1; y += sh * .62, row++)
      for (let x = x0 + (row % 2 ? sw / 2 : 0); x <= x1; x += sw)
        if (inside(x, y - sh * .4)) d += `M${f(x - sw / 2)} ${f(y)}Q${f(x)} ${f(y - sh * 1.5)} ${f(x + sw / 2)} ${f(y)}`;
    return d;
  }
  function rings(R, sw, sh) {
    let d = '';
    for (let rr = sw * .9; rr <= R; rr += sh * .8) {
      const n = Math.max(5, Math.round(6.283 * rr / sw)), da = 3.1416 / n, off = (Math.round(rr / sh) % 2) * da;
      for (let i = 0; i < n; i++) {
        const a = i / n * 6.283 + off;
        d += `M${f(Math.cos(a - da) * rr)} ${f(Math.sin(a - da) * rr)}Q${f(Math.cos(a) * (rr + sh * 1.2))} ${f(Math.sin(a) * (rr + sh * 1.2))} ${f(Math.cos(a + da) * rr)} ${f(Math.sin(a + da) * rr)}`;
      }
    }
    return d;
  }
  const B = {
    broad(o, r) {
      const k = skeleton(o, r, 2), cy = -(o.h - o.ch / 2), rx = o.cw / 2, ry = o.ch / 2;
      const lobes = o.lobes || [[0, 0, 1, 1]];
      const inside = (x, y) => lobes.some(l => Math.pow((x - l[0] * rx) / (l[2] * rx), 2) + Math.pow((y - cy - l[1] * ry) / (l[3] * ry), 2) < 1);
      return {
        e: drawSegs(k, 1, wStd) + line(scales(inside, -rx, rx, cy - ry, cy + ry + .3, o.sw, o.sh), .6),
        p: solid(dot(0, 0, .14)) + line(rings(rx, o.sw, o.sh), .6)
      };
    },
    fan(o, r) {
      const c = fanLeaves(o, r); let d = '';
      c.L.forEach(l => {
        const R = l.len + c.R * .42;
        for (let k = 0; k <= 6; k++) { const aa = l.a + (k / 6 - .5) * .62; d += `M${f(c.cx + Math.cos(aa) * c.R * .12)} ${f(c.cy + Math.sin(aa) * c.R * .12)}L${f(c.cx + Math.cos(aa) * R)} ${f(c.cy + Math.sin(aa) * R)}`; }
      });
      let pl = '';
      for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; pl += `M${f(Math.cos(a) * .25)} ${f(Math.sin(a) * .25)}L${f(Math.cos(a) * c.R)} ${f(Math.sin(a) * c.R)}`; }
      return { e: trunkScales(c.cx, c.cy, .5) + line(d, .6), p: line(pl, .6) };
    },
    feather(o, r) {
      const c = fronds(o, r); let d = '';
      c.F.forEach(q => {
        const n = Math.round(q.L / .3);
        for (let i = 1; i <= n; i++) {
          const t = i / n, p = qpt(q.B, q.C, q.T, t), tg = qtan(q.B, q.C, q.T, t), nx = -tg[1], ny = tg[0], w = q.L * .13 * Math.sin(Math.PI * Math.pow(t, .75)) + .08;
          d += `M${f(p[0] + nx * w - tg[0] * .25)} ${f(p[1] + ny * w - tg[1] * .25)}L${f(p[0])} ${f(p[1])}L${f(p[0] - nx * w - tg[0] * .25)} ${f(p[1] - ny * w - tg[1] * .25)}`;
        }
      });
      const R = o.cw / 2; let pl = '';
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.283, cs = Math.cos(a), sn = Math.sin(a);
        for (let j = 2; j <= 14; j++) { const dd = R * j / 14, w = R * .13 * Math.sin(Math.PI * Math.pow(j / 14, .75)) + .08; pl += `M${f(cs * (dd - .25) - sn * w)} ${f(sn * (dd - .25) + cs * w)}L${f(cs * dd)} ${f(sn * dd)}L${f(cs * (dd - .25) + sn * w)} ${f(sn * (dd - .25) - cs * w)}`; }
      }
      return { e: trunkScales(c.cx, c.cy, .8) + line(d, .6), p: solid(dot(0, 0, .2)) + line(pl, .6) };
    }
  };

  /* ===== 3 · شبح — جذع خط، تاج طبقات بياض شفاف، ورمز المخطط نقطة ودائرة منقطة ===== */
  function blob(cx, cy, rx, ry, r) {
    const n = 9, p = [];
    for (let i = 0; i < n; i++) { const a = i / n * 6.283, k = .72 + r() * .5; p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]); }
    let d = `M${f((p[n - 1][0] + p[0][0]) / 2)} ${f((p[n - 1][1] + p[0][1]) / 2)}`;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; }
    return d + 'Z';
  }
  const ghostPlan = R => `<circle r="${f(R)}" fill="${W}" opacity=".07"/><circle r="${f(R)}" ${S(.6, 'stroke-dasharray="6 5"')}/>` + solid(dot(0, 0, .14));
  const C = {
    broad(o, r) {
      const k = skeleton(o, r, 3); let s = '';
      k.tips.forEach(t => {
        const rr = o.cw * (.13 + r() * .1);
        s += solid(blob(t[0] + (r() - .5) * .6, t[1] + (r() - .5) * .6, rr, rr * (.75 + r() * .3), r), .09);
      });
      return { e: s + drawSegs(k, 3, d => d === 0 ? 1 : .6), p: ghostPlan(o.cw / 2) };
    },
    fan(o, r) {
      const c = fanLeaves(o, r); let s = '';
      c.L.forEach(l => {
        const L = l.len + c.R * .42, x = c.cx + Math.cos(l.a) * L / 2, y = c.cy + Math.sin(l.a) * L / 2;
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(L / 2)}" ry="${f(L * .2)}" transform="rotate(${f(l.a * 57.2958)} ${f(x)} ${f(y)})" fill="${W}" opacity=".09"/>`;
      });
      return { e: s + trunkLine(c.cx, c.cy, 1), p: ghostPlan(c.R) };
    },
    feather(o, r) {
      const c = fronds(o, r); let s = '';
      c.F.forEach(q => { s += `<path d="M${f(q.B[0])} ${f(q.B[1])}Q${f(q.C[0])} ${f(q.C[1])} ${f(q.T[0])} ${f(q.T[1])}" fill="none" stroke="${W}" stroke-width=".7" stroke-linecap="round" opacity=".11"/>`; });
      return { e: s + trunkLine(c.cx, c.cy, 1.5), p: ghostPlan(o.cw / 2) };
    }
  };

  /* ===== 4 · هيكل — البنية فقط: جذع وفروع تنتهي بنقطة، بلا تاج ===== */
  const D = {
    broad(o, r) {
      const k = skeleton(o, r, 5); let tips = '', pl = '', pd = dot(0, 0, .14);
      const n = k.tips.length;
      k.tips.forEach((t, i) => {
        tips += dot(t[0], t[1], .07);
        const a = i * 2.39996, d = Math.min(o.cw / 2, Math.abs(t[0]) * .8 + o.cw * .12);
        pl += `M0 0L${f(Math.cos(a) * d)} ${f(Math.sin(a) * d)}`;
        pd += dot(Math.cos(a) * d, Math.sin(a) * d, .07);
      });
      return { e: drawSegs(k, 5, wStd) + solid(tips), p: line(pl, .6) + solid(pd) };
    },
    fan(o, r) {
      const c = fanLeaves(o, r); let d = '', tp = '', pl = '', pd = dot(0, 0, .14);
      c.L.forEach(l => { const L = l.len + c.R * .42, x = c.cx + Math.cos(l.a) * L, y = c.cy + Math.sin(l.a) * L; d += `M${f(c.cx)} ${f(c.cy)}L${f(x)} ${f(y)}`; tp += dot(x, y, .07); });
      for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; pl += `M0 0L${f(Math.cos(a) * c.R)} ${f(Math.sin(a) * c.R)}`; pd += dot(Math.cos(a) * c.R, Math.sin(a) * c.R, .07); }
      return { e: trunkLine(c.cx, c.cy, 1.5) + line(d, .6) + solid(tp), p: line(pl, .6) + solid(pd) };
    },
    feather(o, r) {
      const c = fronds(o, r); let d = '', tp = '', pl = '', pd = dot(0, 0, .2);
      c.F.forEach(q => { d += `M${f(q.B[0])} ${f(q.B[1])}Q${f(q.C[0])} ${f(q.C[1])} ${f(q.T[0])} ${f(q.T[1])}`; tp += dot(q.T[0], q.T[1], .07); });
      const R = o.cw / 2;
      for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283; pl += `M0 0L${f(Math.cos(a) * R)} ${f(Math.sin(a) * R)}`; pd += dot(Math.cos(a) * R, Math.sin(a) * R, .07); }
      return { e: trunkLine(c.cx, c.cy, 1.5) + line(d, 1) + solid(tp), p: line(pl, .6) + solid(pd) };
    }
  };

  /* ===== اللوحة ===== */
  const TREES = [
    { kind: 'fan', label: 'FAN PALM', x: 3.2, h: 18, cw: 3.6, seed: 7 },
    { kind: 'broad', label: 'FICUS', x: 10.6, h: 8, cw: 7, ch: 6, fork: .36, first: 3, spread: .8, ll: .5, lw: .2, lstep: .42, pn: 150, sw: .62, sh: .5, seed: 21 },
    { kind: 'feather', label: 'DATE PALM', x: 20.6, h: 12, cw: 9, seed: 4 },
    { kind: 'broad', label: 'JACARANDA', x: 31.6, h: 10, cw: 9.5, ch: 5.5, fork: .3, first: 3, spread: 1.05, ll: .3, lw: .09, lstep: .26, pn: 260, sw: .44, sh: .36, lobes: [[-.5, .15, .55, .7], [.5, .12, .55, .7], [0, -.2, .6, .8]], seed: 13 }
  ];
  const WIDTH = 37.6, TOP = 19.4, PY = 7, BOTTOM = 12.6;
  function sheet(way, seedShift) {
    let s = '<div class="pos">' + [5, 10, 15].map(m => `<i style="top:${f((TOP - m) / (TOP + BOTTOM) * 100)}%">${m}</i>`).join('');
    s += `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-TOP} ${WIDTH} ${TOP + BOTTOM}" style="display:block;width:100%;height:auto">`;
    s += `<path d="M1.6 -5H${WIDTH}M1.6 -10H${WIDTH}M1.6 -15H${WIDTH}" fill="none" stroke="#6A6B6F" stroke-width=".6" stroke-dasharray="6 5" vector-effect="non-scaling-stroke"/>`;
    TREES.forEach(t => {
      const g = way[t.kind](t, rng(t.seed + seedShift));
      s += `<g transform="translate(${t.x} 0)">${g.e}</g><g transform="translate(${t.x} ${PY})">${g.p}</g>`;
    });
    s += `<path d="M0 0H${WIDTH}" fill="none" stroke="${W}" stroke-width="3" vector-effect="non-scaling-stroke"/></svg></div>`;
    s += '<div class="lab">' + TREES.map((t, i) => `<span style="left:${f(t.x / WIDTH * 100)}%">0${i + 1} ${t.label}<br>${t.h} m</span>`).join('') + '</div>';
    return s;
  }
  [['way-a', A, 0], ['way-b', B, 0], ['way-c', C, 0], ['way-d', D, 0]].forEach(w => {
    const el = document.getElementById(w[0]);
    if (el) el.innerHTML = sheet(w[1], w[2]);
  });
})();
