/* ======================= Instruments · Percussion: Thunder Drums, Rhythm Earth, Rhythm Geometry ======================= */

/* ---- 1. Thunder Drums: a taiko ensemble on a dark stage. Lacquered drums with brass studs and worn hide heads under a warm
   pool of light; every strike throws a golden shockwave across the stage. The middle of a head booms, the edge speaks an
   octave up; hold still on a drum and it rolls in time until you touch it again. Zoom out: the ensemble becomes a ring of
   ensembles, every drum answering yours. Sound: deep tuned festival drums, minor pentatonic, low register. ---- */
INST.add({ id: 'thunder', n: 'Thunder Drums', fam: 'Percussion', hue: '#ff7a3c', voice: 'tk_taiko', sounds: ['tk_taiko', 'tk_djembe', 'tk_tongue'],
  groove: 'afrobeat', scale: 'pent', oct: -1, mech: 'strike', gain: .95, edgeAt: .74, roll: '0...0...0.0.0...', fade: 2.4,
  rep: { k: 'rose', R: 2.25, n: 6, s: .52 }, zx: 2.2,
  els: () => [{ x: 0, y: -.43, r: .29, deg: 0, edge: 'tk_taiko', edgeOct: 1 }, { x: -.25, y: .1, r: .19, deg: 2, edge: 'tk_taiko', edgeOct: 1 }, { x: .25, y: .1, r: .19, deg: 3, edge: 'tk_taiko', edgeOct: 1 },
    { x: -.18, y: .53, r: .145, deg: 4, edge: 'tk_taiko', edgeOct: 1 }, { x: .18, y: .53, r: .145, deg: 5, edge: 'tk_taiko', edgeOct: 1 }, { x: 0, y: .86, r: .1, deg: 7, edge: 'tk_taiko', edgeOct: 1 }],
  scene: `
vec3 planks(vec2 w){float u=w.x*4.;float pl=floor(u);float o=h11(pl)*9.;float g=fbm(vec2(u*1.7+o,w.y*.9+o))*.65+fbm(vec2(u*9.+o,w.y*2.4))*.35;
 float ring=.5+.5*sin((u-pl)*4.+g*10.+w.y*.6);vec3 c=mix(vec3(.012,.005,.0025),vec3(.05,.022,.009),g)*(.78+.22*ring);
 float seam=smoothstep(.02,.0,.5-abs(fract(u)-.5));c*=1.-.7*seam;float sp=pow(noise(vec2(u*30.,w.y*3.)),6.)*.15;return c+sp*vec3(.05,.03,.015);}
vec4 drum(vec2 l,vec2 c,float r,float a,float id,float lat){vec2 d=l-c;float rr=length(d)/r;if(rr>1.02)return vec4(0.);
 float cov=fill(length(d)-r);vec3 L=normalize(vec3(-.35,.55,.85)+vec3(uTilt*.25,0.));vec3 col;float hr=.84;
 if(rr<hr){float x=rr/hr;vec2 dir=d/(length(d)+1e-5);float rip=shocks(l,.9,22.)*.25;
  float slope=-a*.7*x+(.18*pow(x,5.))+rip*sin(x*30.-uT*20.);vec3 n=normalize(vec3(dir*slope*.9,1.));
  float fib=.88+.12*noise(vec2(atan(d.y,d.x)*14.,rr*80.));vec3 hide=mix(vec3(.3,.19,.1),vec3(.52,.38,.22),fbm(l*28.+id*11.))*fib;
  hide=mix(hide*.55,hide,smoothstep(.08,.45,x));hide*=.9+.1*sin(x*60.);
  float dif=max(dot(n,L),0.);float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),34.);
  col=hide*(.1+.95*dif)+vec3(1.,.86,.66)*sp*.16;col+=vec3(1.,.42,.1)*(a*a)*(1.-x*x)*.55+vec3(1.,.55,.2)*lat*.18*(1.-x);
 }else{float x=(rr-hr)/(1.-hr);float ang=atan(d.y,d.x);vec3 n=normalize(vec3((d/length(d))*(x-.45)*2.2,1.));
  vec3 lac=mix(vec3(.22,.012,.008),vec3(.03,.004,.003),smoothstep(.2,1.,x));float dif=max(dot(n,L),0.);float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),60.);
  col=lac*(.25+.9*dif)+vec3(1.,.85,.7)*sp*.9;
  float k=floor(ang/TAU*36.+.5);vec2 tp=vec2(cos(k*TAU/36.),sin(k*TAU/36.))*r*(hr+.045);float td=length(d-tp)/(r*.028);
  if(td<1.){vec3 tn=normalize(vec3((d-tp)/(r*.028),.7));float tdf=max(dot(tn,L),0.);col=mix(col,vec3(.75,.55,.24)*(.25+tdf)+pow(max(dot(reflect(-L,tn),vec3(0.,0.,1.)),0.),20.)*.8,smoothstep(1.,.75,td));}
  col*=1.-.55*smoothstep(.85,1.,x);}
 return vec4(col,cov);}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){
 vec3 col=planks(w);float pool=exp(-dot(l*vec2(1.,.75),l*vec2(1.,.75))*1.5)*1.6+exp(-dot(w,w)*.05)*.25;col*=.2+pool;
 float sh=shocks(l,.95,9.);vec2 dw=vec2(0.);col+=vec3(1.,.55,.2)*sh*.55*(.6+uAu);
 for(int i=0;i<6;i++){if(float(i)>=uN)break;vec4 e=uE[i];vec2 d=l-e.xy-vec2(.035,-.05)*e.z*2.4;float s=smoothstep(e.z*1.15,e.z*.8,length(d));col*=1.-.72*s;}
 for(int i=0;i<6;i++){if(float(i)>=uN)break;vec4 e=uE[i];vec4 dr=drum(l,e.xy,e.z,e.w,float(i),uX[i].w);col=mix(col,dr.rgb,dr.a);col+=vec3(1.,.45,.12)*e.w*exp(-pow(length(l-e.xy)/e.z-1.,2.)*40.)*.3;}
 vec2 sp=p-vec2(-.55,1.2);float shaft=pow(noise(vec2(atan(sp.y,sp.x)*18.,uT*.04)),3.)*smoothstep(2.6,.3,length(sp));
 float dust=pow(noise(w*45.+vec2(uT*.4,-uT*.25)),12.)*shaft*6.;col+=vec3(1.,.7,.4)*(shaft*.025+dust*.35);
 col*=1.-.45*smoothstep(.5,1.4,length(p*vec2(1.,.55)));return col;}` });

/* ---- 2. Rhythm Earth: congas, bongos, a djembe and a clay udu on a woven grass mat in dappled sunlight. Staved wooden shells,
   goat-hide heads, steel hoops and lugs, rope lacing, terracotta. The middle of a head rings open, the edge slaps; the udu's
   hole whoops. Shake the phone and a seed shaker plays along. Zoom out: a circle of drum sets around a village fire. ---- */
INST.add({ id: 'earth', n: 'Rhythm Earth', fam: 'Percussion', hue: '#e0a25a', voice: 'tk_conga', sounds: ['tk_conga', 'tk_bongo', 'tk_djembe', 'tk_udu', 'marim'],
  groove: 'highlife', scale: 'pent', oct: 0, mech: 'strike', gain: .9, edgeAt: .66, roll: '0.0.0...0.0.0...', motion: 'shake', fade: 3,
  rep: { k: 'field', D: 2.5, j: .4, k0: .55, k1: .8 }, zx: 2.1,
  els: () => [{ x: -.21, y: -.5, r: .2, deg: 0, v: 'tk_conga', edge: 'tk_slap', ty: 0 }, { x: .2, y: -.36, r: .175, deg: 2, v: 'tk_conga', edge: 'tk_slap', ty: 0 },
    { x: .05, y: .12, r: .19, deg: -2, v: 'tk_djembe', edge: 'tk_slap', edgeOct: 2, ty: 2 }, { x: -.17, y: .56, r: .105, deg: 5, v: 'tk_bongo', edge: 'tk_slap', ty: 1 },
    { x: .07, y: .62, r: .09, deg: 7, v: 'tk_bongo', edge: 'tk_slap', ty: 1 }, { x: -.25, y: -.05, r: .12, deg: -1, v: 'tk_udu', edge: 'tk_udu', edgeOct: 1, ty: 3 }],
  packX: (e) => [e.ty, 0, 0, e.latched ? 1 : 0],
  onShake: (S, s) => { if (MUS.M.on) MUS.note('tk_shaker', 60, .45 + .5 * s); S.Q[0] = 1; },
  step: (S, dt) => { S.Q[0] *= Math.exp(-dt * 6); },
  scene: `
vec3 weave(vec2 w){vec2 q=w*16.;vec2 c=floor(q),f=fract(q);float ch=mod(c.x+c.y,2.);float hs=sin(f.y*PI),vs=sin(f.x*PI);
 float top=ch<.5?hs:vs;float fib=.85+.15*noise(vec2(ch<.5?q.x*9.:q.y*9.,ch<.5?q.y*2.:q.x*2.));
 vec3 straw=mix(vec3(.16,.08,.025),vec3(.33,.2,.07),h21(c+3.))*fib;vec3 col=straw*(.35+.65*top);col*=1.-.5*smoothstep(.15,0.,min(min(f.x,1.-f.x),min(f.y,1.-f.y))*(1.-top));return col;}
vec3 hide(vec2 l,float x,float id){vec3 c=mix(vec3(.42,.3,.17),vec3(.66,.52,.33),fbm(l*22.+id*7.));c=mix(c,vec3(.2,.12,.06),smoothstep(.5,.85,fbm(l*9.+id*3.))*.6);c=mix(c*.8,c,smoothstep(.1,.5,x));return c;}
vec4 hand(vec2 l,vec2 c,float r,float a,float ty,float id,float lat){vec2 d=l-c;float rr=length(d)/r;if(rr>1.12)return vec4(0.);float ang=atan(d.y,d.x);
 vec3 L=normalize(vec3(-.45,.6,.8)),col;float cov=fill(length(d)-r*(ty>2.5?1.:1.1));
 if(ty>2.5){vec3 n=normalize(vec3(d/r*1.3,sqrt(max(.05,1.-rr*rr))));vec3 clay=mix(vec3(.45,.17,.07),vec3(.7,.33,.15),fbm(l*14.+id))*(.9+.1*noise(l*120.));
  float dif=max(dot(n,L),0.);float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),18.)*.35;col=clay*(.15+dif)+sp*vec3(1.,.9,.8);
  vec2 hp=d-vec2(.25,.2)*r;float hole=smoothstep(.2*r,.16*r,length(hp*vec2(1.,1.25)));col=mix(col,vec3(.02,.008,.004),hole);col*=1.-.4*smoothstep(.24*r,.19*r,length(hp*vec2(1.,1.25)))*(1.-hole);
  col+=vec3(1.,.5,.2)*a*hole*1.5+vec3(1.,.55,.25)*a*(1.-rr)*.4;return vec4(col,cov);}
 float hr=.86;if(rr<hr){float x=rr/hr;vec3 n=normalize(vec3(d/(length(d)+1e-5)*(-a*.8*x+.25*pow(x,6.)),1.));vec3 h=hide(l,x,id);if(ty<.5)h=mix(h,h*.7,exp(-pow(d.x/r*6.,2.))*.4);
  float dif=max(dot(n,L),0.);col=h*(.2+.95*dif)+pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),26.)*.15*vec3(1.,.95,.85);col+=vec3(1.,.62,.28)*a*a*(1.-x)*.9+vec3(1.,.7,.3)*lat*.2*(1.-x);return vec4(col,cov);}
 float x=(rr-hr)/(1.1-hr);vec3 n=normalize(vec3(d/length(d)*(x-.35)*2.5,1.));float dif=max(dot(n,L),0.);float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),70.);
 if(ty>1.5){float rope=abs(fract(ang/TAU*28.+x*1.5)-.5);col=mix(vec3(.75,.62,.4),vec3(.3,.2,.1),smoothstep(.15,.3,rope))*(.3+dif);col=mix(col,vec3(.55,.3,.13)*(.3+dif),step(.55,x));}
 else{col=vec3(.62,.64,.66)*(.15+dif*.9)+vec3(1.)*sp*1.2;float stave=step(.5,fract(ang/TAU*(ty<.5?22.:16.)));if(x>.45)col=mix(vec3(.38,.2,.09),vec3(.55,.31,.14),stave)*(.3+dif*.8)*(.85+.3*fbm(vec2(ang*40.,x*3.)))+sp*.3;
  float lug=floor(ang/TAU*6.+.5);vec2 lp=vec2(cos(lug*TAU/6.),sin(lug*TAU/6.))*r*1.02;float ld=sdBox(rot(-lug*TAU/6.)*(d-lp),vec2(.045,.018)*r/.18);col=mix(col,vec3(.78,.8,.82)*(.3+dif)+sp,fill(ld));}
 col*=1.-.5*smoothstep(.8,1.,x);return vec4(col,cov);}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){
 vec3 col=weave(w);float leaf=smoothstep(.36,.7,fbm(w*1.6+vec2(uT*.025,uT*.017))+.08*sin(uT*.6+w.x*3.));vec3 sun=vec3(1.5,1.12,.7),shade=vec3(.22,.25,.32);col*=mix(shade,sun,leaf);
 col*=.55+.5*exp(-dot(w,w)*.04);
 for(int i=0;i<6;i++){if(float(i)>=uN)break;vec4 e=uE[i];float s=smoothstep(e.z*1.25,e.z*.85,length(l-e.xy-vec2(.05,-.065)*e.z*3.));col*=1.-.6*s;}
 col+=vec3(.9,.6,.3)*shocks(l,.7,16.)*.3;
 for(int i=0;i<6;i++){if(float(i)>=uN)break;vec4 e=uE[i];vec4 dr=hand(l,e.xy,e.z,e.w,uX[i].x,float(i),uX[i].w);float lt=mix(.55,1.1,smoothstep(.35,.65,fbm(e.xy*1.3+vec2(uT*.025,uT*.017))));col=mix(col,dr.rgb*lt,dr.a);}
 if(abs(cid.x)+abs(cid.y)>.5){float f=exp(-length(w)*.35);col+=vec3(1.,.5,.15)*f*.15;}
 col+=vec3(1.,.85,.5)*uQ.x*.05;col*=1.-.35*smoothstep(.6,1.6,length(p*vec2(1.,.55)));return col;}` });

/* ---- 3. Rhythm Geometry: an endless floor of obsidian hexagons inlaid with gold geometry. Every tile is a tuned tongue-drum
   note laid out so neighbours always agree (a harmonic table); a strike sends light along the gold seams to its neighbours,
   which answer in time, so one touch becomes a rhythmic pattern. Hold a tile and it becomes a beacon that keeps sending
   patterns every bar until you touch it again. Zoom out: the floor simply goes on, every tile playable. ---- */
(() => {
  const S3 = 1.7320508, TS = .118;   /* tile size: centre to corner */
  const ax = (x, y) => { const q = (S3 / 3 * x - y / 3) / TS, r = (2 / 3 * y) / TS; let X = q, Z = r, Y = -X - Z, rx = Math.round(X), ry = Math.round(Y), rz = Math.round(Z);
    const dx = Math.abs(rx - X), dy = Math.abs(ry - Y), dz = Math.abs(rz - Z); if (dx > dy && dx > dz) rx = -ry - rz; else if (dy > dz) ry = -rx - rz; else rz = -rx - ry; return [rx, rz]; };
  const cen = (q, r) => [TS * S3 * (q + r / 2), TS * 1.5 * r];
  const degOf = (q, r) => ((q * 2 + r * 3) % 12 + 12) % 12 - 3;
  const DIRS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];
  let A = [], P = [], B = [];   /* lit tiles, travelling pulses, beacons */
  function light(q, r, a) { const k = A.find(t => t.q === q && t.r === r); if (k) k.a = Math.max(k.a, a); else { A.push({ q, r, a }); if (A.length > 24) { A.sort((x, y) => y.a - x.a); A.length = 24; } } }
  const step = () => { const k = MUS.key(); return 60 / (k.bpm || 104) / 2; };   /* one eighth note */
  function burst(q, r, e0) { const p = (q + r) & 1, dirs = p ? [0, 2, 4] : [1, 3, 5]; dirs.forEach((d, i) => P.push({ q, r, d, e: e0, n: 0, wait: step() * (1 + (i === 2 ? 1 : 0)) })); }
  INST.add({ id: 'geom', n: 'Rhythm Geometry', fam: 'Percussion', hue: '#ffc85a', voice: 'tk_tongue', sounds: ['tk_tongue', 'marim', 'kal', 'bell'],
    groove: 'deephouse', scale: 'pent', oct: 0, mech: 'tiles', gain: .8, fade: 2.6, rep: { k: 'none' }, zx: 1.9,
    els: () => [],
    start: () => { A = []; P = []; B = []; },
    stop: () => { A = []; P = []; B = []; },
    down: (Pt, S) => { const [q, r] = ax(Pt.l.x, Pt.l.y); Pt.tile = [q, r]; const bi = B.findIndex(b => b.q === q && b.r === r);
      if (bi >= 0) { B.splice(bi, 1); Pt.rel = true; light(q, r, .6); return true; }
      INST.strike(INST.midi(degOf(q, r)), .85); light(q, r, 1); burst(q, r, .62); const c = cen(q, r); INST.shock(c[0], c[1], 1); return true; },
    move: (Pt) => { if (Pt.rel) return; const [q, r] = ax(Pt.l.x, Pt.l.y); if (Pt.tile && (q !== Pt.tile[0] || r !== Pt.tile[1])) { Pt.tile = [q, r]; INST.strike(INST.midi(degOf(q, r)), .6); light(q, r, 1); } },
    hold: (Pt) => { if (Pt.rel || store.get('inst_latch', 0)) return; const [q, r] = Pt.tile; if (!B.some(b => b.q === q && b.r === r)) B.push({ q, r, next: 0 }); },
    step: (S, dt) => { const now = AC ? AC.currentTime : 0, k = MUS.key(), bar = 60 / (k.bpm || 104) * 4;
      A.forEach(t => { t.a *= Math.exp(-dt * 2.4); }); A = A.filter(t => t.a > .02 || B.some(b => b.q === t.q && b.r === t.r)); B.forEach(b => light(b.q, b.r, .5 + .5 * Math.max(0, Math.sin(S.t * 6))));
      P.forEach(p => { p.wait -= dt; if (p.wait <= 0) { const D = DIRS[p.d]; p.q += D[0]; p.r += D[1]; p.n++; if (MUS.M.on) MUS.note(INST.voice(), INST.midi(degOf(p.q, p.r)), .55 * p.e); light(p.q, p.r, p.e); p.e *= .72; p.wait += step(); if (p.n % 2 === 0) p.d = (p.d + (p.n % 4 === 0 ? 1 : 5)) % 6; } });
      P = P.filter(p => p.e > .2 && p.n < 7);
      B.forEach(b => { b.t = (b.t || 0) + dt; if (b.t >= (b.next || 0)) { b.next = b.t + bar; if (MUS.M.on) MUS.note(INST.voice(), INST.midi(degOf(b.q, b.r)), .7); light(b.q, b.r, 1); burst(b.q, b.r, .55); } });
      S.els = A.map(t => ({ q: t.q, r: t.r, act: t.a, beacon: B.some(b => b.q === t.q && b.r === t.r) })); },
    pack: (e) => [e.q, e.r, e.act, e.beacon ? 1 : 0], packX: () => [0, 0, 0, 0],
    scene: `
vec2 axr(vec2 x){float S=${TS.toFixed(4)};float q=(.57735027*x.x-x.y/3.)/S,r=(2./3.*x.y)/S;vec3 c=vec3(q,-q-r,r),rc=floor(c+.5),d=abs(rc-c);if(d.x>d.y&&d.x>d.z)rc.x=-rc.y-rc.z;else if(d.y>d.z)rc.y=-rc.x-rc.z;else rc.z=-rc.x-rc.y;return rc.xz;}
vec2 cenr(vec2 a){float S=${TS.toFixed(4)};return vec2(S*1.7320508*(a.x+a.y*.5),S*1.5*a.y);}
float motif(vec2 q,float k){float r=length(q),a=atan(q.y,q.x);float m=mod(k,4.);float d;
 if(m<1.)d=abs(r-.045);else if(m<2.)d=abs(sdHex(rot(.5236)*q,.04));else if(m<3.)d=min(abs(r-.05),abs(fract(a/TAU*6.)-.5)*r*.8+step(.05,r)*9.);else{float s=abs(cos(a*3.))*.05+.012;d=abs(r-s);}return d;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){float S=${TS.toFixed(4)};vec2 a=axr(w);vec2 c=cenr(a);vec2 q=w-c;
 float dh=sdHex(q.yx,S*.866-.006);float inn=fill(dh);float bev=smoothstep(-.03,0.,dh);
 float ac=0.,bc=0.;for(int i=0;i<24;i++){if(float(i)>=uN)break;vec4 e=uE[i];if(abs(e.x-a.x)+abs(e.y-a.y)<.5){ac=max(ac,e.z);bc=max(bc,e.w);}}
 float k=mod(a.x*2.+a.y*3.+48.,12.);vec3 L=normalize(vec3(-.4+uTilt.x*.3,.55,.8));
 vec3 n=normalize(vec3(-normalize(q+1e-5)*bev*.9*smoothstep(-.03,0.,dh),1.));float dif=max(dot(n,L),0.);float sp=pow(max(dot(reflect(-L,n),vec3(0.,0.,1.)),0.),48.);
 vec3 stone=mix(vec3(.0015,.0015,.0025),vec3(.008,.007,.011),fbm(w*9.+a*3.))*(1.+.5*noise(w*120.));vec3 col=stone*(.4+1.2*dif)+vec3(.55,.6,.8)*sp*.35;
 col+=vec3(.006,.004,.009)*smoothstep(.45,.7,fbm(w*3.+a));
 float md=motif(q,k);float gold=line(md,.0028+PX*.6)*(.35+.65*smoothstep(1.7,.6,uZoom*.9+.2));col=mix(col,vec3(.55,.36,.12)*(.35+dif*.9),gold*.9);
 float seam=1.-inn;float near=0.;for(int i=0;i<24;i++){if(float(i)>=uN)break;vec4 e=uE[i];float dd=length(w-cenr(e.xy));near+=e.z*exp(-dd*dd*90.);}
 vec3 glowC=mix(vec3(1.,.6,.2),vec3(.3,.9,1.),.5+.5*sin(k*1.7));col=mix(col,vec3(.004,.003,.002)+vec3(1.,.6,.22)*near*.9,seam);
 col+=glowC*ac*(.55*(1.-smoothstep(0.,S,length(q)))+1.2*gold)+glowC*ac*ac*inn*.35;col+=vec3(1.,.8,.4)*bc*line(length(q)-S*.62,.004)*.8;
 col+=vec3(1.,.75,.4)*shocks(w,.6,24.)*.25*seam;
 col*=.7+.4*exp(-dot(w,w)*.12);col*=1.-.3*smoothstep(.7,1.6,length(p*vec2(1.,.55)));return col;}` });
})();
