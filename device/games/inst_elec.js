/* ======================= Instruments · Electronic: Magnetic Synth, Nebula Ambient, Pulse Bass ======================= */

/* ---- 16. Magnetic Synth: a steel plate dusted with iron filings. Every finger is a magnet (they alternate north and
   south), the filings swing into the real field lines between them and glowing particles run along them. Across the
   plate is the note (it glides between notes as you move), up and down is the brightness of a warm analogue synth; more
   fingers, more notes. Zoom out with two fingers: more of the plate and its field. ---- */
INST.add({ id: 'magnetic', n: 'Magnetic Synth', fam: 'Electronic', hue: '#7ad7ff', voice: 'xs_mag', sounds: ['xs_mag', 'xs_pad', 'rhodes', 'organ'],
  groove: 'deephouse', scale: 'pent', oct: 0, mech: 'field', gain: .6, attack: .02, release: .5, glide: .07, q: 3, cols: 8, rep: { k: 'none' }, zx: 1.7, vib: .08,
  els: () => [],
  step: (S, dt) => { S.P[0] = Math.cos(S.t * .21) * .28; S.P[1] = Math.sin(S.t * .17) * .55; S.P[2] = -S.P[0]; S.P[3] = -S.P[1]; },
  scene: `
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 Ld=normalize(vec3(-.3,.6,.7));
 float psi=0.;vec2 B=vec2(0.);float glow=0.;
 for(int i=0;i<5;i++){vec4 t=uTc[i];if(t.z>0.){float q=mod(float(i),2.)<.5?1.:-1.;vec2 d=l-t.xy;psi+=q*atan(d.y,d.x);B+=q*d/(dot(d,d)+.002);glow+=exp(-length(d)*30.);}}
 vec2 a1=uP.xy,a2=uP.zw;{vec2 d=l-a1;psi+=atan(d.y,d.x)*.8;B+=d/(dot(d,d)+.004)*.8;}{vec2 d=l-a2;psi-=atan(d.y,d.x)*.8;B-=d/(dot(d,d)+.004)*.8;}
 float bm=length(B);float lines=psi/TAU*24.;float fil=pow(.5+.5*cos(fract(lines)*TAU),3.);float grain=step(.55,noise(l*vec2(420.,410.)+psi*3.));
 vec3 steel=vec3(.006,.0065,.008)*(1.+.25*sin(l.x*600.+fbm(l*8.)*4.))+vec3(.012,.013,.015)*fbm(w*2.);
 vec3 col=steel*(1.+.4*max(dot(vec3(0.,0.,1.),Ld),0.));
 float dens=smoothstep(.5,6.,bm);col=mix(col,vec3(.02,.02,.022)+vec3(.16,.17,.19)*fil,grain*fil*(.25+.75*dens)*.9);
 float run=pow(.5+.5*cos((fract(lines)-.5)*TAU),40.)*pow(.5+.5*sin(psi*4.-uT*3.),12.);col+=vec3(.3,.8,1.)*run*dens*.8;
 for(int i=0;i<5;i++){vec4 t=uTc[i];if(t.z>0.){float q=mod(float(i),2.)<.5?1.:-1.;vec2 d=l-t.xy;float r=length(d);vec3 pc=q>0.?vec3(.3,.7,1.):vec3(1.,.35,.3);col+=pc*(exp(-r*22.)*.9+smoothstep(.04,.035,r)*.6+exp(-pow((r-.06-.02*sin(uT*6.))*60.,2.))*.4);}}
 col+=vec3(.35,.6,.9)*exp(-length(l-a1)*30.)*.35+vec3(.9,.4,.35)*exp(-length(l-a2)*30.)*.35;
 col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col*(1.+uAu*.5);}` });

/* ---- 17. Nebula Ambient: deep space in three drifting layers of glowing gas, dust lanes and stars. A touch seeds a
   cloud that blooms and slowly fades; hold and a warm pad sings, across the sky for the note, up for a higher octave,
   down for a lower one; several fingers make chords. Tilt the phone and the layers drift apart in depth. Zoom out:
   whole galaxies appear in the distance. ---- */
INST.add({ id: 'nebula', n: 'Nebula Ambient', fam: 'Electronic', hue: '#c08cff', voice: 'xs_pad', sounds: ['xs_pad', 'choir', 'strings', 'organ'],
  groove: 'ambient', scale: 'pent', oct: 0, mech: 'field', gain: .55, attack: .8, release: 2.6, glide: .12, cols: 8, rep: { k: 'none' }, zx: 2.2, motion: 'tilt', vib: .15,
  octOfY: y => y > .35 ? 1 : y < -.35 ? -1 : 0,
  els: () => [],
  down: (P, S) => { const r = INST.C.field.down(P); INST.shock(P.l.x, P.l.y, 1); return r; },
  up: (P, S) => { INST.C.field.up(P); INST.shock(P.l.x, P.l.y, .6); },
  move: (P, S) => INST.C.field.move(P),
  scene: `
float lay(vec2 q,float s){return fbm(q*s+vec2(uT*.006*s,0.));}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec2 t=uTilt*.12;
 vec3 col=vec3(.002,.002,.006);
 vec2 q1=w*.55+t*.3,q2=w*.9+t*.7+3.,q3=w*1.5+t*1.2+7.;
 float n1=lay(q1,1.),n2=lay(q2,1.),n3=lay(q3,1.);float warp=fbm(q2*1.3+n1*2.);
 vec3 c1=mix(vec3(.25,.04,.25),vec3(.05,.2,.35),warp)*smoothstep(.35,.85,n1)*.6;
 vec3 c2=mix(vec3(.6,.15,.35),vec3(.15,.45,.6),n3)*smoothstep(.45,.9,n2+warp*.3)*.45;
 float dust=smoothstep(.48,.78,fbm(rot(.7)*q3*1.7+warp*1.5+n1));col+=c1+c2;col*=1.-.55*dust;
 col+=vec3(.9,.6,.4)*pow(smoothstep(.55,.95,n3*warp*1.6),3.)*.35;
 float bloom=shocks(l,.12,3.)*.6+touchGlow(l,.22)*.5;vec3 bc=mix(vec3(1.,.5,.8),vec3(.5,.8,1.),fbm(l*3.+uT*.05));col+=bc*bloom*(.5+.7*fbm(l*6.-uT*.1))*.7;
 for(int k=0;k<2;k++){float s=k==0?90.:170.;vec2 g=(w+t*float(k+1)*.4)*s;vec2 c=floor(g);float h=h21(c+float(k)*17.);vec2 o=h22(c)*.7+.15;float d=length(fract(g)-o);
  float st=step(.965-float(k)*.02,h)*exp(-d*d*(k==0?120.:300.))*(.6+.4*sin(uT*(1.+h*4.)+h*40.));col+=mix(vec3(.7,.8,1.),vec3(1.,.85,.7),h)*st*1.6;
  if(k==0&&h>.995){vec2 dd=fract(g)-o;col+=vec3(.8,.85,1.)*(exp(-abs(dd.x)*60.)*exp(-abs(dd.y)*4.)+exp(-abs(dd.y)*60.)*exp(-abs(dd.x)*4.))*.25;}}
 if(uZoom>.3){vec2 gc=floor(w/2.2+.5)*2.2;vec2 gd=w-gc-(h22(gc)-.5)*1.2;float gr=length(gd);float ga=atan(gd.y,gd.x);float arm=pow(.5+.5*sin(ga*2.-log(gr+.01)*6.+uT*.05),4.);
  col+=mix(vec3(1.,.85,.7),vec3(.6,.7,1.),gr*8.)*(exp(-gr*40.)+arm*exp(-gr*14.)*.4)*.5*smoothstep(.3,1.,uZoom)*step(.4,h21(gc));}
 col*=1.-.25*smoothstep(.7,1.6,length(p*vec2(1.,.55)));return col*1.2;}` });

/* ---- 18. Pulse Bass: a wall of subwoofers behind a black honeycomb grille. Strike a speaker and its cone pumps, a deep
   bass note thumps (a sub with a plucked double bass inside it) and a ring of light pulses out across the grille; hold a
   speaker and it keeps pumping in rhythm with the beat until you touch it again. Zoom out: a whole stack of speaker
   cabinets, every cone playable. ---- */
INST.add({ id: 'pulse', n: 'Pulse Bass', fam: 'Electronic', hue: '#5cf0d8', voice: 'xs_sub', sounds: ['xs_sub', 'upright', 'cbass', 'tuba'],
  groove: 'house', scale: 'pent', oct: -1, mech: 'pulse', gain: .9, edgeAt: 2, roll: '0..0..0.0..0..0.', fade: 3.5, rep: { k: 'rect', D: [1.0, 2.05] }, zx: 2,
  els: () => [[-.22, -.66], [.22, -.66], [-.22, -.02], [.22, -.02], [-.22, .62], [.22, .62]].map(([x, y], i) => ({ x, y, r: .19, deg: i, also: { v: 'upright', off: 0, g: .4 } })),
  pack: e => [e.x, e.y, e.r, e.act], packX: e => [0, 0, 0, e.latched ? 1 : 0],
  scene: `
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 Ld=normalize(vec3(-.3,.6,.7));
 vec2 hq=w*vec2(40.,40.*.8660254);vec2 hc=vec2(fract(hq.x+.5*mod(floor(hq.y),2.))-.5,fract(hq.y)-.5);float hole=smoothstep(.32,.26,length(hc*vec2(1.,1.15)));
 vec3 col=vec3(.012,.013,.015)*(1.-hole*.8)+vec3(.04)*pow(max(0.,dot(normalize(vec3(-hc,1.)),Ld)),4.)*(1.-hole)*.3;
 col*=.65+.35*fbm(w*1.5);float pu=shocks(l,.6,10.);col+=mix(vec3(.2,1.,.85),vec3(.9,.3,1.),.5+.5*sin(uT*.3))*pu*(1.-hole*.5)*.5;
 for(int i=0;i<6;i++){vec4 e=uE[i];vec2 d=l-e.xy;float r=length(d);float q=r/e.z;float a=e.w;if(q>1.25)continue;
  float pump=a*.12*sin(uT*0.+1.);float lat=uX[i].w;
  vec3 c;if(q>1.){float u=(q-1.)/.25;c=vec3(.03,.032,.035)*(.4+.8*max(dot(normalize(vec3(d/r*(.5-u),1.)),Ld),0.));float ring=line(q-1.12,.035);c+=mix(vec3(.2,1.,.85),vec3(.9,.3,1.),float(i)/6.)*ring*(.15+a*1.5+lat*.4);}
  else if(q>.82){float u=(q-.82)/.18;float sl=cos(u*PI);vec3 n=normalize(vec3(d/r*sl*1.4,1.));c=vec3(.02,.02,.022)*(.3+1.2*max(dot(n,Ld),0.))+pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),20.)*.15;}
  else{float qq=q*(1.+a*.12);float sl=.35+qq*.6;vec3 n=normalize(vec3(-d/r*sl*.6,1.));float paper=.8+.2*noise(vec2(atan(d.y,d.x)*30.,qq*20.));
   c=vec3(.028,.03,.034)*paper*(.4+1.1*max(dot(n,Ld),0.));c*=.75+.25*sin(qq*40.);
   if(q<.3){float u=q/.3;vec3 dn=normalize(vec3(d/(e.z*.3)*.9,sqrt(max(.05,1.-u*u))));c=vec3(.01)+vec3(.06,.065,.07)*max(dot(dn,Ld),0.)+pow(max(dot(reflect(-Ld,dn),vec3(0.,0.,1.)),0.),60.)*.9;}
   c+=mix(vec3(.2,1.,.85),vec3(.9,.3,1.),float(i)/6.)*a*a*(1.-q)*.6;}
  col=mix(col,c,fill((q-1.22)*e.z));}
 col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col*1.2;}` });
