/* ======================= Instruments · Brass: Solar Brass, Brass Wave, Horizon Horns ======================= */

/* ---- 13. Solar Brass: seven polished trumpet bells around a burning sun, god-rays streaming out between them. Hold a bell
   and the trumpet rings out and keeps growing brighter and louder the longer you hold (a French horn swells an octave
   beneath it); sweep out across the bells for a fanfare. Zoom out: a solar system of sunbursts. ---- */
(() => {
  const N = 7, R0 = .36;
  INST.add({ id: 'solar', n: 'Solar Brass', fam: 'Brass', hue: '#ffc44d', voice: 'trumpet', sounds: ['trumpet', 'brass', 'trombone', 'sax'],
    groove: 'motown', scale: 'pent', oct: 1, mech: 'breath', gain: .62, attack: .06, release: .4, glide: .05, cres: 1.4, cut: 3200, layer: { v: 'brass', off: -12, g: .28 }, fade: 1.5,
    rep: { k: 'rose', R: 2.5, n: 6, s: .5 }, zx: 2.1, slack: .03,
    els: () => [...Array(N)].map((_, i) => { const a = Math.PI / 2 + i * Math.PI * 2 / N; return { x: Math.cos(a) * R0, y: Math.sin(a) * R0 * 1.55, r: .13, deg: i }; }),
    pack: e => [e.x, e.y, e.r, e.act],
    scene: `
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){float r=length(l),a=atan(l.y,l.x);float tot=0.;for(int i=0;i<7;i++)tot+=uE[i].w;
 vec3 col=mix(vec3(.05,.008,.004),vec3(.006,.002,.004),smoothstep(.2,1.6,r));
 float rays=pow(.5+.5*sin(a*14.+uT*.15+fbm(vec2(a*3.,r*2.-uT*.2))*2.),6.)*exp(-r*1.6);col+=vec3(1.,.55,.18)*rays*(.12+tot*.08);
 float cor=fbm(vec2(a*4.,r*6.-uT*.4));col+=vec3(1.,.45,.12)*exp(-pow(max(r-.12,0.)*7.,1.))*(.35+.4*cor)*(1.+tot*.25);
 float sun=smoothstep(.13,.12,r);vec3 sc=mix(vec3(1.,.95,.75),vec3(1.,.6,.2),smoothstep(0.,.13,r))*(1.2+.3*fbm(l*40.+uT*.3));col=mix(col,sc*1.6,sun);
 for(int i=0;i<7;i++){vec4 e=uE[i];vec2 d=l-e.xy;float q=length(d)/e.z;float ea=e.w;
  col+=vec3(1.,.7,.3)*ea*exp(-pow(abs(dot(normalize(d+1e-4),normalize(e.xy)))-1.,2.)*0.)*exp(-length(d)*6.)*.4;
  if(q<1.05){float prof=q;vec3 Ld=normalize(vec3(-.3,.7,.65));float bellSlope=pow(q,3.)*2.2;vec3 n=normalize(vec3(normalize(d+1e-5)*bellSlope,1.));
   vec3 rr=reflect(vec3(0.,0.,-1.),n);vec3 env=mix(vec3(.08,.02,.01),vec3(1.,.6,.25),smoothstep(-.2,.8,dot(rr.xy,-normalize(e.xy))*.5+.5))*(.6+.6*fbm(rr.xy*3.+uT*.05));
   vec3 gold=vec3(1.,.72,.32)*env*1.4+pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),60.)*1.2;
   float throat=smoothstep(.34,.2,q);gold=mix(gold,vec3(.02,.008,.002)+vec3(1.,.6,.25)*ea*1.2*(1.-q*2.),throat);
   float rim=line(q-.96,.03);gold+=vec3(1.,.9,.65)*rim*.8;gold+=vec3(1.,.65,.3)*ea*.35*(1.-throat);col=mix(col,gold,fill((q-1.)*e.z));}
  float fl=exp(-abs(d.y)*90.)*exp(-abs(d.x)*3.)*ea;col+=vec3(1.,.75,.45)*fl*.5;}
 col+=vec3(1.,.7,.3)*touchGlow(l,.1)*.05;col*=1.-.3*smoothstep(.7,1.6,length(p*vec2(1.,.55)));return col;}` });
})();

/* ---- 14. Brass Wave: three gold trombone slides standing in a sea of molten metal. Touch a slide and the trombone sounds;
   draw your finger up and down it and the pitch slides with you, settling onto the notes of the scale; three fingers on
   three slides make chords. The metal waves rise and glow with what you play. Zoom out: more slides across the sea. ---- */
(() => {
  const XS = [-.28, 0, .28], Y0 = -.85, Y1 = .85;
  INST.add({ id: 'brasswave', n: 'Brass Wave', fam: 'Brass', hue: '#e8a24a', voice: 'trombone', sounds: ['trombone', 'tuba', 'brass', 'cello'],
    groove: 'newjack', scale: 'pent', oct: -1, mech: 'slide', gain: .7, slack: .03, fade: 1.6, rep: { k: 'rect', D: [1.05, 2.3] }, zx: 2,
    els: () => XS.map((x, i) => ({ seg: [x, Y0, x, Y1], w: .06, x, y: 0, y0: Y0, y1: Y1, deg: i * 2, steps: 7, pos: 0 })),
    pack: e => [e.x, e.pos || 0, 0, e.act],
    scene: `
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){float tot=0.;for(int i=0;i<3;i++)tot+=uE[i].w;vec3 Ld=normalize(vec3(-.3,.7,.65));
 float h=0.;vec2 gr=vec2(0.);for(int k=0;k<4;k++){float fk=float(k);float f=2.+fk*1.7;float ph=uT*(.5+fk*.3);float amp=(.06/(1.+fk))*(1.+tot*.8);h+=sin(w.y*f+sin(w.x*1.3+fk)*1.5+ph)*amp;gr.y+=cos(w.y*f+sin(w.x*1.3+fk)*1.5+ph)*amp*f;}
 h+=fbm(w*2.+vec2(0.,uT*.1))*.03;gr+=vec2(fbm(w*3.+uT*.05)-.5,fbm(w*3.+3.-uT*.04)-.5)*.12;vec3 n=normalize(vec3(-gr*.55,1.));vec3 rr=reflect(vec3(0.,0.,-1.),n);
 vec3 env=mix(vec3(.04,.012,.004),vec3(.9,.5,.2),smoothstep(-.6,.9,rr.y))+vec3(1.,.85,.6)*pow(max(dot(rr,normalize(vec3(-.3,.8,.5))),0.),30.)*1.2;
 vec3 col=vec3(.5,.26,.09)*env*.8;col*=.4+.6*smoothstep(-.3,.3,h);col+=vec3(1.,.8,.5)*pow(max(dot(rr,normalize(vec3(.4,.5,.75))),0.),80.)*.8;
 for(int i=0;i<3;i++){vec4 e=uE[i];float a=e.w;float d=abs(l.x-e.x);float tub=.026;
  col*=1.-.45*exp(-pow((l.x-e.x+.02)/.045,2.))*step(abs(l.y),.88);
  if(d<tub&&abs(l.y)<.9){float u=(l.x-e.x)/tub;vec3 tn=normalize(vec3(u,0.,sqrt(max(.05,1.-u*u))));vec3 tr=reflect(vec3(0.,0.,-1.),tn);
   vec3 gold=vec3(1.,.72,.3)*(mix(vec3(.1,.04,.01),vec3(1.,.7,.35),smoothstep(-.6,.8,tr.x*.5+tr.y))*1.3)+pow(max(dot(reflect(-Ld,tn),vec3(0.,0.,1.)),0.),50.)*1.3;
   float sl=smoothstep(.12,.09,abs(l.y-e.y))*step(.01,a+.0);float sleeve=smoothstep(.1,.08,abs(l.y-e.y));gold=mix(gold,gold*1.25+vec3(1.,.6,.25)*a*.8,sleeve*step(.001,a));col=mix(col,gold,fill(d-tub));}
  float bell=length((l-vec2(e.x,.92))*vec2(1.,2.2))/.09;if(bell<1.){col=mix(col,vec3(.9,.6,.25)*(.4+.6*(1.-bell))+vec3(1.,.6,.3)*a*.6,fill((bell-1.)*.05));}
  col+=vec3(1.,.55,.2)*a*exp(-pow((l.y-e.y)*6.,2.))*exp(-d*12.)*.6;}
 col*=1.-.3*smoothstep(.7,1.6,length(p*vec2(1.,.55)));return col;}` });
})();

/* ---- 15. Horizon Horns: dawn over range after range of mountains. Each of the six peaks in front is a note: hold one and
   French horns rise from it, with a tuba deep underneath, swelling the longer you hold; light climbs from the peak and
   echoes roll out over the valleys. Tilt the phone to look across the ranges. Zoom out: the horizon opens wider, more
   peaks, every one playable. ---- */
(() => {
  INST.add({ id: 'horizon', n: 'Horizon Horns', fam: 'Brass', hue: '#ffad7a', voice: 'brass', sounds: ['brass', 'tuba', 'trombone', 'strings'],
    groove: 'ambient', scale: 'pent', oct: 0, mech: 'breath', gain: .7, attack: .25, release: 1, glide: .08, cres: 2, layer: { v: 'tuba', off: -12, g: .32 }, motion: 'tilt', fade: 1.2,
    rep: { k: 'rect', D: [1.0, 80] }, zx: 1.9,
    els: () => [...Array(6)].map((_, i) => ({ x: -.5 + (i + .5) / 6, y: -.1, r: .09, deg: i })),
    hit: (l) => Math.max(0, Math.min(5, Math.floor((l.x + .5) * 6))),
    onBreath: (P, S, ph) => { if (ph === 'down' && P.el >= 0) INST.shock(S.els[P.el].x, -.12, 1); },
    step: (S, dt) => { S.P[0] += ((S.mo && S.mo.on() ? S.mo.x : 0) - S.P[0]) * (1 - Math.exp(-dt * 2)); },
    pack: e => [e.x, e.y, e.r, e.act],
    scene: `
float ridge(float x,float k,float seed){return fbm(vec2(x*k+seed,seed))*.7+.3*abs(sin(x*k*.5+seed));}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){float pan=uP.x*.25;vec3 col;
 float y=p.y;col=mix(vec3(.55,.2,.07),vec3(.06,.02,.05),smoothstep(-.2,.6,y));col=mix(col,vec3(.003,.004,.014),smoothstep(.5,1.2,y));
 vec2 sp=vec2(p.x-.15-pan*.05,y+.12);col+=vec3(1.,.7,.35)*exp(-length(sp*vec2(.8,1.6))*3.)*.7;col+=vec3(1.,.9,.7)*smoothstep(.06,.05,length(sp));
 float tot=0.;for(int i=0;i<6;i++)tot+=uE[i].w;
 for(int k=4;k>=0;k--){float fk=float(k);float par=(5.-fk)*.06;float x=w.x/uZf+pan*par+fk*1.7;float base=-.05-fk*.12+(.1*fk*0.);
  float hgt=base+ridge(x,2.2+fk*.8,fk*3.1)*(.35-fk*.03);if(k==0){float lx=l.x+.5;float cel=floor(lx);hgt=-.24+.025*fbm(vec2(l.x*9.,1.));for(int j=-1;j<=6;j++){float c=(float(j)+.5)/6.;float ph=.09+.045*h11(float(j)+cel*7.+3.);float dx=(fract(lx)-c);dx-=floor(dx+.5);hgt=max(hgt,-.23+ph*exp(-dx*dx/.018)*(1.+.25*fbm(vec2(dx*30.,float(j))))+.01*noise(vec2(l.x*40.,3.)));}}
  float m=smoothstep(PX*2.,-PX*2.,y-hgt);float fog=fk/5.;vec3 rc=mix(vec3(.006,.004,.01),vec3(.16,.07,.08),fog*.85)+vec3(.9,.4,.2)*exp(-(hgt-y)*8.)*.05*(1.-fog);
  if(k==0){rc=vec3(.004,.003,.005)+vec3(.05,.025,.018)*fbm(vec2(l.x*20.,y*20.))*.5;float a=0.;float lx2=fract(l.x+.5)-.5;for(int j=0;j<6;j++){float dx=lx2-uE[j].x;dx-=floor(dx+.5);a+=uE[j].w*exp(-dx*dx*110.);}
   rc+=vec3(1.,.55,.25)*a*exp(-(hgt-y)*11.)*.55;}
  col=mix(col,rc,m);col+=vec3(.6,.35,.3)*exp(-pow((y-hgt+.03)*9.,2.))*.06*(5.-fk)/5.;}
 for(int i=0;i<6;i++){vec4 e=uE[i];float a=e.w;float bx=e.x;float beam=exp(-pow((l.x-bx)*(40.-20.*clamp(l.y+.2,0.,1.)),2.))*smoothstep(-.16,-.05,l.y)*exp(-max(l.y+.1,0.)*2.2)*a;col+=vec3(1.,.72,.42)*beam*.35+vec3(1.,.6,.3)*a*exp(-length((l-vec2(bx,-.14))*vec2(1.,1.6))*14.)*.5;}
 col+=vec3(1.,.75,.5)*shocks(vec2(l.x,(l.y+.12)*1.8-.12),.8,12.)*.25*smoothstep(-.3,.2,y);
 float mist=fbm(vec2(w.x*1.5+uT*.02,y*6.));col+=vec3(.6,.4,.4)*smoothstep(.45,.75,mist)*exp(-pow((y+.2)*4.,2.))*.15;
 col*=1.-.2*smoothstep(.7,1.6,length(p*vec2(1.,.55)));return col*(.9+tot*.03);}` });
})();
