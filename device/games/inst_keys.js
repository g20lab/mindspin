/* ======================= Instruments · Keys: Infinity Keys, Liquid Keys, Prism Keys ======================= */

/* ---- 4. Infinity Keys: a road of glass keys flowing out of a dusk horizon towards you, in seven lanes, the scale laid
   across them (the Joyride idea: a moving musical landscape). Touch a lane and its note plays; keep the finger there and
   every key that passes under it plays again, in time with the beat when one is running. Tilt the phone to glide across
   the lanes. Zoom out: the camera rises and the road widens into more lanes, all playable. Sound: grand piano. ---- */
(() => {
  const SP = .34, YH = .38;   /* key spacing along the road; the horizon */
  const cam = S => ({ h: .55 * Math.pow(2, S.z * .35), f: .054 / Math.pow(2, S.z * .55) });
  function laneAt(S, px, py) { if (py > YH - .02) return null; const c = cam(S), z = c.h / (YH - py), x = px * z / c.f + S.P[1]; return { L: Math.floor(x + 3.5), z, s: z + S.P[0] }; }
  const has = (L, k) => { const fr = v => v - Math.floor(v); let x = fr(L * 123.34), y = fr(k * 456.21); const d = x * (x + 45.32) + y * (y + 45.32); x += d; y += d; return fr(x * y) > .45; };
  const open = (S, L) => Math.abs(Math.floor(L / 7)) <= Math.max(0, S.z) * 2.5 + .5;   /* the road is seven lanes; zooming out opens the roads beside it */
  const scr = (S, P) => { const m = Math.min(innerWidth, innerHeight); return [(P.x - innerWidth / 2) / m, (innerHeight / 2 - P.y) / m]; };
  INST.add({ id: 'ikeys', n: 'Infinity Keys', fam: 'Keys', hue: '#ff8bd0', voice: 'piano', sounds: ['piano', 'rhodes', 'harp', 'marim'], also: ['rhodes'],
    groove: 'synthwave', scale: 'pent', oct: 0, mech: 'lanes', gain: .75, rep: { k: 'none' }, zx: 1.6, motion: 'tilt', fade: 2.8, noLatch: true, hold: () => {},
    els: () => [0, 1, 2, 3, 4, 5, 6].map(i => ({ deg: i, act: 0 })),
    start: S => { S.P = [0, 0, 0, 0]; },
    down: (P, S) => { const [px, py] = scr(S, P), h = laneAt(S, px, py); if (!h || !open(S, h.L)) return false; const d = ((h.L % 7) + 7) % 7; P.lane = h.L; P.seg = Math.floor(h.s / SP); P.el = d;
      INST.strike(INST.midi(d + 7 * Math.floor(h.L / 7) * 0), .8); S.els[d].act = 1; S.Q[0] = h.L; S.Q[1] = 1; return true; },
    move: (P, S) => { const [px, py] = scr(S, P), h = laneAt(S, px, py); if (!h || !open(S, h.L)) return; if (h.L !== P.lane) { P.lane = h.L; const d = ((h.L % 7) + 7) % 7; P.el = d; P.seg = Math.floor(h.s / SP); INST.strike(INST.midi(d), .65); S.els[d].act = 1; } },
    stepP: (P, S) => { const [px, py] = scr(S, P), h = laneAt(S, px, py); if (!h || P.lane == null) return; const k = Math.floor((h.s - .15) / SP);
      if (k !== P.seg) { P.seg = k; if (has(P.lane, k)) { const d = ((P.lane % 7) + 7) % 7; INST.strike(INST.midi(d), .6); S.els[d].act = 1; } } },
    step: (S, dt) => { const k = MUS.key(), bpm = k.bpm || 96, base = SP / (60 / bpm); const tf = S.mo && S.mo.on() && !k.bpm ? 1 + S.mo.y * .5 : 1;
      S.P[0] += base * tf * dt; S.P[1] += ((S.mo && S.mo.on() ? S.mo.x * 3 : 0) - S.P[1]) * (1 - Math.exp(-dt * 2)); const c = cam(S); S.P[2] = c.h; S.P[3] = c.f; S.Q[1] *= Math.exp(-dt * 3); },
    pack: (e) => [e.act, 0, 0, 0],
    scene: `
float hasK(float L,float k){return step(.45,h21(vec2(L,k)));}
vec3 laneCol(float d){return pal(d/7.,vec3(.55,.45,.6),vec3(.45,.35,.4),vec3(1.),vec3(.0,.15,.35));}
vec3 sky(vec2 p){float y=p.y-${YH.toFixed(2)};vec3 c=mix(vec3(1.,.42,.25),vec3(.32,.08,.35),smoothstep(0.,.35,y));c=mix(c,vec3(.02,.015,.07),smoothstep(.3,.95,y));
 vec2 sd=p-vec2(.0,${YH.toFixed(2)}+.1);float sun=smoothstep(.22,.2,length(sd));float bands=step(.35,fract((sd.y+.04)*28.))*smoothstep(.04,-.12,sd.y)+step(-.02,sd.y);c=mix(c,mix(vec3(1.,.55,.25),vec3(1.,.9,.55),smoothstep(-.2,.2,sd.y)),sun*bands);
 c+=vec3(1.,.4,.3)*exp(-length(sd*vec2(.6,2.2))*2.6)*.5;float st=pow(h21(floor(p*260.)),40.)*smoothstep(.15,.5,y);c+=vec3(.9,.9,1.)*st*1.5;return c;}
vec3 dunes(vec2 p,vec3 c){float hz=${YH.toFixed(2)};float x=p.x/uZf;float d1=hz+.05+.05*sin(x*3.1+1.)+.03*fbm(vec2(x*4.,1.))-.02;float d2=hz+.02+.03*sin(x*5.7+uP.y*.05)+.02*fbm(vec2(x*9.,3.));
 c=mix(c,vec3(.13,.03,.12)*(.6+.4*fbm(vec2(x*20.,p.y*30.))),smoothstep(d1+PX,d1-PX,p.y));c=mix(c,vec3(.05,.012,.05),smoothstep(d2+PX,d2-PX,p.y));return c;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){float hz=${YH.toFixed(2)};vec3 col=sky(p);col=dunes(p,col);
 if(p.y<hz-.005){float h=uP.z,F=uP.w;float z=h/(hz-p.y);float x=p.x*z/F+uP.y;float s=z+uP.x;float L=floor(x+3.5);float fx=fract(x+3.5);float d=mod(L,7.);
  float fog=exp(-z*.11);float grp=floor(L/7.);float onR=step(abs(grp),max(uZoom,0.)*2.5+.5);vec3 road=vec3(.006,.004,.012)+vec3(.02,.01,.03)*fbm(vec2(x*2.,s*.6));
  vec3 sand=vec3(.03,.012,.02)*(.6+.8*fbm(vec2(x*1.2,s*2.)))+vec3(.06,.02,.03)*pow(.5+.5*sin(x*.9+fbm(vec2(x*.3,s*.4))*4.),6.)*.5;road=mix(sand,road,onR);
  float kk=floor(s/${SP.toFixed(2)});float fs=fract(s/${SP.toFixed(2)})*${SP.toFixed(2)};float key=hasK(L,kk)*smoothstep(.04,.05,fs)*smoothstep(.28,.27,fs)*smoothstep(.07,.09,fx)*smoothstep(.93,.91,fx);
  float aw=0.;for(int i=0;i<7;i++){if(abs(float(i)-d)<.5)aw=uE[i].x;}
  vec3 kc=laneCol(d);float edge=min(min(fx-.08,.92-fx),min(fs-.045,.275-fs)*3.);float bev=smoothstep(0.,.07,edge);
  vec3 glass=kc*(.08+.25*bev)+kc*(1.-bev)*.9+vec3(1.)*pow(1.-bev,6.)*.35;glass+=kc*aw*(1.5+1.5*(1.-bev));
  vec3 refl=kc*hasK(L,kk-1.)*exp(-(fs-.275)*14.)*.12*step(.275,fs);
  float lane=smoothstep(.03,.0,min(fx,1.-fx))*.6;vec3 lc=mix(kc,vec3(1.),.3)*(lane*(.25+aw*1.5));
  float under=exp(-pow((fx-.5)*2.2,2.))*aw*.25;
  key*=onR;lc*=onR;refl*=onR;float rim=onR*0.+smoothstep(.04,0.,min(abs(x+3.5-7.*grp),abs(x-3.5-7.*grp)))*onR;
  col=mix(col,(road+lc+refl+kc*under*onR)*1.+vec3(1.,.5,.7)*rim*.4+mix(vec3(0.),glass,key),fog)+vec3(.5,.15,.3)*(1.-fog)*.5*smoothstep(hz-.2,hz,p.y);
  col=mix(col,col+kc*key*.2*uAu,1.);}
 col*=1.-.25*smoothstep(.7,1.5,length(p*vec2(1.,.6)));return col;}` });
})();

/* ---- 5. Liquid Keys: eight drops of liquid metal on a black glass pool, each a note of a warm electric piano. Touch a drop
   and it plays; pull and it stretches after your finger and the note bends with it; let go and it wobbles back. Slide
   across and the drops pour a glissando; hold still and the drop shivers into a tremolo until touched again. Oil-slick
   colours ripple across their skins. Zoom out: a whole pool of drops. ---- */
INST.add({ id: 'liquid', n: 'Liquid Keys', fam: 'Keys', hue: '#9fd8ff', voice: 'rhodes', sounds: ['rhodes', 'piano', 'bell', 'marim'],
  groove: 'lofi', scale: 'pent', oct: 0, mech: 'liquid', gain: .8, rep: { k: 'field', D: 2.3, j: .45, k0: .5, k1: .78 }, zx: 2, fade: 2.2,
  els: () => [[-.17, -.78, .13], [.18, -.6, .14], [-.2, -.33, .135], [.16, -.1, .145], [-.15, .14, .13], [.19, .37, .125], [-.16, .6, .12], [.15, .83, .11]].map(([x, y, r], i) => ({ x, y, r, deg: i, ox: 0, oy: 0, vx: 0, vy: 0 })),
  down: (P, S) => { const i = INST.g.test.hitEl(P.l); P.el = i; if (i < 0) return false; const e = S.els[i];
    if (e.latched) { INST.latchToggle(i); P.rel = true; return true; } P.m = INST.midi(e.deg); P.h = INST.hold(P.m, { gain: .7, release: .9, auto: 6 }); e.act = 1; P.gx = P.l.x; P.gy = P.l.y; return true; },
  move: (P, S) => { if (P.rel) return; const i = INST.g.test.hitEl(P.l); const e = S.els[P.el];
    if (i >= 0 && i !== P.el && (!e || Math.hypot(P.l.x - e.x, P.l.y - e.y) > e.r * 1.6)) { if (P.h) P.h.stop(.8); P.el = i; P.m = INST.midi(S.els[i].deg); P.h = INST.hold(P.m, { gain: .6, release: .9, auto: 6 }); S.els[i].act = 1; return; }
    if (e) { const dx = P.l.x - e.x, dy = P.l.y - e.y, d = Math.hypot(dx, dy), k = Math.min(1, e.r * .9 / Math.max(d, 1e-4)); e.ox = dx * k * .8; e.oy = dy * k * .8; if (P.h) P.h.set({ bend: Math.min(1, Math.hypot(e.ox, e.oy) / e.r) * .7, vib: Math.min(.6, P.wig || 0), glide: .03 }); } },
  up: (P, S) => { if (P.h) P.h.stop(.9); P.h = null; },
  hold: (P, S) => { if (P.rel || P.el < 0 || store.get('inst_latch', 0)) return; const e = S.els[P.el]; if (!e.latched) INST.latchToggle(P.el, Object.assign(INST.rollSpec(e), { pat: '0.0.0.0.0.0.0.0.' })); },
  step: (S, dt) => { S.els.forEach((e, i) => { const held = Object.values(S.pts).some(P => P.el === i && !P.rel); if (!held) { const k = 120, c = 7; e.vx += (-k * e.ox - c * e.vx) * dt; e.vy += (-k * e.oy - c * e.vy) * dt; e.ox += e.vx * dt; e.oy += e.vy * dt; } }); },
  pack: e => [e.x, e.y, e.r, e.act], packX: e => [e.ox, e.oy, Math.hypot(e.vx, e.vy) * .1, e.latched ? 1 : 0],
  scene: `
float field(vec2 l,out vec2 gr){float F=0.;gr=vec2(0.);for(int i=0;i<8;i++){vec4 e=uE[i];vec2 o=uX[i].xy;float r2=e.z*e.z*.9;float r4=r2*r2;
  vec2 d=l-e.xy;float q=dot(d,d)+1e-4;F+=r4/(q*q);gr+=-4.*r4*d/(q*q*q);
  vec2 d2=l-(e.xy+o);float r24=r4*.5*clamp(length(o)/e.z,0.,1.);float q2=dot(d2,d2)+1e-4;F+=r24/(q2*q2);gr+=-4.*r24*d2/(q2*q2*q2);}return F;}
vec3 env(vec3 r){float y=r.y;vec3 c=mix(vec3(.01,.012,.02),vec3(.12,.13,.17),smoothstep(-.2,.9,y));c+=vec3(1.,.96,.9)*smoothstep(.62,.66,r.y)*smoothstep(.5,.2,abs(r.x))*1.6;
 c+=vec3(.5,.7,1.)*smoothstep(.75,.8,-r.x)*smoothstep(.2,.5,r.y+.2)*.7;c+=vec3(1.,.6,.4)*smoothstep(.85,.9,r.x)*.4;return c;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec2 gr;float F=field(l,gr);
 vec3 pool=vec3(.004,.005,.009)+vec3(.012,.014,.022)*fbm(w*2.);float rp=shocks(l,.45,30.);pool+=vec3(.35,.5,.7)*rp*.08;
 float lap=0.;for(int i=0;i<8;i++){vec4 e=uE[i];float d=length(l-e.xy-uX[i].xy*.5);lap+=exp(-pow(d/e.z-1.35,2.)*10.)*(.3+e.w);}
 vec3 col=pool+vec3(.25,.35,.5)*lap*.03;
 float sh=smoothstep(.5,1.,field(l+vec2(-.03,.04),gr));gr=vec2(0.);F=field(l,gr);col*=1.-.6*sh*(1.-smoothstep(.95,1.05,F));
 float cov=smoothstep(.97,1.03,F);if(cov>0.){float hgt=sqrt(max(F-1.,0.));vec3 n=normalize(vec3(-gr*.025/(hgt+.3),1.));vec3 r=reflect(vec3(0.,0.,-1.),n);
  float fr=pow(1.-n.z,2.);float ai=0.;for(int i=0;i<8;i++){vec4 e=uE[i];ai+=e.w*exp(-dot(l-e.xy,l-e.xy)/(e.z*e.z*1.6));}
  float film=fract(F*.08+n.x*.6+n.y*.35+uT*.05+ai*.3);vec3 iri=pal(film,vec3(.5),vec3(.5),vec3(1.),vec3(0.,.33,.67));
  vec3 metal=env(r)*mix(vec3(.82,.85,.9),iri*1.2,.35+.4*fr);metal+=iri*ai*.5+vec3(1.,.9,.8)*ai*.25*(1.-fr);
  col=mix(col,metal,cov);}
 col+=vec3(.4,.6,1.)*touchGlow(l,.08)*.05;col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col*1.2;}` });

/* ---- 6. Prism Keys: a cluster of quartz crystals on dark velvet, nine of them fanning out like a geode, each a note (the
   longer the crystal, the lower). Light refracts through their facets into spectra, a struck crystal fills with light
   that runs to its tip, rainbows wander over the velvet. Slide across for arpeggios, hold for a shimmering tremolo.
   Sound: harp with a soft piano body. Zoom out: rings of smaller clusters, a crystal cave. ---- */
(() => {
  const N = 9, C0 = [0, -.05];
  const els = () => [...Array(N)].map((_, i) => { const a = Math.PI / 2 + (i - (N - 1) / 2) * (Math.PI * 2 / N) * .98, len = .52 - Math.abs(i - (N - 1) / 2) * .025 - (i % 2) * .05, w = .062 + .012 * (len / .5);
    const ax = C0[0] + Math.cos(a) * .07, ay = C0[1] + Math.sin(a) * .07, bx = C0[0] + Math.cos(a) * (.07 + len), by = C0[1] + Math.sin(a) * (.07 + len);
    return { seg: [ax, ay, bx, by], w, a, len, deg: Math.round((.52 - len) / .52 * 10 + i % 3) , x: (ax + bx) / 2, y: (ay + by) / 2 }; }).map((e, i, A) => e);
  INST.add({ id: 'prism', n: 'Prism Keys', fam: 'Keys', hue: '#c7a6ff', voice: 'harp', sounds: ['harp', 'piano', 'marim', 'bell'], also: ['piano'],
    groove: 'ambient', scale: 'hexa', oct: 0, mech: 'strike', gain: .8, slack: .015, roll: '0.1.2.1.0.1.2.1.', fade: 1.8,
    rep: { k: 'rose', R: 2.4, n: 6, s: .5 }, zx: 2.1,
    els: () => { const E = els(); const order = E.map((e, i) => i).sort((a, b) => E[b].len - E[a].len); order.forEach((i, k) => { E[i].deg = k; E[i].also = { v: 'piano', off: 0, g: .3 }; }); return E; },
    pack: e => [e.seg[0], e.seg[1], e.seg[2], e.seg[3]], packX: e => [e.w, e.act, e.latched ? 1 : 0, 0],
    scene: `
vec3 velvet(vec2 w){float f=fbm(w*2.2+vec2(0.,uT*.01));float fold=sin(w.x*5.+f*6.)*.5+.5;vec3 c=mix(vec3(.004,.0012,.007),vec3(.024,.007,.034),fold)*(.7+.6*f);
 float sheen=pow(fold,8.)*.03;vec2 cs=w*1.3+vec2(uT*.03,-uT*.02);float sp=pow(noise(cs*2.)*noise(cs*3.1+4.),5.)*2.;c+=pal(fbm(cs)+uT*.02,vec3(.5),vec3(.5),vec3(1.),vec3(0.,.33,.67))*sp*.1;return c+sheen*.4;}
vec4 crystal(vec2 l,vec4 s,float wd,float a,float lat,vec2 w){vec2 A=s.xy,B=s.zw,ab=B-A;float L=length(ab);vec2 ax=ab/L,nx=vec2(-ax.y,ax.x);vec2 d=l-A;float t=dot(d,ax),u=dot(d,nx);
 float tip=L-wd*1.3;float hw=wd*(t<tip?1.:max(0.,(L-t)/(L-tip)));float sd=max(abs(u)-hw,-t);if(sd>PX*2.)return vec4(0.);float cov=fill(sd);
 float uu=u/max(hw,1e-4);vec3 n=vec3(0.,0.,1.);if(abs(uu)>.5)n=normalize(vec3(nx*sign(uu)*.9,.6));if(t>tip)n=normalize(n+vec3(ax*.8,0.));
 vec3 Ld=normalize(vec3(-.4+uTilt.x*.4,.6,.7));float dif=max(dot(n,Ld),0.);float sp=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),60.);
 vec2 off=n.xy*.08;vec3 back=vec3(velvet(w+off*1.).r,velvet(w+off*1.25).g,velvet(w+off*1.5).b);
 vec3 tint=mix(vec3(.85,.8,1.),vec3(1.,.85,.95),fract(a*.37));float run=exp(-pow((t/L-fract(uT*.6+a))*5.,2.))*lat;
 vec3 col=back*2.2*tint+tint*.04+vec3(1.)*sp*1.4+vec3(.9,.95,1.)*dif*.06;
 float edge=line(abs(uu)-.5,.04)+line(abs(uu)-1.,.06);col+=pal(t*3.+uu+uT*.2,vec3(.5),vec3(.5),vec3(1.),vec3(0.,.33,.67))*edge*.18;
 col+=tint*act0*0.;return vec4(col,cov);}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=velvet(w);
 float bed=exp(-dot(l-vec2(0.,-.05),l-vec2(0.,-.05))*30.);col+=vec3(.25,.2,.35)*bed*.15;
 for(int i=0;i<9;i++){vec4 s=uE[i];vec2 A=s.xy,B=s.zw;float L=length(B-A);vec2 ax=(B-A)/L;vec2 d=l-A;float t=clamp(dot(d,ax),0.,L);float dd=length(d-ax*t);float a=uX[i].y;
  col+=pal(t*2.+float(i)*.1,vec3(.5),vec3(.5),vec3(1.),vec3(0.,.33,.67))*exp(-dd*dd*400.)*a*.25;}
 for(int i=0;i<9;i++){vec4 s=uE[i];float a=uX[i].y;float ang=atan(s.w-s.y,s.z-s.x);vec4 c=crystal(l,s,uX[i].x,float(i)*1.3,a+uX[i].z*.5,w);
  vec2 ab=s.zw-s.xy;float L=length(ab);float t=dot(l-s.xy,ab/L)/L;vec3 glow=pal(float(i)/9.,vec3(.55,.5,.7),vec3(.4,.3,.3),vec3(1.),vec3(.6,.3,.1))*a*(1.2*exp(-pow((t-a*.0-.5)*1.5,2.)));
  col=mix(col,c.rgb+glow,c.a);}
 float core=exp(-length(l-vec2(0.,-.05))*28.);col+=vec3(.95,.85,1.)*core*.4;
 col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col;}`.replace('col+=tint*act0*0.;', '') });
})();
