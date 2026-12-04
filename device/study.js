/* Colour studies: abstract painterly stand-ins built from each work's palette and composition type.
   Shown ONLY until the real Met open-access image is present, and always labelled "Colour study". */
const Study = (() => {
  const cache = new Map();
  function rng(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } let a = h >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const rgba = (c, a) => { const n = parseInt(c.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
  function paint(x, W, H, w, R) {
    const p = w.pal, pick = () => p[(R() * p.length) | 0];
    let g;
    if (w.sh === 'obj') {
      g = x.createRadialGradient(W / 2, H * .2, 10, W / 2, H * .5, H * .9); g.addColorStop(0, '#3a3c40'); g.addColorStop(1, '#0c0d0f'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      g = x.createRadialGradient(W / 2, H * .45, 4, W / 2, H * .5, Math.min(W, H) * .42); g.addColorStop(0, rgba(p[0], 1)); g.addColorStop(.6, rgba(p[1], .95)); g.addColorStop(1, rgba(p[2], 0)); x.fillStyle = g;
      x.beginPath(); x.ellipse(W / 2, H * .5, W * .26, H * .34, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(W / 2, H * .88, W * .3, H * .04, 0, 0, 7); x.fill();
      x.fillStyle = '#18191b'; x.fillRect(W * .3, H * .84, W * .4, H * .2);
    } else if (w.sh === 'room') {
      x.fillStyle = p[3]; x.fillRect(0, 0, W, H);
      const ix = W * .28, iy = H * .25, iw = W * .44, ih = H * .45;
      x.fillStyle = p[0]; x.fillRect(ix, iy, iw, ih);
      x.fillStyle = p[1]; x.beginPath(); x.moveTo(0, 0); x.lineTo(ix, iy); x.lineTo(ix, iy + ih); x.lineTo(0, H); x.fill();
      x.fillStyle = p[2]; x.beginPath(); x.moveTo(W, 0); x.lineTo(ix + iw, iy); x.lineTo(ix + iw, iy + ih); x.lineTo(W, H); x.fill();
      x.fillStyle = rgba(p[2], .9); x.beginPath(); x.moveTo(0, H); x.lineTo(ix, iy + ih); x.lineTo(ix + iw, iy + ih); x.lineTo(W, H); x.fill();
    } else {
      g = x.createLinearGradient(0, 0, w.sh === 'port' ? W : 0, H);
      g.addColorStop(0, p[w.sh === 'sea' ? 2 : 0]); g.addColorStop(.55, p[1]); g.addColorStop(1, p[w.sh === 'port' ? 3 : 2]); x.fillStyle = g; x.fillRect(0, 0, W, H);
      if (w.sh === 'port') { g = x.createRadialGradient(W / 2, H * .42, 4, W / 2, H * .45, W * .45); g.addColorStop(0, rgba(p[3], .95)); g.addColorStop(1, rgba(p[3], 0)); x.fillStyle = g; x.fillRect(0, 0, W, H); }
    }
    // painterly strokes
    const n = w.sh === 'obj' ? 60 : 340;
    for (let i = 0; i < n; i++) {
      x.strokeStyle = rgba(pick(), .12 + R() * .3); x.lineWidth = 1 + R() * (W / 60); x.lineCap = 'round';
      const sx = R() * W, sy = R() * H, len = W * (.04 + R() * .14);
      let ang = w.sh === 'land' ? (R() - .5) * .5 : w.sh === 'port' ? Math.PI / 2 + (R() - .5) * .9 : w.sh === 'sea' ? R() * 6.28 : (R() - .5) * 3;
      x.beginPath(); x.moveTo(sx, sy); x.quadraticCurveTo(sx + Math.cos(ang) * len * .5, sy + Math.sin(ang) * len * .5 + (w.sh === 'sea' ? -len * .4 : 0), sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); x.stroke();
    }
    // canvas weave + light vignette
    x.fillStyle = 'rgba(255,255,255,.025)'; for (let yy = 0; yy < H; yy += 3) x.fillRect(0, yy, W, 1);
    g = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .3, W / 2, H / 2, Math.max(W, H) * .75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.4)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  }
  function make(w, size) {
    const key = w.id + '|' + (size || 'full'); if (cache.has(key)) return cache.get(key);
    let W, H;
    if (size) { W = H = size; } else if (w.sh === 'port' || w.sh === 'obj') { W = 420; H = 540; } else { W = 600; H = 440; }
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    paint(c.getContext('2d'), W, H, w, rng(w.id));
    const url = c.toDataURL('image/jpeg', size ? .8 : .86); cache.set(key, url); return url;
  }
  return { make };
})();
