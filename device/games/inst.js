/* ======================= Instruments (FidgetSpin › Instruments, trial 151, founder 18 Dec 2026) =======================
   Eighteen instruments in six families (Percussion, Keys, Strings, Woodwinds, Brass, Electronic), three each, every one its
   own picture, its own way of being played and its own curated sound. This file is the runtime they share; each family's
   file (inst_perc.js, inst_keys.js, …) adds its three with INST.add(def).

   Shared, so each instrument only says what makes it itself:
   - the picture: one full-screen WebGL fragment shader per instrument (XP.gl), drawn at the phone's native resolution with
     the shared quality governor; a common GLSL library (noise, shapes, lighting, tone mapping) and a common frame;
   - the world: playable elements live in the instrument's own coordinates; zooming out reveals the world around them (more
     drums in a circle, more strings, more crystals…), drawn by the same repetition rule in GLSL and JS, so everything newly
     revealed is playable too, and playing one element lights every copy of it;
   - the music: a curated key, scale, register, sound and accompaniment (groove) per instrument, always in the beat's key;
     notes go through the music engine (MUS) so the mixer, silent play, the loop pedal, overdubs and My Library all work;
     held, bowed, blown and slid notes are shaped live (VX.hold) and written into the loop;
   - playing: one controller per kind of playing (strike, tiles, lanes, breath, bow, pluck, strum, slide, field, pulse),
     multi-touch, hold-to-latch where it suits (touch the same place again to let go), notes always released;
   - motion only where it adds something, asked for on the first touch, and touch alone always plays everything;
   - zoom: two fingers on the background pinch the world (fingers on the instrument always play).
   It runs inside the games host (wheel.js): Home, the music panel, loop pedal, Jam keyboard, and the toolbar that hides
   after five seconds (BAR) are the same as everywhere else. */
const INST = (() => {
  const DEFS = [], MAXE = 24, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const LIB = `precision highp float;
uniform vec2 uRes,uTilt;uniform float uT,uZf,uZoom,uPx,uN,uEn,uAu;
uniform vec4 uE[24];uniform vec4 uX[24];uniform vec4 uS[6];uniform vec4 uTc[5];uniform vec4 uP,uQ;
#define PI 3.14159265
#define TAU 6.2831853
float PX;
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h11(float p){return fract(sin(p*127.1)*43758.5453);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.13));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
float fbm3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*noise(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
vec3 pal(float t,vec3 a,vec3 b,vec3 c,vec3 d){return a+b*cos(TAU*(c*t+d));}
float sdSeg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*h);}
float sdBox(vec2 p,vec2 b){vec2 d=abs(p)-b;return length(max(d,0.))+min(max(d.x,d.y),0.);}
float sdHex(vec2 p,float r){const vec3 k=vec3(-.866025404,.5,.577350269);p=abs(p);p-=2.*min(dot(k.xy,p),0.)*k.xy;p-=vec2(clamp(p.x,-k.z*r,k.z*r),r);return length(p)*sign(p.y);}
float fill(float d){return smoothstep(PX,-PX,d);}
float line(float d,float w){return smoothstep(w+PX,w-PX,abs(d));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
float shocks(vec2 l,float sp,float sharp){float s=0.;for(int i=0;i<6;i++){vec4 k=uS[i];if(k.w>0.){float d=length(l-k.xy);s+=exp(-pow((d-k.z*sp)*sharp,2.))*k.w*exp(-k.z*1.4);}}return s;}
float touchGlow(vec2 l,float r){float s=0.;for(int i=0;i<5;i++){vec4 k=uTc[i];if(k.z>0.){float d=length(l-k.xy);s+=exp(-d*d/(r*r))*k.z;}}return s;}

`;
  const MAIN = `
void main(){vec2 fc=gl_FragCoord.xy;float m=min(uRes.x,uRes.y);vec2 p=(fc-.5*uRes)/m;vec2 w=p*uZf;vec2 cid;float ck;vec2 l=REP(w,cid,ck);PX=uPx*uZf/ck;
 vec3 c=scene(w,l,cid,ck,p);c=pow(aces(c),vec3(.4545));c+=(h21(fc+fract(uT*7.))-.5)/255.;gl_FragColor=vec4(c,1.);}`;

  /* ---------------- the repetition that reveals the world as you zoom out (GLSL and the same in JS) ---------------- */
  function repGLSL(r) { r = r || { k: 'none' };
    if (r.k === 'hex') return `vec2 REP(vec2 w,out vec2 cid,out float ck){float D=${r.D.toFixed(3)};vec2 s=vec2(D,D*1.7320508);vec2 a=floor(w/s+.5)*s;vec2 b=floor((w-s*.5)/s+.5)*s+s*.5;vec2 c=dot(w-a,w-a)<dot(w-b,w-b)?a:b;cid=floor(vec2(c.x/(D*.5),c.y/(D*.8660254))+.5);ck=1.;return w-c;}`;
    if (r.k === 'rect') return `vec2 REP(vec2 w,out vec2 cid,out float ck){vec2 D=vec2(${r.D[0].toFixed(3)},${r.D[1].toFixed(3)});cid=floor(w/D+.5);ck=1.;return w-cid*D;}`;
    if (r.k === 'rose') return `vec2 REP(vec2 w,out vec2 cid,out float ck){float R1=${r.R.toFixed(3)},n=${r.n.toFixed(1)},k1=${r.s.toFixed(3)};float r=length(w);cid=vec2(0.);ck=1.;if(r<R1*.62)return w;
 float i=max(1.,floor(log2(r/R1)+.5)+1.);float Ri=R1*exp2(i-1.),N=n*exp2(i-1.);float a=atan(w.y,w.x),sc=TAU/N,off=mod(i+1.,2.)*sc*.5;float j=floor((a-off)/sc+.5);float ac=j*sc+off;vec2 c=vec2(cos(ac),sin(ac))*Ri;cid=vec2(i,j);ck=k1;return (w-c)/ck;}`;
    if (r.k === 'field') return `vec2 REP(vec2 w,out vec2 cid,out float ck){float D=${r.D.toFixed(3)},jit=${r.j.toFixed(3)},k0=${r.k0.toFixed(3)},k1=${r.k1.toFixed(3)},Lm=${(r.L || 2.6).toFixed(3)};vec2 b=floor(w/D+.5);float best=1e9;vec2 bc=vec2(0.);ck=1.;cid=vec2(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 id=b+vec2(float(i),float(j));float home=step(dot(id,id),.5);vec2 c=(id+(h22(id+.37)-.5)*jit)*D;float lc=length(c);if(lc<Lm)c*=Lm/max(lc,1e-3);c*=1.-home;
  float k=mix(mix(k0,k1,h21(id+4.1)),1.,home);float d=length(w-c)/k;if(d<best){best=d;bc=c;ck=k;cid=id;}}return (w-bc)/ck;}`;
    return `vec2 REP(vec2 w,out vec2 cid,out float ck){cid=vec2(0.);ck=1.;return w;}`; }
  const fr = v => v - Math.floor(v);
  function h21(x, y) { x = fr(x * 123.34); y = fr(y * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); x += d; y += d; return fr(x * y); }
  function repJS(r, wx, wy) { r = r || { k: 'none' };
    if (r.k === 'hex') { const D = r.D, sx = D, sy = D * 1.7320508, ax = Math.floor(wx / sx + .5) * sx, ay = Math.floor(wy / sy + .5) * sy, bx = Math.floor((wx - sx / 2) / sx + .5) * sx + sx / 2, by = Math.floor((wy - sy / 2) / sy + .5) * sy + sy / 2;
      const A = (wx - ax) ** 2 + (wy - ay) ** 2 < (wx - bx) ** 2 + (wy - by) ** 2, cx = A ? ax : bx, cy = A ? ay : by; return { x: wx - cx, y: wy - cy, k: 1, id: [Math.round(cx / (D / 2)), Math.round(cy / (D * .8660254))] }; }
    if (r.k === 'rect') { const ix = Math.floor(wx / r.D[0] + .5), iy = Math.floor(wy / r.D[1] + .5); return { x: wx - ix * r.D[0], y: wy - iy * r.D[1], k: 1, id: [ix, iy] }; }
    if (r.k === 'rose') { const R1 = r.R, n = r.n, rr = Math.hypot(wx, wy); if (rr < R1 * .62) return { x: wx, y: wy, k: 1, id: [0, 0] };
      const i = Math.max(1, Math.floor(Math.log2(rr / R1) + .5) + 1), Ri = R1 * 2 ** (i - 1), N = n * 2 ** (i - 1), a = Math.atan2(wy, wx), sc = Math.PI * 2 / N, off = ((i + 1) % 2) * sc / 2, j = Math.floor((a - off) / sc + .5), ac = j * sc + off;
      return { x: (wx - Math.cos(ac) * Ri) / r.s, y: (wy - Math.sin(ac) * Ri) / r.s, k: r.s, id: [i, j] }; }
    if (r.k === 'field') { const D = r.D, Lm = r.L || 2.6, bx = Math.floor(wx / D + .5), by = Math.floor(wy / D + .5); let best = 1e9, out = null;
      for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const ix = bx + i, iy = by + j, home = ix === 0 && iy === 0; let cx = 0, cy = 0, k = 1;
        if (!home) { const n = h21(ix + .37, iy + .37), n2 = h21(ix + .37 + n + 7.13, iy + .37 + n + 7.13); cx = (ix + (n - .5) * r.j) * D; cy = (iy + (n2 - .5) * r.j) * D; const lc = Math.hypot(cx, cy); if (lc < Lm) { cx *= Lm / Math.max(lc, 1e-3); cy *= Lm / Math.max(lc, 1e-3); } k = r.k0 + (r.k1 - r.k0) * h21(ix + 4.1, iy + 4.1); }
        const d = Math.hypot(wx - cx, wy - cy) / k; if (d < best) { best = d; out = { x: (wx - cx) / k, y: (wy - cy) / k, k, id: [ix, iy] }; } }
      return out; }
    return { x: wx, y: wy, k: 1, id: [0, 0] }; }

  /* ---------------- state ---------------- */
  const R = XP.gl({ id: 'instgl' });
  const S = { open: false, d: null, els: [], t: 0, z: 0, zu: 0, zv: 0, pts: {}, shocks: [], en: 0, au: 0, tilt: [0, 0], P: [0, 0, 0, 0], Q: [0, 0, 0, 0], lastR: 0, pinch: null, mo: null, asked: false, an: null, anBuf: null, lastDraw: 0, prevGroove: null, extra: {} };
  const UE = new Float32Array(MAXE * 4), UX = new Float32Array(MAXE * 4), US = new Float32Array(24), UT = new Float32Array(20);
  const vi = () => cl(store.get('inst_var', 0) | 0, 0, Math.max(0, DEFS.length - 1)), D = () => DEFS[vi()];
  const T = () => performance.now();

  /* ---------------- music: the curated key, scale and register ---------------- */
  const SC = { pent: { M: [0, 2, 4, 7, 9], m: [0, 3, 5, 7, 10] }, dia: { M: [0, 2, 4, 5, 7, 9, 11], m: [0, 2, 3, 5, 7, 8, 10] }, hexa: { M: [0, 2, 4, 5, 7, 9], m: [0, 2, 3, 5, 7, 10] } };
  function scale() { const k = MUS.key(), s = SC[S.d.scale || 'pent'] || SC.pent; return { root: k.root, sc: k.minor ? s.m : s.M }; }
  /* deg 0 = the key's root in the instrument's own register; degrees climb the scale */
  function midi(deg, oct = 0) { const { root, sc } = scale(), n = sc.length, o = Math.floor(deg / n); return root + 12 * ((S.d.oct || 0) + o + oct) + sc[((deg % n) + n) % n]; }
  const sndKey = () => 'inst_snd_' + S.d.id;
  const SOUNDS = () => { const L = []; (S.d.sounds || []).forEach(n => L.push(n)); Object.keys(VX.NAMES).concat(SAMPLES.list()).forEach(n => { if (!L.includes(n) && KIT[n]) L.push(n); }); return L; };
  const voice = () => { const L = SOUNDS(), i = store.get(sndKey(), -1); return i >= 0 && i < L.length ? L[i] : S.d.voice; };
  const named = n => VX.NAMES[n] || (SAMPLES.NAMES && SAMPLES.NAMES[n]) || n;
  const live = () => MUS.M.on;
  const SUS = new Set(['strings', 'violin', 'viola', 'cello', 'cbass', 'flute', 'oboe', 'clarinet', 'bassoon', 'brass', 'trumpet', 'trombone', 'tuba', 'choir', 'organ', 'sax']);
  /* a held note in the chosen voice: synth voices are played by oscillators, everything else by its recording */
  function hold(m, o = {}) { if (!live()) return null; const v = o.v || voice(), syn = /^xs_(mag|pad|sub)$/.exec(v);
    return VX.hold(Object.assign({ name: v, m, sus: SUS.has(v), synth: syn ? syn[1] : null }, o, { name: v })); }
  function strike(m, gain, v) { if (!live()) return; MUS.note(v || voice(), m, gain); }
  function preload() { try { [S.d.voice].concat(S.d.also || []).forEach(n => { if (SAMPLES.has(n)) SAMPLES.load(n); }); } catch (e) {} }

  /* ---------------- touch: screen → world → the instrument's own place ---------------- */
  const zf = () => Math.pow(2, S.z);
  function toWorld(x, y) { const m = Math.min(R.W, R.H); return { wx: (x - R.W / 2) / m * zf(), wy: (R.H / 2 - y) / m * zf() }; }
  function locate(x, y) { const w = toWorld(x, y), l = repJS(S.d.rep, w.wx, w.wy); return Object.assign(l, w); }
  function hitEl(l) { if (S.d.hit) return S.d.hit(l, S); let best = -1, bd = 1e9;
    S.els.forEach((e, i) => { let d; if (e.seg) { const ax = e.seg[0], ay = e.seg[1], bx = e.seg[2], by = e.seg[3], px = l.x - ax, py = l.y - ay, qx = bx - ax, qy = by - ay, h = cl((px * qx + py * qy) / (qx * qx + qy * qy), 0, 1); d = Math.hypot(px - qx * h, py - qy * h) - (e.w || .05); }
      else d = Math.hypot(l.x - e.x, l.y - e.y) - e.r; if (d < bd) { bd = d; best = i; } });
    return bd <= (S.d.slack == null ? .02 : S.d.slack) ? best : -1; }
  function shock(x, y, str) { S.shocks.push({ x, y, t: 0, s: str }); if (S.shocks.length > 6) S.shocks.shift(); }

  /* ---------------- the ways of playing ---------------- */
  const LATCH = id => 'in_' + S.d.id + '_' + id;
  function latchToggle(i, spec) { const id = LATCH(i), on = MUS.riff(id, S.d.groove, spec); S.els[i].latched = !!on; return on; }
  function rollSpec(e) { const m = midi(e.deg), { root } = scale(), oct = Math.round((m - (root + 12)) / 12);
    return { kind: 'n', v: e.v || voice(), pat: e.roll || S.d.roll || '0.......0...0...', oct, gain: (e.g || S.d.gain || .8) * .75 }; }
  const C = {
    /* drums and anything struck: a hit at once, its strength from where it lands (the middle rings deep, the edge speaks);
       sliding across plays each one you cross; holding still locks a roll on in time; touching it again lets go */
    strike: {
      down(P) { const i = hitEl(P.l); P.el = i; if (i < 0) return false; const e = S.els[i];
        if (e.latched) { latchToggle(i); P.rel = true; e.act = Math.max(e.act, .5); return true; }
        hitOne(P, i, 1); return true; },
      move(P) { if (P.rel) return; const i = hitEl(P.l); if (i >= 0 && i !== P.el && T() - (P.tn || 0) > 70) { P.el = i; hitOne(P, i, cl(Math.hypot(P.vx, P.vy) / 1500, .45, 1)); } },
      hold(P) { if (P.el < 0 || P.rel || S.d.noLatch) return; const e = S.els[P.el]; if (!e.latched) { latchToggle(P.el, rollSpec(e)); e.act = 1; } } },
    /* a sustained voice under the finger: breath (woodwinds, brass), the player's movement shapes it */
    breath: {
      down(P) { const i = hitEl(P.l); P.el = i; if (i < 0) return false; const e = S.els[i]; P.m = midi(e.deg); P.h = hold(P.m, { gain: (S.d.gain || .7) * .75, attack: S.d.attack, release: S.d.release, cut: S.d.cut });
        if (S.d.layer) P.h2 = hold(P.m + S.d.layer.off, { v: S.d.layer.v, gain: S.d.layer.g, attack: S.d.attack, release: S.d.release });
        e.act = 1; P.lv = 0; if (S.d.onBreath) S.d.onBreath(P, S, 'down'); return true; },
      move(P, dt) { if (!P.h) return; const i = hitEl(P.l); if (i >= 0 && i !== P.el) { P.el = i; const m = midi(S.els[i].deg); P.m = m; P.h.set({ m, glide: S.d.glide || .05 }); if (P.h2) P.h2.set({ m: m + S.d.layer.off, glide: S.d.glide || .05 }); MUS.rec(voice(), m, .6); S.els[i].act = 1; } },
      step(P, dt) { if (!P.h) return; const sp = Math.hypot(P.vx, P.vy); P.lv += (cl(sp / 900, 0, 1) - P.lv) * (1 - Math.exp(-dt * 6));
        const held = (T() - P.t0) / 1000, cres = S.d.cres ? Math.min(1, held / S.d.cres) : 0, base = (S.d.gain || .7);
        const lvl = base * (.62 + .38 * P.lv + .35 * cres) * (S.d.levelOf ? S.d.levelOf(P, S) : 1);
        const bend = S.d.bendOf ? S.d.bendOf(P, S) : 0, vib = S.d.vibOf ? S.d.vibOf(P, S) : (S.mo && S.mo.on() ? Math.min(1, Math.abs(S.mo.x) * 1.4) : Math.min(.5, P.wig || 0));
        P.h.set({ level: lvl, bend, vib, bright: S.d.cut ? S.d.cut * (.6 + .4 * P.lv + .5 * cres) : null, levelT: .08 }); if (P.h2) P.h2.set({ level: S.d.layer.g * (.7 + .3 * cres), bend });
        if (P.el >= 0) S.els[P.el].act = Math.max(S.els[P.el].act, .55 + .45 * P.lv); },
      up(P) { if (P.h) P.h.stop(S.d.release); if (P.h2) P.h2.stop(S.d.release); P.h = P.h2 = null; if (S.d.onBreath) S.d.onBreath(P, S, 'up'); } },
    /* bowing: draw the finger across a string; the speed of the bow is the loudness, where you touch along it the note */
    bow: {
      down(P) { const i = hitEl(P.l); P.el = i; if (i < 0) return false; P.bow = 0; P.m = bowNote(i, P.l.y); P.started = false; return true; },
      move(P) { if (P.el < 0) return; const i = hitEl(P.l); if (i >= 0 && i !== P.el) { if (P.h) { P.h.stop(.25); P.h = null; } P.el = i; P.started = false; }
        const m = bowNote(P.el, P.l.y); if (P.h && m !== P.m) { P.h.set({ m, glide: .07 }); MUS.rec(bowVoice(P.el), m, .6); } P.m = m;
        if (!P.h && P.moved > 10) { P.bow = Math.max(P.bow, .35); P.h = hold(P.m, { v: bowVoice(P.el), gain: .3, attack: .1, release: .45 }); P.started = true; } },   /* the bow catches as soon as it moves */
      step(P, dt) { if (P.el < 0) return; const bs = Math.abs(P.vx) + Math.abs(P.vy) * .25; P.bow += (cl(bs / 700, 0, 1) - P.bow) * (1 - Math.exp(-dt * 8));
        if (!P.h && P.bow > .12) { P.h = hold(P.m, { v: bowVoice(P.el), gain: .2, attack: .12, release: .45 }); P.started = true; }
        if (P.h) { P.h.set({ level: .2 + .75 * P.bow, vib: S.mo && S.mo.on() ? Math.min(1, Math.abs(S.mo.x) * 1.6) : .18 + .2 * P.bow, levelT: .07 }); }
        const e = S.els[P.el]; e.act = Math.max(e.act, .25 + .75 * P.bow); e.pos = P.l.y; },
      up(P) { if (P.h) P.h.stop(.45); else if (P.el >= 0 && !P.started && T() - P.t0 < 300) { strike(P.m, .7, P.m < 55 ? 'upright' : 'harp'); S.els[P.el].act = 1; } P.h = null; } },
    /* stretch and pluck: grab a string, pull it, let go; a string still ringing bends as you pull it; swipe across to strum */
    pluck: {
      down(P) { const i = hitEl(P.l); P.el = i; P.prevY = P.l.y; P.prevX = P.l.x; if (i < 0) { P.strum = true; return true; } const e = S.els[i]; e.grab = true; e.gx = P.l.x; e.disp = 0; return true; },
      move(P) { if (P.strum) { strumCross(P); return; } const e = S.els[P.el]; if (!e) return; const dy = cl(P.l.y - e.y, -.16, .16); e.disp = dy; e.gx = P.l.x;
        if (e.h && !e.h.dead && T() - e.pt < 3500 && T() - P.t0 > 220 && Math.abs(dy) > .025) { e.bent = true; e.h.set({ bend: Math.abs(dy) / .16 * 2, glide: .02 }); } },
      up(P) { if (P.strum || P.el < 0) return; const e = S.els[P.el]; e.grab = false; const a = Math.abs(e.disp || 0) / .16;
        /* a pulled, ringing string springs back to pitch and keeps ringing; anything else (a tap, a fresh pull) plucks */
        if (e.bent && e.h && !e.h.dead) e.h.set({ bend: 0, glide: .06 }); else pluckOne(P.el, .45 + .6 * a); e.bent = false; e.amp = Math.max(e.amp || 0, .35 + .65 * a); e.ph = 0; e.disp = 0; } },
    /* strum: every string the finger crosses is plucked; a still finger on a string locks a tremolo on */
    strum: {
      down(P) { P.prevX = P.l.x; P.prevY = P.l.y; const i = hitEl(P.l); P.el = i; if (i >= 0) { if (S.els[i].latched) { latchToggle(i); P.rel = true; return true; } pluckOne(i, .75); } return true; },
      move(P) { strumCross(P); },
      hold(P) { if (P.el < 0 || P.rel || P.moved > 18) return; const e = S.els[P.el]; if (!e.latched) latchToggle(P.el, Object.assign(rollSpec(e), { pat: '0.2.4.2.0.2.4.2.' })); } },
    /* a slide: the pitch follows the finger along the tube, easing onto the notes of the scale */
    slide: {
      down(P) { const i = hitEl(P.l); P.el = i; if (i < 0) return false; P.m = slideNote(i, P.l.y); P.h = hold(P.m, { gain: .65, attack: .06, release: .4 }); S.els[i].act = 1; return true; },
      move(P) { if (!P.h) return; const m = slideNote(P.el, P.l.y); P.h.set({ m, glide: .035 }); if (Math.round(m) !== Math.round(P.m)) MUS.rec(voice(), Math.round(m), .5); P.m = m; S.els[P.el].pos = P.l.y; },
      step(P, dt) { if (!P.h) return; const sp = Math.hypot(P.vx, P.vy); P.lv = (P.lv || 0) + (cl(sp / 900, 0, 1) - (P.lv || 0)) * (1 - Math.exp(-dt * 5)); P.h.set({ level: .55 + .35 * P.lv, vib: .12 }); S.els[P.el].act = Math.max(S.els[P.el].act, .6 + .4 * P.lv); },
      up(P) { if (P.h) P.h.stop(.4); P.h = null; } },
    /* a field: anywhere plays; across is the note (snapping gently between notes), up and down shapes the sound */
    field: {
      down(P) { P.el = -1; const n = fieldNote(P.l); P.m = n; P.h = hold(n, { gain: S.d.gain || .6, attack: S.d.attack, release: S.d.release, cut: 900, q: S.d.q }); P.fresh = true; fieldShape(P); return true; },
      move(P) { if (!P.h) return; const n = fieldNote(P.l); if (n !== P.m) { P.h.set({ m: n, glide: S.d.glide || .06 }); MUS.rec(voice(), Math.round(n), .45); } P.m = n; fieldShape(P); },
      step(P) { if (P.h) fieldShape(P); },
      up(P) { if (P.h) P.h.stop(S.d.release); P.h = null; } } };
  C.pulse = C.strike; C.tiles = C.strike;   /* their instruments add their own touches on top (rhythm patterns, pulses) */
  function hitOne(P, i, vel) { const e = S.els[i], dr = Math.hypot(P.l.x - e.x, P.l.y - e.y) / Math.max(.01, e.r), edge = dr > (S.d.edgeAt || .72);
    const v = edge && e.edge ? e.edge : (e.v || voice()), m = midi(e.deg) + (edge && e.edgeOct ? e.edgeOct * 12 : 0), g = (e.g || S.d.gain || .85) * vel * (edge ? .8 : 1);
    strike(m, g, v); if (e.also) strike(m + (e.also.off || 0), g * e.also.g, e.also.v); e.act = 1; e.hit = T(); P.tn = T(); shock(e.x, e.y, (edge ? .6 : 1) * vel); if (S.d.onHit) S.d.onHit(i, P, S, edge); }
  function pluckOne(i, vel) { const e = S.els[i], m = midi(e.deg); if (!live()) { e.amp = Math.max(e.amp || 0, vel); return; }
    if (e.h && !e.h.dead) e.h.stop(.08); e.h = hold(m, { gain: .62 * vel, release: .3, rec: true, auto: 4 }); e.pt = T(); if (e.also) strike(m + (e.also.off || 0), .35 * vel, e.also.v);
    e.amp = Math.max(e.amp || 0, vel); e.ph = 0; e.act = 1; }
  function strumCross(P) { S.els.forEach((e, i) => { const y0 = P.prevY, y1 = P.l.y, x0 = P.prevX, x1 = P.l.x, ey = S.d.crossY ? S.d.crossY(e, P.l.x) : e.y, ex = S.d.crossX ? S.d.crossX(e, P.l.y) : null;
      const crossed = ex != null ? ((x0 - ex) * (x1 - ex) < 0 && Math.abs(P.l.y - e.y) < (e.len || .9)) : ((y0 - ey) * (y1 - ey) < 0 && (!e.seg || (P.l.x > Math.min(e.seg[0], e.seg[2]) && P.l.x < Math.max(e.seg[0], e.seg[2]))));
      if (crossed && T() - (e.lastS || 0) > 60) { e.lastS = T(); pluckOne(i, cl(Math.hypot(P.vx, P.vy) / 1600, .4, 1)); } }); P.prevY = P.l.y; P.prevX = P.l.x; }
  function bowNote(i, y) { const e = S.els[i], f = cl((y - e.y0) / (e.y1 - e.y0), 0, .999), steps = e.steps || 5; return midi(e.deg + Math.floor(f * steps)); }
  const bowVoice = i => S.els[i].v || voice();
  function slideNote(i, y) { const e = S.els[i], c = cl((y - e.y0) / (e.y1 - e.y0), 0, 1) * (e.steps || 7), d = Math.floor(c), f = c - d, k = f < .5 ? Math.pow(f * 2, 3) / 2 : 1 - Math.pow((1 - f) * 2, 3) / 2;   /* most of the way it sits on a note, then moves quickly to the next */
    const a = midi(e.deg + d), b = midi(e.deg + d + 1); return a + (b - a) * k; }
  function fieldNote(l) { const n = S.d.cols || 8, f = cl((l.x + .5) * n, 0, n - .001), d = Math.floor(f), oct = S.d.octOfY ? S.d.octOfY(l.y) : 0; return midi(d, oct); }
  function fieldShape(P) { if (!P.h) return; const yb = cl((P.l.y + 1) / 2, 0, 1); P.h.set({ bright: 350 + 3600 * yb * yb, level: (S.d.gain || .6) * (.75 + .25 * yb), vib: S.d.vib || .1 }); }

  /* ---------------- touches ---------------- */
  function pdown(p, id) { if (!S.d) return; audioInit(); if (live()) audioInit(); askMotion();
    const l = locate(p.x, p.y), P = { id, x: p.x, y: p.y, l, t0: T(), lt: T(), vx: 0, vy: 0, moved: 0, el: -1, held: false, wig: 0, ly: l.y };
    S.pts[id] = P; const c = C[S.d.mech] || C.strike; const took = S.d.down ? S.d.down(P, S) : c.down(P);
    P.bg = !took || (P.el < 0 && !P.strum && S.d.mech !== 'field' && !S.d.down);
    const bg = Object.values(S.pts).filter(q => q.bg); if (bg.length === 2) { const [A, B] = bg; S.pinch = { d: Math.hypot(A.x - B.x, A.y - B.y), ids: [A.id, B.id] }; }
    if (S.d.mech === 'field' && Object.keys(S.pts).length === 2) { const [A, B] = Object.values(S.pts); S.pinch = { d: Math.hypot(A.x - B.x, A.y - B.y), ids: [A.id, B.id], soft: true }; }
    try { hap(); } catch (e) {} }
  function pmove(p, id) { const P = S.pts[id]; if (!P) return; const now = T(), dt = Math.max(.008, (now - P.lt) / 1000), dx = p.x - P.x, dy = p.y - P.y;
    P.vx = P.vx * .5 + dx / dt * .5; P.vy = P.vy * .5 + dy / dt * .5; P.x = p.x; P.y = p.y; P.lt = now; P.moved += Math.hypot(dx, dy); P.wig = P.wig * .9 + Math.abs(dy) * .02;
    if (S.pinch && S.pinch.ids.includes(id)) { const A = S.pts[S.pinch.ids[0]], B = S.pts[S.pinch.ids[1]]; if (A && B) { const d = Math.hypot(A.x - B.x, A.y - B.y); S.z = cl(S.z - Math.log2(d / Math.max(1, S.pinch.d)) * (S.pinch.soft ? .6 : 1), -.6, S.d.zx || 1.8); S.zu = S.z; S.pinch.d = d; } }
    P.l = locate(p.x, p.y); if (P.bg) return; const c = C[S.d.mech] || C.strike; if (S.d.move) S.d.move(P, S, dt); else if (c.move) c.move(P, dt); }
  function pup(p, id) { const P = S.pts[id]; delete S.pts[id]; if (S.pinch && S.pinch.ids.includes(id)) S.pinch = null; if (!P) return; if (p) P.l = locate(p.x, p.y);
    const c = C[S.d.mech] || C.strike; if (S.d.up) S.d.up(P, S); else if (c.up) c.up(P); if (P.h) { P.h.stop(.2); P.h = null; } }
  function holdCheck() { const now = T(); Object.values(S.pts).forEach(P => { if (P.held || P.bg || P.moved > 14 || now - P.t0 < 430) return; P.held = true; const c = C[S.d.mech] || C.strike; if (S.d.hold) S.d.hold(P, S); else if (c.hold) c.hold(P); }); }
  function releaseAll() { Object.keys(S.pts).forEach(id => pup(null, id)); S.pts = {}; S.els.forEach((e, i) => { if (e.latched) { MUS.riff(LATCH(i), S.d.groove); e.latched = false; } if (e.h) { e.h.stop(.1); e.h = null; } }); VX.stopAll(.12); }
  function latchedCount() { return S.els.filter(e => e.latched).length; }

  /* ---------------- motion: asked on the first touch, only where an instrument uses it ---------------- */
  function askMotion() { if (S.asked || !S.d || !S.d.motion) return; S.asked = true; S.mo = XP.motion(S.d.motion === 'gravity' ? 'gravity' : 'rotation', { smooth: 5 });
    try { if (!MO.seen) S.mo.ask(() => {}); else S.mo.recenter(); } catch (e) {}
    if (S.d.motion === 'shake') { S.shake = e => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a || a.x == null) return; const m = Math.hypot(a.x, a.y, a.z || 0), now = T();
        if (S.lastAcc != null && Math.abs(m - S.lastAcc) > 7 && now - (S.lastShake || 0) > 110) { S.lastShake = now; if (S.d.onShake) S.d.onShake(S, Math.min(1, Math.abs(m - S.lastAcc) / 20)); } S.lastAcc = m; };
      addEventListener('devicemotion', S.shake); } }

  /* ---------------- drawing ---------------- */
  function program(d) { return R.program(d.id, LIB + repGLSL(d.rep) + '\n' + d.scene + MAIN); }
  function audioTap() { if (S.an || !AC || !OUT) return; try { S.an = AC.createAnalyser(); S.an.fftSize = 64; S.an.smoothingTimeConstant = .6; OUT.connect(S.an); S.anBuf = new Uint8Array(S.an.frequencyBinCount); } catch (e) { S.an = null; } }
  function audioLevel() { if (!S.an) { if (AC && live()) audioTap(); return 0; } S.an.getByteFrequencyData(S.anBuf); let s = 0; for (let i = 1; i < 12; i++) s += S.anBuf[i]; return s / (11 * 255); }
  function render() { const d = S.d; if (!d || !R.gl) return; if (!program(d)) return;
    UE.fill(0); UX.fill(0); S.els.slice(0, MAXE).forEach((e, i) => { const v = d.pack ? d.pack(e, i, S) : [e.x || 0, e.y || 0, e.r || 0, e.act || 0]; UE.set(v, i * 4); const x = d.packX ? d.packX(e, i, S) : [e.amp || 0, e.ph || 0, e.disp || 0, e.latched ? 1 : 0]; UX.set(x, i * 4); });
    US.fill(0); S.shocks.forEach((s, i) => US.set([s.x, s.y, s.t, s.s], i * 4));
    UT.fill(0); Object.values(S.pts).slice(0, 5).forEach((P, i) => UT.set([P.l.x, P.l.y, 1, P.held ? 1 : 0], i * 4));
    const m = Math.min(R.cv.width, R.cv.height);
    R.draw(d.id, { uRes: [R.cv.width, R.cv.height], uT: S.t % 3600, uZf: zf(), uZoom: S.z, uPx: 1 / m, uN: Math.min(MAXE, S.els.length), uEn: Math.min(1.5, S.en), uAu: S.au, uTilt: S.tilt, uE: UE, uX: UX, uS: US, uTc: UT, uP: S.P, uQ: S.Q }); }

  /* ---------------- the music panel: its sound, its settings ---------------- */
  const ROWS = [
    { k: 'latch', title: 'Holding still', items: ['Locks on (touch again to let go)', 'Only while you hold'] },
    { k: 'kb', title: 'Keyboard', items: ['Off', 'Over the picture'] },
    { k: 'quiet', title: 'Silent play', items: ['Off: with sound', 'On: just the picture'] }];
  function rowSel(k) { if (k === 'kb') return STAGE.active() ? 1 : 0; if (k === 'quiet') return live() ? 0 : 1; return store.get('inst_' + k, 0) | 0; }
  function rowSet(k, i) { if (k === 'kb') return keyboard(!!i); if (k === 'quiet') { if (i) { releaseAll(); MUS.setOn(false); } else { MUS.setOn(true); audioInit(); } return; } store.set('inst_' + k, i); if (k === 'latch' && i) S.els.forEach((e, j) => { if (e.latched) { MUS.riff(LATCH(j), S.d.groove); e.latched = false; } }); }
  function keyboard(on) { if (G.barPoke) G.barPoke(); store.set('inst_kb', !!on); if (on) { store.set('jam_slide', false); if (!STAGE.active()) STAGE.start(g); } else { STAGE.stop(); G.jamStage = null; } MUS.ui(); }

  /* ---------------- the game object the host runs ---------------- */
  const g = { id: 'inst', n: 'Instrument', hue: '#ffb86b', ic: 'gkscope', line: 'Eighteen instruments to play with your fingers.', tag: 'An instrument you play.',
    how: { touch: '', motion: '' }, best: { fmt: () => '', better: () => false }, touchOnly: true, wide: true, offWheel: true, music: 'always', multi: true, partsWithKeys: true, lazyAudio: true, bare: true, frameOpt: { noScore: true } };
  g.sounds = () => SOUNDS().map(named); g.sound = () => { const L = SOUNDS(), i = store.get(sndKey(), -1); return i >= 0 && i < L.length ? i : Math.max(0, L.indexOf(S.d.voice)); };
  g.setSound = i => { store.set(sndKey(), i | 0); try { const n = SOUNDS()[i | 0]; if (SAMPLES.has(n)) SAMPLES.load(n); } catch (e) {} };
  g.soundDef = () => ({ on: store.get(sndKey(), -1) < 0, n: named(S.d.voice) }); g.resetSound = () => { store.set(sndKey(), -1); preload(); };
  g.preview = () => { if (!live()) MUS.setOn(true); [0, 2, 4, 5].forEach((dg, k) => setTimeout(() => { try { strike(midi(dg), .7, S.d.voice); } catch (e) {} }, k * 260)); };
  g.panelRows = () => ROWS.map(r => ({ title: r.title, items: r.items, sel: rowSel(r.k), set: i => rowSet(r.k, i) }));
  g.start = () => { if (S.open) return; S.open = true; G.el.classList.add('xp'); const d = D(); S.d = d;
    R.init(G.el); R.quality('inst_' + d.id); R.size();
    S.pm = MUS.M.on; MUS.M.on = store.get('inst_on', true) !== false;
    S.prevGroove = store.get('mus_groove', null); if (d.groove) store.set('mus_groove', d.groove);   /* its own accompaniment, ready when the beat is switched on (never started for you) */
    Object.assign(S, { t: 10 + Math.random() * 30, z: 0, zu: 0, zv: 0, pts: {}, shocks: [], en: .3, au: 0, pinch: null, asked: false, lastR: 0, extra: {}, P: [0, 0, 0, 0], Q: [0, 0, 0, 0] });
    S.els = d.els().map(e => Object.assign({ act: 0, amp: 0, ph: 0, disp: 0, latched: false }, e));
    if (d.start) d.start(S); if (R.gl) program(d); preload(); try { if (G.barPoke) G.barPoke(); } catch (e) {}
    if (store.get('inst_kb', false)) setTimeout(() => { if (S.open && !STAGE.active()) { STAGE.start(g); MUS.ui(); } }, 0); };
  g.stop = () => { if (!S.open) return; S.open = false; releaseAll(); if (S.d && S.d.stop) S.d.stop(S);
    if (S.shake) { removeEventListener('devicemotion', S.shake); S.shake = null; }
    store.set('inst_on', MUS.M.on); MUS.M.on = S.pm == null ? MUS.M.on : S.pm; store.set('mus_on', MUS.M.on);
    if (S.prevGroove != null) store.set('mus_groove', S.prevGroove);
    try { if (S.an) OUT.disconnect(S.an); } catch (e) {} S.an = null; R.free(); G.el.classList.remove('xp'); };
  g.lay = () => { R.size(); };
  g.down = p => { S.prim = G.ptr; pdown(p, S.prim); }; g.move = p => pmove(p, S.prim); g.up = p => pup(p, S.prim);
  g.down2 = (p, id) => pdown(p, id); g.move2 = (p, id) => pmove(p, id); g.up2 = (p, id) => pup(p, id);
  g.canSwitch = () => true; g.stopHeld = () => { const n = latchedCount(); S.els.forEach((e, i) => { if (e.latched) { MUS.riff(LATCH(i), S.d.groove); e.latched = false; } }); return n; };
  g.step = dt => { if (!S.d) return; S.t += dt; holdCheck(); VX.tick(); const d = S.d, c = C[d.mech] || C.strike;
    Object.values(S.pts).forEach(P => { if (!P.bg) { if (d.stepP) d.stepP(P, S, dt); else if (c.step) c.step(P, dt); } P.vx *= Math.exp(-dt * 6); P.vy *= Math.exp(-dt * 6); });
    if (store.get('inst_latch', 0)) {}
    S.els.forEach(e => { e.act = Math.max(e.latched ? .55 + .45 * MUS.riffBeat(LATCH(S.els.indexOf(e))) : 0, (e.act || 0) * Math.exp(-dt * (d.fade || 3.2))); if (e.amp) { e.amp *= Math.exp(-dt * (d.damp || 1.1)); e.ph += dt; if (e.amp < .01) e.amp = 0; } });
    S.shocks.forEach(s => { s.t += dt; }); S.shocks = S.shocks.filter(s => s.t < 3);
    const any = Object.keys(S.pts).length; S.en += ((any ? .7 : .15) - S.en) * (1 - Math.exp(-dt * 1.5));
    if (!S.pinch) { S.z += S.zv * dt; S.zv *= Math.exp(-dt * 2); S.z += (S.zu + .05 * Math.sin(S.t * .13) - S.z) * dt * .4; S.z = cl(S.z, -.6, d.zx || 1.8); }
    const lv = live() ? audioLevel() : 0; S.au += (lv - S.au) * .25;
    if (S.mo) { S.mo.read(dt); S.tilt = [S.mo.x, S.mo.y]; }
    if (d.step) d.step(S, dt); };
  g.draw = c => { if (!R.cv) return; const now = performance.now(), fd = S.lastR ? (now - S.lastR) / 1000 : 0; S.lastR = now; R.frame(fd); render(); };   /* resize first, then draw: a canvas resized after drawing shows an empty frame */
  g.test = { S, R, DEFS, midi, locate, hitEl, repJS, voice, rows: () => g.panelRows(), grab: () => { render(); return R.grab(); } };

  /* ---------------- adding instruments ---------------- */
  function add(d) { DEFS.push(d); const i = DEFS.length - 1;
    XP.experience('instruments', { id: d.id, n: d.n, hue: d.hue, ic: 'pic:shots/fidget-i-' + d.id + '.jpg', pics: ['shots/fidget-i-' + d.id + '.jpg'], fam: d.fam, ready: true,
      open: () => { store.set('inst_var', i); GAMES.open('inst', { direct: true }); } }); }
  return { add, DEFS, g, S, midi, C, hold, strike, scale, locate, shock, latchToggle, rollSpec, hitOne, voice };
})();
const inst = INST.g;
