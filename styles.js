/* ثلاث لغات رسم جديدة (تجربة) على أرضية كازا DNA: بيرلي ماركس · لينا · زربية.
   نفس الشجر الأربع: مروحة 18 م، فيكوس 8 م، نخلة 12 م، جكرندا 10 م. */
(function () {
  const f = n => (+n).toFixed(2);
  const W1 = '#F3F3ED', G1 = '#C9CACD', G2 = '#A6A7AB', G3 = '#8C8D91', G4 = '#6A6B6F', G5 = '#4A4B4E';
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const NS = 'vector-effect="non-scaling-stroke"';
  const TREES = [
    { label: 'FAN PALM', h: 18, x: 3.2 }, { label: 'FICUS', h: 8, x: 10.6 },
    { label: 'DATE PALM', h: 12, x: 20.6 }, { label: 'JACARANDA', h: 10, x: 31.6 }
  ];
  const WIDTH = 37.6, TOP = 19.4, BOTTOM = 1.6;
  const labels = () => '<div class="lab">' + TREES.map((t, i) => `<span style="left:${f(t.x / WIDTH * 100)}%">0${i + 1} ${t.label}<br>${t.h} m</span>`).join('') + '</div>';
  const elev = inner => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${-TOP} ${WIDTH} ${TOP + BOTTOM}" style="display:block;width:100%;height:auto">${inner}</svg>`;

  /* ---------- بيرلي ماركس: المخطط كلوحة ---------- */
  function amoeba(cx, cy, rx, ry, seed) {
    const r = rng(seed), H = [2, 3, 4, 5].map(k => [k, .1 + r() * .16, r() * 6.283]);
    const n = 72, p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283; let k = 1;
      H.forEach(h => { k += h[1] * Math.sin(h[0] * a + h[2]); });
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${f((p[n - 1][0] + p[0][0]) / 2)} ${f((p[n - 1][1] + p[0][1]) / 2)}`;
    for (let i = 0; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`; }
    return d + 'Z';
  }
  function burle() {
    const r = rng(31);
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 52" style="display:block;width:100%;height:auto"><defs>
      <pattern id="bm-dot" width="1.5" height="1.5" patternUnits="userSpaceOnUse"><circle cx=".75" cy=".75" r=".27" fill="${W1}"/></pattern>
      <pattern id="bm-hat" width="1.3" height="1.3" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="1.3" height=".3" fill="${G1}"/></pattern></defs>`;
    s += `<rect x="2.5" y="2.5" width="95" height="47" rx="10" fill="none" stroke="${G4}" stroke-width="1.5"/>`;
    s += `<path d="${amoeba(33, 37, 25, 8, 5)}" fill="url(#bm-dot)"/>`;
    s += `<path d="${amoeba(69, 14, 21, 7.5, 9)}" fill="url(#bm-hat)"/>`;
    s += `<path d="${amoeba(50, 26, 33, 11, 14)}${amoeba(22, 16, 13, 9, 2)}${amoeba(80, 36, 13, 9, 22)}" fill="${W1}"/>`;
    [[22, 16, 7.5, 5.2, 41], [80, 36, 7.8, 5.4, 43], [73, 14, 6, 4, 47], [28, 38, 6, 4, 53]].forEach(q => {
      s += `<path d="${amoeba(q[0], q[1], q[2], q[3], q[4])}" fill="${G5}"/>`;
      for (let i = 0; i < 3; i++) {
        const a = i * 2.1 + r() * .8;
        s += `<path d="${amoeba(q[0] + Math.cos(a) * q[2] * .42, q[1] + Math.sin(a) * q[3] * .42, q[2] * .3, q[3] * .32, q[4] + i + 1)}" fill="${G2}"/>`;
      }
    });
    for (let i = 0; i < 16; i++) s += `<circle cx="${f(8 + r() * 84)}" cy="${f(7 + r() * 38)}" r=".55" fill="${G3}"/>`;
    s += '</svg>';
    const sw = (fill, t) => `<span><svg viewBox="0 0 10 6" width="26" height="16"><rect width="10" height="6" rx="3" fill="${fill}"/></svg>${t}</span>`;
    s += `<div class="leg">${sw(G5, '01 FAN PALM')}${sw(W1, '02 FICUS')}${sw('url(#bm-hat)', '03 DATE PALM')}${sw('url(#bm-dot)', '04 JACARANDA')}</div>`;
    return s;
  }

  /* ---------- لينا: رسم يد حيّ ---------- */
  function lina() {
    const r = rng(77);
    const hand = (pts, amp) => {
      amp = amp == null ? .07 : amp;
      const q = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / .7));
        for (let k = 0; k < n; k++) { const t = k / n; q.push([a[0] + (b[0] - a[0]) * t + (r() - .5) * amp * 2, a[1] + (b[1] - a[1]) * t + (r() - .5) * amp * 2]); }
      }
      q.push(pts[pts.length - 1]);
      let d = `M${f(q[0][0])} ${f(q[0][1])}`;
      for (let i = 1; i < q.length - 1; i++) d += `Q${f(q[i][0])} ${f(q[i][1])} ${f((q[i][0] + q[i + 1][0]) / 2)} ${f((q[i][1] + q[i + 1][1]) / 2)}`;
      return d + `L${f(q[q.length - 1][0])} ${f(q[q.length - 1][1])}`;
    };
    const curly = (cx, cy, rx, ry, k, rho, turns) => {
      let d = ''; const n = 60 * k, ph = r() * 6.283;
      for (let i = 0; i <= n * (turns || 1); i++) {
        const t = i / n * 6.283 + ph, w = rho * (.75 + .5 * Math.sin(t * 2.3 + ph));
        const x = cx + rx * Math.cos(t) * (1 + .06 * Math.sin(3 * t + ph)) + w * Math.cos(k * t), y = cy + ry * Math.sin(t) * (1 + .08 * Math.cos(2 * t)) + w * Math.sin(k * t);
        d += (i ? 'L' : 'M') + f(x) + ' ' + f(y);
      }
      return d;
    };
    let d = '', dots = '';
    const at = (x, fn) => fn(p => [p[0] + x, p[1]]);
    // مروحة
    at(3.2, T => {
      d += hand([[0, 0], [.3, -6], [-.2, -12], [.1, -16.3]].map(T));
      for (let i = 0; i < 15; i++) { const a = -Math.PI / 2 + (i / 14 - .5) * 4.3, L = 1.4 + r() * .6; d += hand([[.1, -16.3], [.1 + Math.cos(a) * L, -16.3 + Math.sin(a) * L]].map(T), .05); }
      for (let i = 0; i < 4; i++) d += hand([[.1, -16.2], [.1 + (r() - .5) * 1.1, -14.9 + r() * .5]].map(T), .05);
    });
    // فيكوس
    at(10.6, T => {
      d += hand([[-.32, 0], [-.18, -2.7]].map(T), .04) + hand([[.3, 0], [.2, -2.7]].map(T), .04);
      d += hand([[-.18, -2.7], [-1.6, -4.4]].map(T)) + hand([[.2, -2.7], [1.5, -4.2]].map(T)) + hand([[0, -2.7], [.1, -5]].map(T));
      const c = T([0, -5.1]);
      d += curly(c[0], c[1], 2.9, 2.3, 13, .5) + curly(c[0] + .2, c[1] + .1, 1.5, 1.1, 7, .45);
    });
    // نخلة
    at(20.6, T => {
      const top = [.35, -9.2];
      d += hand([[0, 0], [-.25, -4.5], top].map(T), .05);
      for (let y = -.6; y > -8.6; y -= .75) { const x = -.25 * Math.sin(-y / 9.2 * 3.1) * .9; d += hand([[x - .28, y], [x + .28, y - .25]].map(T), .03); }
      for (let i = 0; i < 11; i++) {
        const a = -Math.PI / 2 + (i / 10 - .5) * 4, L = 4 + r() * .7, B = top;
        const E = [B[0] + Math.cos(a) * L, B[1] + Math.sin(a) * L * .8 + L * .34 * Math.abs(Math.cos(a))], C = [B[0] + Math.cos(a) * L * .5, B[1] + Math.sin(a) * L * .9 - L * .2];
        const pts = []; for (let k = 0; k <= 8; k++) { const t = k / 8, u = 1 - t; pts.push([u * u * B[0] + 2 * u * t * C[0] + t * t * E[0], u * u * B[1] + 2 * u * t * C[1] + t * t * E[1]]); }
        d += hand(pts.map(T), .05);
        for (let k = 2; k < 8; k++) { const p = pts[k]; d += hand([[p[0] - .08, p[1] - .05], [p[0] + (r() - .5) * .5, p[1] + .55 + r() * .3]].map(T), .03); }
      }
    });
    // جكرندا
    at(31.6, T => {
      d += hand([[-.2, 0], [-.05, -3.1]].map(T), .04) + hand([[.22, 0], [.12, -3.1]].map(T), .04);
      [[-3.4, -6.4], [-1.2, -8.6], [1.5, -8.9], [3.6, -6.9]].forEach((e, i) => {
        const m = [e[0] * .45 + (r() - .5) * .4, -3.1 + (e[1] + 3.1) * .55];
        d += hand([[0, -3.1], m, e].map(T));
        const e2 = [e[0] + (i < 2 ? -1 : 1) * .9, e[1] + 1.1];
        d += hand([m, e2].map(T));
        [e, e2].forEach(q => {
          const c = T(q); d += curly(c[0], c[1] - .3, .95, .6, 5, .3);
          for (let k = 0; k < 7; k++) dots += `<circle cx="${f(c[0] + (r() - .5) * 2.2)}" cy="${f(c[1] - .3 + (r() - .5) * 1.5)}" r=".11" fill="${W1}"/>`;
        });
      });
    });
    // إنسان يمشي
    at(15.6, T => {
      d += curly(T([0, -1.58])[0], -1.58, .1, .12, 1, .02);
      d += hand([[0, -1.44], [.05, -.8]].map(T), .02) + hand([[.05, -.8], [-.28, 0]].map(T), .02) + hand([[.05, -.8], [.36, -.42], [.4, 0]].map(T), .02);
      d += hand([[.02, -1.3], [.34, -1], [.5, -1.12]].map(T), .02) + hand([[.02, -1.3], [-.26, -.92]].map(T), .02);
    });
    let s = `<path d="${d}" fill="none" stroke="${W1}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round" ${NS}/>${dots}`;
    s += `<path d="${hand([[.4, 0], [12, .05], [25, -.04], [WIDTH - .4, .03]], .04)}" fill="none" stroke="${W1}" stroke-width="2.6" stroke-linecap="round" ${NS}/>`;
    return elev(s) + labels();
  }

  /* ---------- زربية: الشجرة علامة منسوجة ---------- */
  const MOTIF = [
    ['..X..', '.XoX.', 'XoXoX', '.XoX.', '..X..'].concat(Array(13).fill('..X..')),
    ['..XXX..', '.XoXoX.', 'XoXoXoX', 'oXoXoXo', '.XoXoX.', '...X...', '...X...', '...X...'],
    ['X...X...X', '.X..X..X.', 'X.X.X.X.X', '.X.XoX.X.', 'X..XoX..X'].concat(Array(7).fill('....X....')),
    ['o.o.o.o.o', '.X.X.X.X.', 'o.X.o.X.o', '.X..X..X.', '..X.X.X..', '...XXX...', '....X....', '....X....', '....X....', '....X....']
  ];
  function zarbiya() {
    let s = '';
    const dia = (x, y, c, k) => `<path d="M${f(x)} ${f(y - k)}L${f(x + k)} ${f(y)}L${f(x)} ${f(y + k)}L${f(x - k)} ${f(y)}Z" fill="${c}"/>`;
    TREES.forEach((t, i) => {
      const m = MOTIF[i], w = m[0].length;
      m.forEach((row, ry) => {
        for (let cx = 0; cx < w; cx++) {
          const ch = row[cx]; if (ch === '.') continue;
          s += dia(t.x + cx - (w - 1) / 2, -(m.length - ry) + .5, ch === 'X' ? W1 : G3, .5);
        }
      });
    });
    for (let x = .5; x < WIDTH; x += 1) s += dia(x, .75, x % 2 < 1 ? G4 : G5, .38);
    s += `<path d="M0 0H${WIDTH}" stroke="${W1}" stroke-width="3" ${NS}/>`;
    return elev(s) + labels();
  }

  [['style-burle', burle], ['style-lina', lina], ['style-zarbiya', zarbiya]].forEach(p => { const el = document.getElementById(p[0]); if (el) el.innerHTML = p[1](); });
})();
