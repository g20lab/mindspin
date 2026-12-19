/* ======================= Instruments · Woodwinds: Airflow, Velvet Sax, Whisper ======================= */

/* ---- 10. Airflow: ribbons of silk air flowing across a dawn sky, seven of them, one note each. Rest a finger on a ribbon
   and the flute sings for as long as you stay; move the finger and the breath swells, slide to another ribbon and the
   note moves smoothly to it; tilt the phone for vibrato. Played ribbons brighten, thicken and run faster. Zoom out: the
   sky fills with more ribbons, every one playable. ---- */
(() => {
  const N = 7, GAP = .26, Y0 = -.82, DY = N * GAP;
  const yc = (S, i, x) => Y0 + i * GAP + .045 * Math.sin(x * 3.6 + S.t * .7 + i * 1.3);
  INST.add({ id: 'airflow', n: 'Airflow', fam: 'Woodwinds', hue: '#9fe3ff', voice: 'flute', sounds: ['flute', 'oboe', 'clarinet', 'choir'],
    groove: 'bossa', scale: 'pent', oct: 1, mech: 'breath', gain: .75, attack: .09, release: .5, glide: .06, motion: 'tilt', fade: 1.6,
    rep: { k: 'rect', D: [1000, DY] }, zx: 1.9,
    els: () => [...Array(N)].map((_, i) => ({ i, deg: i, y: Y0 + i * GAP })),
    hit: (l, S) => { let b = -1, bd = .17; S.els.forEach((e, i) => { const d = Math.abs(l.y - yc(S, i, l.x)); if (d < bd) { bd = d; b = i; } }); return b; },
    step: (S, dt) => { S.P[0] += dt * (.25 + (S.mo && S.mo.on() ? S.mo.x * .3 : 0)); },
    pack: e => [e.y, e.act, 0, 0],
    scene: `
vec3 sky(vec2 w,vec2 p){vec3 c=mix(vec3(.09,.03,.025),vec3(.015,.012,.04),smoothstep(-1.2,1.,p.y));c=mix(c,vec3(.002,.003,.012),smoothstep(.4,1.3,p.y));
 c+=vec3(.6,.25,.08)*exp(-pow(p.y+1.1,2.)*2.5)*.3;float cl=fbm(w*vec2(.6,2.)+vec2(uP.x*.3,0.));c+=vec3(.04,.02,.03)*smoothstep(.5,.85,cl);return c;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=sky(w,p);
 for(int i=0;i<${N};i++){float fi=float(i);float a=uE[i].y;float yc=(${Y0.toFixed(2)})+fi*${GAP.toFixed(2)}+.045*sin(l.x*3.6+uT*.7+fi*1.3);float th=.035+.012*sin(l.x*2.3+fi)+a*.03;
  float d=(l.y-yc)/th;float body=exp(-d*d*1.6);float flow=fbm(vec2(l.x*3.-uP.x*(1.+a*2.)*3.-uT*(.4+a),l.y*14.+fi*7.));
  float silk=.55+.45*sin(l.x*7.-uT*.9*(1.+a)+d*1.4+flow*3.);vec3 hue=pal(fi/7.+.05,vec3(.65,.6,.62),vec3(.3,.25,.3),vec3(1.),vec3(.0,.12,.3));
  float edge=exp(-pow(abs(d)-1.,2.)*8.)*.3;col=mix(col,col*.5+hue*(.1+.42*pow(silk,2.))*(.5+a*1.8),body*(.5+.3*flow))+hue*edge*(.08+a*.7);
  float motes=pow(noise(vec2(l.x*55.-uT*3.*(1.+a)-uP.x*8.,l.y*55.+fi*13.)),26.)*body;col+=vec3(1.,.95,.9)*motes*(1.2+a*3.);}
 col+=vec3(1.,.9,.85)*touchGlow(l,.09)*.08;col*=1.-.25*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col;}` });
})();

/* ---- 11. Velvet Sax: a sinuous ribbon of plum velvet curling up through a smoky jazz club, eight brass key cups with
   pearl tops along it. Hold a key and the saxophone sings; move for more breath; slide your finger off to the side and
   the note bends down like a blues player's; slide along the ribbon for legato runs. Smoke curls up from every key you
   play. Zoom out: more ribbons through the haze. ---- */
(() => {
  const N = 8, path = t => [.27 * Math.sin(t * Math.PI * 1.5 + .4), -.84 + t * 1.72];
  const keys = () => [...Array(N)].map((_, i) => { const t = (i + .5) / N, [x, y] = path(t); return { x, y, r: .062, deg: i, t }; });
  INST.add({ id: 'sax', n: 'Velvet Sax', fam: 'Woodwinds', hue: '#d9756a', voice: 'sax', sounds: ['sax', 'clarinet', 'bassoon', 'trombone'],
    groove: 'swing', scale: 'pent', oct: 0, mech: 'breath', gain: .75, attack: .05, release: .35, glide: .05, slack: .04, fade: 1.8,
    rep: { k: 'rect', D: [1.25, 2.3] }, zx: 2,
    els: keys,
    bendOf: (P, S) => { const e = S.els[P.el]; if (!e) return 0; const off = Math.abs(P.l.x - e.x); return -Math.min(1, Math.max(0, (off - .05) / .1)); },
    pack: e => [e.x, e.y, e.r, e.act],
    scene: `
vec2 sp(float t){return vec2(.27*sin(t*PI*1.5+.4),-.84+t*1.72);}
vec3 club(vec2 w,vec2 p){vec3 c=vec3(.01,.004,.006)+vec3(.03,.01,.012)*fbm(w*1.2);
 for(int k=0;k<9;k++){float fk=float(k);vec2 bp=vec2(h11(fk)*2.4-1.2,h11(fk+5.)*2.6-1.3);float r=.06+.08*h11(fk+9.);float d=length(w*.6-bp);c+=mix(vec3(1.,.55,.2),vec3(.9,.25,.3),h11(fk+2.))*smoothstep(r,r*.7,d)*.06*(1.+.3*sin(uT*.5+fk));}
 float smoke=fbm(vec2(w.x*1.4+sin(w.y*.8+uT*.1)*.3,w.y*.9-uT*.06));c+=vec3(.07,.05,.06)*smoothstep(.4,.8,smoke);return c;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=club(w,p);
 float best=9.,bt=0.;for(int i=0;i<=40;i++){float t=float(i)/40.;float d=length(l-sp(t));if(d<best){best=d;bt=t;}}
 for(int i=0;i<4;i++){float t=clamp(bt+(float(i)-1.5)*.006,0.,1.);float d=length(l-sp(t));if(d<best){best=d;bt=t;}}
 vec2 tg=normalize(sp(bt+.01)-sp(bt-.01));float wv=.085+.01*sin(bt*30.);float vd=best/wv;
 if(vd<1.2){float u=clamp(vd,0.,1.);vec3 n=normalize(vec3(-normalize(l-sp(bt))*u*.9,sqrt(1.-u*u*.8)));vec3 Ld=normalize(vec3(-.4,.6,.7));
  float an=pow(1.-abs(dot(normalize(vec3(tg,0.)),Ld)),3.);float pile=.8+.2*noise(l*400.);vec3 vel=mix(vec3(.12,.02,.05),vec3(.4,.08,.18),an)*pile;
  vel*=.35+.85*max(dot(n,Ld),0.);vel+=vec3(.7,.3,.4)*pow(1.-n.z,2.)*.25;col=mix(col,vel,fill(vd-1.));}
 for(int i=0;i<8;i++){vec4 e=uE[i];vec2 d=l-e.xy;float q=length(d)/e.z;float a=e.w;
  float sm=fbm(vec2(d.x*8.+sin(d.y*6.-uT)*1.2,d.y*4.-uT*1.2))*smoothstep(-.02,.4,d.y)*exp(-abs(d.x)*9.)*a;col+=vec3(.45,.38,.4)*sm*.6;
  if(q<1.15){vec3 n=normalize(vec3(d/e.z*1.1,sqrt(max(.05,1.-min(q,1.)*min(q,1.)))));vec3 Ld=normalize(vec3(-.4,.6,.7));float dif=max(dot(n,Ld),0.),spc=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),50.);
   vec3 cup=vec3(.75,.52,.2)*(.12+dif)+spc;float pr=smoothstep(.62,.58,q);vec3 pearl=pal(q*2.+dot(n.xy,vec2(.6,.4)),vec3(.82,.8,.8),vec3(.15),vec3(1.),vec3(0.,.33,.67))*(.25+.8*dif)+spc*.7;
   vec3 k=mix(cup,pearl,pr);k+=vec3(1.,.6,.3)*a*(.6+.6*pr);col=mix(col,k,fill(length(d)-e.z));col*=1.-.4*fill(length(d+vec2(-.008,.012))-e.z*1.05)*(1.-fill(length(d)-e.z));}}
 col+=vec3(1.,.6,.35)*touchGlow(l,.08)*.06;col*=1.-.35*smoothstep(.6,1.5,length(p*vec2(1.,.55)));return col*1.1;}` });
})();

/* ---- 12. Whisper: seven translucent seed pods on curving stems in a misty, mossy hollow, breathing slowly. Hold one and it
   fills with breath and glows from inside while the clarinet sings; let go and it sighs out a cloud of glowing spores.
   Slide between pods for legato phrases. Zoom out: a whole hollow of breathing plants. ---- */
INST.add({ id: 'whisper', n: 'Whisper', fam: 'Woodwinds', hue: '#8fe0b0', voice: 'clarinet', sounds: ['clarinet', 'flute', 'oboe', 'bassoon'],
  groove: 'waltz', scale: 'pent', oct: 0, mech: 'breath', gain: .75, attack: .12, release: .55, glide: .07, slack: .03, fade: 1.4,
  rep: { k: 'field', D: 2.35, j: .4, k0: .55, k1: .8 }, zx: 2,
  els: () => [[-.24, -.62, .115], [.2, -.44, .12], [-.13, -.17, .125], [.24, .05, .115], [-.21, .3, .11], [.14, .52, .105], [-.05, .78, .1]].map(([x, y, r], i) => ({ x, y, r, deg: i, sx: [.0, .05, -.06, .08, -.08, .04, 0][i] })),
  onBreath: (P, S, ph) => { if (ph === 'up' && P.el >= 0) { const e = S.els[P.el]; INST.shock(e.x, e.y, .9); } },
  pack: e => [e.x, e.y, e.r * (1 + .22 * e.act), e.act], packX: e => [e.sx, 0, 0, 0],
  scene: `
vec3 floorC(vec2 w,vec2 p){vec3 c=mix(vec3(.004,.01,.007),vec3(.012,.03,.018),fbm(w*3.))*(.7+.6*noise(w*60.));c+=vec3(.02,.05,.03)*smoothstep(.55,.8,fbm(w*7.));
 float mist=fbm(w*.9+vec2(uT*.02,0.));c+=vec3(.05,.08,.08)*smoothstep(.35,.9,mist)*.6;
 float ff=0.;for(int k=0;k<10;k++){float fk=float(k);vec2 fp=vec2(sin(uT*.13*(1.+h11(fk))+fk*3.)*1.2,cos(uT*.11*(1.+h11(fk+2.))+fk*2.)*1.6);ff+=exp(-length(w-fp)*70.)*(.5+.5*sin(uT*2.+fk*7.));}
 return c+vec3(.7,1.,.5)*ff*.6;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=floorC(w,p);vec2 root=vec2(0.,-1.15);
 for(int i=0;i<7;i++){vec4 e=uE[i];vec2 m=mix(root,e.xy,.5)+vec2(uX[i].x,0.);float d1=sdSeg(l,root,m),d2=sdSeg(l,m,e.xy-vec2(0.,e.z*.8));float d=min(d1,d2);
  col=mix(col,vec3(.03,.07,.035)*(.6+.8*noise(l*80.)),fill(d-.006));col+=vec3(.2,.6,.4)*exp(-d*d*8000.)*e.w*.4;}
 col+=vec3(.5,1.,.8)*shocks(l,.35,14.)*.25;
 for(int i=0;i<7;i++){vec4 e=uE[i];float br=1.+.04*sin(uT*1.1+float(i)*1.7);vec2 d=(l-e.xy)/vec2(e.z*.78*br,e.z*br);float q=length(d);if(q>1.3)continue;
  float a=e.w;vec3 n=normalize(vec3(d*.9,sqrt(max(.05,1.-min(q,1.)*min(q,1.)))));vec3 Ld=normalize(vec3(-.4,.6,.7));float dif=max(dot(n,Ld),0.);float fr=pow(1.-n.z,2.);
  float ang=atan(d.y,d.x);float vein=line(sin(ang*7.+q*3.+fbm(d*3.)*2.),.12)*smoothstep(1.,.3,q);vec3 skin=mix(vec3(.05,.12,.07),vec3(.2,.32,.2),dif);
  vec3 inner=mix(vec3(.2,1.,.75),vec3(.9,1.,.6),q)*a*(1.-q*.6)*1.3;vec3 pc=skin*.6+vec3(.5,.8,.6)*fr*.3+inner+vec3(.4,.9,.6)*vein*(.08+a*.5);
  pc+=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),40.)*.4;col=mix(col,pc,fill((q-1.)*e.z*.78));col+=vec3(.3,1.,.7)*a*exp(-max(q-1.,0.)*6.)*.15*step(1.,q);}
 col*=1.-.35*smoothstep(.6,1.5,length(p*vec2(1.,.55)));return col*1.15;}` });
