// شجرة متتبّعة من صورة حقيقية: التاج والضوّ من بكسلات الصورة نفسها، مو من معادلة.
// الجذوع بالعين من نفس الصورة (إحداثيات الصورة 960×720)، وتحت السياج تخمين.
(() => {
  const SRC = 'https://upload.wikimedia.org/wikipedia/commons/thumb/d/da/%D8%B4%D8%AC%D8%B1%D8%A9_%D8%A7%D9%84%D8%AA%D9%8A%D9%86_%D8%A3%D9%85%D8%A7%D9%85_%D8%A7%D9%84%D9%85%D8%AD%D9%83%D9%85%D8%A9_%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A%D8%A9_%D8%A8%D8%A7%D9%84%D8%AF%D8%A7%D8%B1_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg/960px-%D8%B4%D8%AC%D8%B1%D8%A9_%D8%A7%D9%84%D8%AA%D9%8A%D9%86_%D8%A3%D9%85%D8%A7%D9%85_%D8%A7%D9%84%D9%85%D8%AD%D9%83%D9%85%D8%A9_%D8%A7%D9%84%D8%A7%D8%A8%D8%AA%D8%AF%D8%A7%D8%A6%D9%8A%D8%A9_%D8%A8%D8%A7%D9%84%D8%AF%D8%A7%D8%B1_%D8%A7%D9%84%D8%A8%D9%8A%D8%B6%D8%A7%D8%A1.jpg';
  const IW = 960, IH = 720;          // الصورة
  const W = 640, H = 664, GROUND = 640; // القصّة المرسومة
  const K = 2;                        // دقة الرسم
  // داخل الشجرة: يستثني بلاط المبنى فوق والصبّار تحت
  const inTree = (x, y) => y < 545 && x < 612 && !(x > 425 - (y - 425) * .6 && y > 425) && !(x > 440 && y < 115) && !(x > 560 && y > 330);
  // الجذوع الظاهرة بالصورة، مكمّلة لتحت
  const STEMS = [
    [[115, 315], [121, 400], [125, 458], [128, GROUND]],
    [[300, 277], [343, 365], [306, 477], [252, GROUND]],
    [[281, 390], [262, 464], [217, GROUND]],
  ];

  const host = document.getElementById('trace-fig');
  if (!host) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    const a = document.createElement('canvas'); a.width = IW * K; a.height = IH * K;
    const ax = a.getContext('2d');
    ax.filter = `blur(${1.1 * K}px)`;
    ax.drawImage(img, 0, 0, IW * K, IH * K);
    const d = ax.getImageData(0, 0, W * K, H * K).data;
    const n = W * K * H * K, on = new Uint8Array(n), lum = new Uint8Array(n), hist = new Uint32Array(256);
    let count = 0;
    for (let i = 0; i < n; i++) {
      const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2];
      const x = (i % (W * K)) / K, y = Math.floor(i / (W * K)) / K;
      if (g - (r + b) / 2 > 7 && inTree(x, y)) { on[i] = 1; lum[i] = (r + g + b) / 3; hist[lum[i]]++; count++; }
    }
    // عتبة الضوّ: أفتح 32% من الورق
    let t = 255, acc = 0;
    while (t > 0 && acc < count * .32) acc += hist[t--];
    const c = document.createElement('canvas'); c.width = W * K; c.height = H * K;
    c.style.cssText = 'display:block;width:100%;height:auto';
    const cx = c.getContext('2d'), out = cx.createImageData(W * K, H * K);
    for (let i = 0; i < n; i++) {
      const lit = on[i] && lum[i] > t;
      out.data[i * 4] = lit ? 243 : on[i] ? 46 : 22;
      out.data[i * 4 + 1] = lit ? 243 : on[i] ? 46 : 22;
      out.data[i * 4 + 2] = lit ? 237 : on[i] ? 45 : 22;
      out.data[i * 4 + 3] = 255;
    }
    cx.putImageData(out, 0, 0);
    cx.scale(K, K);
    cx.strokeStyle = '#F3F3ED'; cx.lineCap = 'round'; cx.lineJoin = 'round';
    cx.lineWidth = 1.6;
    STEMS.forEach(s => { cx.beginPath(); s.forEach((p, i) => i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])); cx.stroke(); });
    cx.lineWidth = 3.4; cx.beginPath(); cx.moveTo(0, GROUND); cx.lineTo(W, GROUND); cx.stroke();
    host.insertBefore(c, host.firstChild);
  };
  img.onerror = () => { host.insertAdjacentHTML('afterbegin', '<p style="color:#A6A7AB;font-size:.7rem">الصورة ما حمّلت.</p>'); };
  img.src = SRC;
})();
