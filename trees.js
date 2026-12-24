/* كتالوج الشجر — كل القياسات بالمتر، وكل الشجر بنفس المقياس.
   تقني: على طريقة «حديقة الماء» (جذع خط، تاج لون شفاف بلا خط خارجي، ورمز المخطط تحته).
   منمنمات: على طريقة «سانغات» (ألوان مسطحة، النوع يُعرف من نقشة ورقه). */
(function () {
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
  function svg(w, top, bottom, inner) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f(-w / 2)} ${f(-top)} ${f(w)} ${f(top + bottom)}" style="width:calc(var(--m)*${f(w)});height:calc(var(--m)*${f(top + bottom)})">${inner}</svg>`;
  }

  /* ---------- تقني ---------- */
  const TK = '#6f7f78';
  function blob(cx, cy, rx, ry, r) {
    const n = 9, p = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, k = .72 + r() * .5;
      p.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
    }
    let d = `M${f((p[n - 1][0] + p[0][0]) / 2)} ${f((p[n - 1][1] + p[0][1]) / 2)}`;
    for (let i = 0; i < n; i++) {
      const a = p[i], b = p[(i + 1) % n];
      d += `Q${f(a[0])} ${f(a[1])} ${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2)}`;
    }
    return d + 'Z';
  }
  function petal(x, y, a, L, w, fill, op) {
    const cx = x + Math.cos(a) * L / 2, cy = y + Math.sin(a) * L / 2;
    return `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(L / 2)}" ry="${f(w / 2)}" transform="rotate(${f(a * 180 / Math.PI)} ${f(cx)} ${f(cy)})" fill="${fill}" opacity="${op}"/>`;
  }
  function techBroad(o, r) {
    const lean = (r() - .5) * o.cw * .14, top = o.h - o.ch * .6;
    const cx = lean, cy = -(o.h - o.ch / 2);
    let s = '';
    const nbl = 11 + Math.floor(r() * 5);
    for (let i = 0; i < nbl; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .62;
      const x = cx + Math.cos(a) * d * o.cw / 2, y = cy + Math.sin(a) * d * o.ch / 2;
      const rr = o.cw * (.15 + r() * .13);
      const second = o.hue2 != null && r() < o.mix;
      const hue = second ? o.hue2 + (r() - .5) * 14 : o.hue + (r() - .5) * 30;
      s += `<path d="${blob(x, y, rr, rr * (o.ch / o.cw) * (.85 + r() * .4), r)}" fill="hsl(${f(hue)} ${second ? 40 : 34}% ${f(44 + r() * 14)}%)" opacity=".24"/>`;
    }
    s += `<path d="M0 0Q${f(lean * .2)} ${f(-top * .5)} ${f(lean)} ${f(-top)}" stroke="${TK}" fill="none" stroke-linecap="round" stroke-width=".16"/>`;
    const nb = 4 + Math.floor(r() * 3), fork = o.fork || .6;
    for (let i = 0; i < nb; i++) {
      const t = fork + r() * (1 - fork), bx = lean * t * t, by = -top * t;
      const ex = cx + (r() - .5) * o.cw * .78, ey = cy + (r() - .65) * o.ch * .6;
      s += `<path d="M${f(bx)} ${f(by)}Q${f(bx + (ex - bx) * .35)} ${f(by + (ey - by) * .7)} ${f(ex)} ${f(ey)}" stroke="${TK}" fill="none" stroke-linecap="round" stroke-width=".06"/>`;
    }
    return s;
  }
  function techFan(o, r) {
    const lean = (r() - .5) * 1.4, ty = -(o.h - o.cw * .45);
    let s = '';
    for (let i = 0; i < 7; i++) {
      const a = Math.PI / 2 + (r() - .5) * 1.1, L = 1.1 + r() * 1.3;
      s += petal(lean, ty + .2, a, L, .5, 'hsl(36 30% 60%)', .3);
    }
    const n = 15;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * Math.PI * 1.5 + (r() - .5) * .2;
      const L = o.cw / 2 * (.8 + r() * .3);
      s += petal(lean, ty, a, L, L * .44, `hsl(${f(150 + (r() - .5) * 30)} 34% ${f(42 + r() * 14)}%)`, .26);
    }
    s += `<path d="M0 0Q${f(lean * 1.7)} ${f(ty * .5)} ${f(lean)} ${f(ty)}" stroke="${TK}" fill="none" stroke-linecap="round" stroke-width=".2"/>`;
    return s;
  }
  function techFeather(o, r) {
    const lean = (r() - .5) * .9, ty = -(o.h - o.cw * .3);
    let s = '';
    const n = 17;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * Math.PI * 1.25 + (r() - .5) * .15;
      const L = o.cw / 2 * (.85 + r() * .25);
      const ex = lean + Math.cos(a) * L, ey = ty + Math.sin(a) * L * .75 + L * .3 * Math.abs(Math.cos(a));
      const qx = lean + Math.cos(a) * L * .55, qy = ty + Math.sin(a) * L * .95 - L * .1;
      s += `<path d="M${f(lean)} ${f(ty)}Q${f(qx)} ${f(qy)} ${f(ex)} ${f(ey)}" fill="none" stroke="hsl(${f(155 + (r() - .5) * 30)} 32% ${f(42 + r() * 14)}%)" stroke-width="${f(.5 + r() * .35)}" stroke-linecap="round" opacity=".3"/>`;
    }
    s += `<path d="M0 0Q${f(lean)} ${f(ty * .5)} ${f(lean)} ${f(ty)}" stroke="${TK}" fill="none" stroke-linecap="round" stroke-width=".5"/>`;
    return s;
  }
  const PLAN_Y = 6, PLAN_ZONE = 11.6;
  function plan(cw) {
    return `<circle cx="0" cy="${PLAN_Y}" r="${f(cw / 2)}" fill="none" stroke="#9aa5a0" stroke-width=".07" stroke-dasharray=".28 .28"/><circle cx="0" cy="${PLAN_Y}" r=".17" fill="${TK}"/>`;
  }

  /* ---------- منمنمات ---------- */
  let TR = '#a5452b', TR2 = '#7d3220', DG = '#1f5140', MG = '#3f7d4f', LG = '#c6c23c', YL = '#e2c940', PU = '#7d5ba6', PU2 = '#a98fd3', DR = '#b9895a', SC = '#c9774f', FR = '#d9822b';
  /* نفس النقشات بلغة كازا DNA: أبيض ورماديات على #161616، بلا أصفر */
  function casa() { TR = '#8C8D91'; TR2 = '#4A4B4E'; DG = '#3B3C3E'; MG = '#4A4B4E'; LG = '#C9CACD'; YL = '#F3F3ED'; PU = '#F3F3ED'; PU2 = '#A6A7AB'; DR = '#6A6B6F'; SC = '#C9CACD'; FR = '#F3F3ED'; }
  function qpt(B, C, T, t) { const u = 1 - t; return [u * u * B[0] + 2 * u * t * C[0] + t * t * T[0], u * u * B[1] + 2 * u * t * C[1] + t * t * T[1]]; }
  function qtan(B, C, T, t) { const u = 1 - t; const x = 2 * u * (C[0] - B[0]) + 2 * t * (T[0] - C[0]), y = 2 * u * (C[1] - B[1]) + 2 * t * (T[1] - C[1]); const l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  function frond(B, a, L, w, fill) {
    const T = [B[0] + Math.cos(a) * L, B[1] + Math.sin(a) * L * .8 + L * .32 * Math.abs(Math.cos(a))];
    const C = [B[0] + Math.cos(a) * L * .5, B[1] + Math.sin(a) * L * .9 - L * .18];
    const n = 12, up = [], dn = []; let ticks = '';
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = qpt(B, C, T, t), tg = qtan(B, C, T, t), nx = -tg[1], ny = tg[0];
      const ww = w / 2 * Math.sin(Math.PI * Math.pow(t, .7));
      up.push(`${f(p[0] + nx * ww)} ${f(p[1] + ny * ww)}`);
      dn.unshift(`${f(p[0] - nx * ww)} ${f(p[1] - ny * ww)}`);
      if (i > 0 && i < n) ticks += `M${f(p[0] + nx * ww)} ${f(p[1] + ny * ww)}L${f(p[0] - tg[0] * .22)} ${f(p[1] - tg[1] * .22)}L${f(p[0] - nx * ww)} ${f(p[1] - ny * ww)}`;
    }
    return `<path d="M${up.join('L')}L${dn.join('L')}Z" fill="${fill}"/><path d="M${f(B[0])} ${f(B[1])}Q${f(C[0])} ${f(C[1])} ${f(T[0])} ${f(T[1])}${ticks}" fill="none" stroke="${DG}" stroke-width=".06"/>`;
  }
  function leafGrid(cx, cy, rx, ry, lim, step, lrx, lry, cols) {
    let s = '', row = 0;
    for (let y = cy - ry; y <= cy + ry; y += step * .8, row++) {
      let col = 0;
      for (let x = cx - rx + (row % 2 ? step / 2 : 0); x <= cx + rx; x += step, col++) {
        if (Math.pow((x - cx) / rx, 2) + Math.pow((y - cy) / ry, 2) > lim) continue;
        s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${lrx}" ry="${lry}" transform="rotate(${row % 2 ? 35 : -35} ${f(x)} ${f(y)})" fill="${cols[(row + col) % cols.length]}"/>`;
      }
    }
    return s;
  }
  function miniFicus(o) {
    const top = o.h - o.ch * .8, cy = -(o.h - o.ch / 2), rx = o.cw / 2, ry = o.ch / 2;
    let s = `<path d="M-.34 0L.34 0L.2 ${f(-top - .4)}L-.2 ${f(-top - .4)}Z" fill="${TR}"/>`;
    s += `<ellipse cx="0" cy="${f(cy)}" rx="${f(rx * .86)}" ry="${f(ry * .86)}" fill="${DG}"/>`;
    for (let i = 0; i < 14; i++) {
      const a = i / 14 * Math.PI * 2;
      s += `<ellipse cx="${f(Math.cos(a) * rx * .78)}" cy="${f(cy + Math.sin(a) * ry * .78)}" rx="${f(rx * .22)}" ry="${f(ry * .22)}" fill="${DG}"/>`;
    }
    s += leafGrid(0, cy, rx, ry, .74, .66, .27, .11, [LG, LG, YL]);
    s += `<path d="M0 ${f(-top + .2)}L${f(-rx * .42)} ${f(cy + ry * .1)}M0 ${f(-top + .2)}L${f(rx * .4)} ${f(cy + ry * .18)}M0 ${f(-top)}L0 ${f(cy - ry * .15)}" stroke="${TR}" stroke-width=".2" stroke-linecap="round" fill="none"/>`;
    return s;
  }
  function miniJac(o, r) {
    const fork = o.h * .32, cy = -(o.h - o.ch / 2), rx = o.cw / 2, ry = o.ch / 2;
    let s = `<path d="M-.3 0L.3 0L.18 ${f(-fork)}L-.18 ${f(-fork)}Z" fill="${TR}"/>`;
    const lobes = [[-.52, .12, .5, .62], [.5, .14, .52, .6], [-.18, -.2, .5, .72], [.2, -.24, .5, .7], [0, .22, .6, .6]];
    lobes.forEach(l => { s += `<ellipse cx="${f(l[0] * rx)}" cy="${f(cy + l[1] * ry)}" rx="${f(l[2] * rx)}" ry="${f(l[3] * ry)}" fill="${MG}"/>`; });
    s += leafGrid(0, cy, rx, ry, .7, .52, .17, .055, [LG]);
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * .82, x = Math.cos(a) * d * rx, y = cy + Math.sin(a) * d * ry;
      for (let k = 0; k < 4; k++) s += `<circle cx="${f(x + (k % 2) * .24 - .12)}" cy="${f(y + (k > 1 ? .24 : 0) - .12)}" r=".13" fill="${k === 0 ? PU2 : PU}"/>`;
    }
    s += `<path d="M0 ${f(-fork + .1)}L${f(-rx * .55)} ${f(cy + ry * .35)}M0 ${f(-fork + .1)}L${f(rx * .5)} ${f(cy + ry * .3)}M0 ${f(-fork + .1)}L${f(-rx * .08)} ${f(cy)}" stroke="${TR}" stroke-width=".2" stroke-linecap="round" fill="none"/>`;
    return s;
  }
  function sector(x, y, a, spread, R, fill) {
    const a1 = a - spread / 2, a2 = a + spread / 2;
    let s = `<path d="M${f(x)} ${f(y)}L${f(x + Math.cos(a1) * R)} ${f(y + Math.sin(a1) * R)}A${f(R)} ${f(R)} 0 0 1 ${f(x + Math.cos(a2) * R)} ${f(y + Math.sin(a2) * R)}Z" fill="${fill}"/>`;
    let d = '';
    for (let k = 1; k < 5; k++) { const aa = a1 + spread * k / 5; d += `M${f(x)} ${f(y)}L${f(x + Math.cos(aa) * R * .94)} ${f(y + Math.sin(aa) * R * .94)}`; }
    return s + `<path d="${d}" stroke="${DG}" stroke-width=".05" fill="none"/>`;
  }
  function miniFan(o) {
    const ty = -(o.h - o.cw * .5), R = o.cw / 2;
    let s = `<path d="M-.28 0L.28 0L.19 ${f(ty)}L-.19 ${f(ty)}Z" fill="${TR}"/>`, d = '';
    for (let y = -.7; y > ty + .6; y -= .7) d += `M-.26 ${f(y)}L.26 ${f(y)}`;
    s += `<path d="${d}" stroke="${TR2}" stroke-width=".06" fill="none"/>`;
    [.5 * Math.PI - .5, .5 * Math.PI, .5 * Math.PI + .5].forEach(a => { s += sector(0, ty + .1, a, .5, R * .55, DR); });
    const order = [-.05, -3.09, -.45, -2.69, -.85, -2.29, -1.25, -1.89, -1.57];
    order.forEach((a, i) => { s += sector(0, ty, a, .62, R * (i > 5 ? 1 : .92), i % 2 ? YL : LG); });
    return s;
  }
  function miniPhoenix(o) {
    const ty = -(o.h - o.cw * .3);
    let s = `<path d="M-.5 0L.5 0L.38 ${f(ty)}L-.38 ${f(ty)}Z" fill="${TR}"/>`;
    let row = 0;
    for (let y = -.5; y > ty + .4; y -= .62, row++) {
      for (let k = -1; k <= 1; k++) {
        const x = k * .3 + (row % 2 ? .15 : 0) - .08;
        if (Math.abs(x) > .34) continue;
        s += `<path d="M${f(x)} ${f(y - .2)}L${f(x + .12)} ${f(y)}L${f(x)} ${f(y + .2)}L${f(x - .12)} ${f(y)}Z" fill="${SC}"/>`;
      }
    }
    const n = 11, R = o.cw / 2;
    const idx = [0, 10, 1, 9, 2, 8, 3, 7, 4, 6, 5];
    idx.forEach((i, j) => {
      const a = -Math.PI / 2 + (i / (n - 1) - .5) * Math.PI * 1.3;
      s += frond([0, ty], a, R * (.9 + (j % 3) * .05), R * .2, j % 2 ? LG : YL);
    });
    [[-.55, .5], [.5, .6]].forEach(c => {
      for (let k = 0; k < 7; k++) s += `<circle cx="${f(c[0] + (k % 3) * .2 - .2)}" cy="${f(ty + c[1] + Math.floor(k / 3) * .22)}" r=".13" fill="${FR}"/>`;
    });
    return s;
  }

  /* ---------- الكتالوج ---------- */
  const TREES = [
    { name: 'مروحة', h: 18, cw: 3.6, tech: techFan, mini: miniFan, seed: 7 },
    { name: 'فيكوس', h: 8, cw: 7, ch: 6, hue: 150, tech: techBroad, mini: miniFicus, seed: 21 },
    { name: 'نخلة', h: 12, cw: 9, tech: techFeather, mini: miniPhoenix, seed: 4 },
    { name: 'جكرندا', h: 10, cw: 9.5, ch: 5.5, hue: 140, hue2: 268, mix: .45, fork: .35, tech: techBroad, mini: miniJac, seed: 13 }
  ];
  function fig(inner, t) {
    return `<figure>${inner}<figcaption><b>${t.name}</b><span>${t.h} م</span></figcaption></figure>`;
  }
  const tech = document.getElementById('trees-tech'), mini = document.getElementById('trees-mini');
  if (tech) tech.innerHTML = TREES.map(t => fig(svg(t.cw * 1.25 + .8, t.h + .8, PLAN_ZONE, t.tech(t, rng(t.seed)) + plan(t.cw)), t)).join('');
  if (mini) mini.innerHTML = TREES.map(t => fig(svg(t.cw + 1, t.h + .8, .2, t.mini(t, rng(t.seed + 100))), t)).join('');
  const mc = document.getElementById('trees-mini-casa');
  if (mc) { casa(); mc.innerHTML = TREES.map(t => fig(svg(t.cw + 1, t.h + .8, .2, t.mini(t, rng(t.seed + 100))), t)).join(''); }
})();
