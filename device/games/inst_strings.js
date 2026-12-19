/* ======================= Instruments · Strings: Elastic Strings, Resonance, Gravity Strings ======================= */

/* ---- 7. Elastic Strings: eight strings stretched across a dark ebony board with a mother-of-pearl rosette, bronze-wound
   basses and clear trebles between brass pins. Grab a string and pull: it bends after your finger like real elastic;
   let go and it snaps back and rings, as hard as you pulled. Pull a string that is still ringing and its note bends up.
   Swipe across them to strum. Sound: nylon guitar. Zoom out: board after board of strings. ---- */
(() => {
  const N = 8, X0 = -.46, X1 = .46;
  INST.add({ id: 'elastic', n: 'Elastic Strings', fam: 'Strings', hue: '#ffd27a', voice: 'nylon', sounds: ['nylon', 'guitar', 'harp', 'koto'],
    groove: 'bossa', scale: 'pent', oct: -1, mech: 'pluck', gain: .8, slack: .025, damp: .55, rep: { k: 'rect', D: [1.12, 2.3] }, zx: 2,
    els: () => [...Array(N)].map((_, i) => { const y = -.82 + i * (1.66 / (N - 1)); return { y, seg: [X0, y, X1, y], w: .03, deg: i, th: .011 - i * .0009, gx: 0 }; }),
    pack: e => [e.y, e.th, e.gx || 0, e.act], packX: e => [e.amp, e.ph, e.disp, e.grab ? 1 : 0],
    scene: `
vec3 board(vec2 w,vec2 l){float g=fbm(vec2(w.x*1.2,w.y*55.));vec3 c=mix(vec3(.003,.0018,.0012),vec3(.016,.009,.005),g)*(.75+.5*noise(vec2(w.x*2.,w.y*240.)));c+=vec3(.02,.012,.006)*exp(-dot(l,l)*1.2);
 float r=length(l-vec2(0.,.02));float ros=line(r-.24,.004)+line(r-.27,.002)+line(r-.205,.002);float tile=step(.5,fract(atan(l.y-.02,l.x)/TAU*48.))*step(.212,r)*step(r,.232);
 vec3 pearl=pal(atan(l.y,l.x)*.3+r*4.,vec3(.55,.6,.62),vec3(.25,.2,.25),vec3(1.),vec3(0.,.25,.5))*.5;c=mix(c,pearl,clamp(ros+tile*.8,0.,1.)*.8);c=mix(c,vec3(.001),smoothstep(.2,.19,r));
 c+=vec3(.06,.05,.05)*exp(-pow((r-.24)*30.,2.))*.4;return c;}
float sdisp(float x,vec4 e,vec4 x4,float i){float a=(${X0.toFixed(2)}),b=(${X1.toFixed(2)});float t=clamp((x-a)/(b-a),0.,1.);
 if(x4.w>.5){float gx=clamp((e.z-a)/(b-a),.04,.96);return x4.z*(t<gx?t/gx:(1.-t)/(1.-gx));}
 return x4.x*sin(t*PI)*cos(x4.y*(28.+i*4.))*exp(-x4.y*.2);}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=board(w,l);vec3 Ld=normalize(vec3(-.3,.7,.65));
 for(int i=0;i<2;i++){float x=i==0?(${X0.toFixed(2)})-.025:(${X1.toFixed(2)})+.025;col=mix(col,vec3(.03,.02,.01),fill(abs(l.x-x)-.018)*step(abs(l.y),.92));}
 for(int i=0;i<8;i++){vec4 e=uE[i];vec4 x4=uX[i];float fi=float(i);float dy=sdisp(l.x,e,x4,fi);float sy=e.x+dy;
  float inx=step((${X0.toFixed(2)}),l.x)*step(l.x,(${X1.toFixed(2)}));float th=e.y;
  float shd=fill(abs(l.y-sy+.012)-th*1.6)*inx;col*=1.-.5*shd;
  float env=abs(x4.x)*sin(clamp((l.x-(${X0.toFixed(2)}))/(${(X1 - X0).toFixed(2)}),0.,1.)*PI);float blur=fill(abs(l.y-e.x)-env-th)*inx*(x4.w<.5?1.:0.);
  float d=abs(l.y-sy);float core=fill(d-th)*inx;float u=clamp((l.y-sy)/th,-1.,1.);vec3 n=normalize(vec3(0.,u,sqrt(max(.05,1.-u*u))));float dif=max(dot(n,Ld),0.);float sp=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),40.);
  vec3 metal=fi<4.?vec3(.62,.42,.22):vec3(.78,.8,.82);float wind=fi<4.?.75+.25*sin(l.x*900.+u*2.):1.;
  vec3 sc=metal*(.08+.9*dif)*wind+vec3(1.)*sp*.9;sc+=vec3(1.,.75,.4)*e.w*1.2;
  col=mix(col,col*.6+metal*.15+vec3(1.,.7,.35)*e.w*.3,blur*.5);col=mix(col,sc,core);
  col+=vec3(1.,.65,.3)*exp(-d*d/(th*th*25.))*inx*(e.w*.22+abs(x4.x)*.45);
  for(int k=0;k<2;k++){float px=k==0?(${X0.toFixed(2)}):(${X1.toFixed(2)});vec2 pp=l-vec2(px,e.x);float pd=length(pp);vec3 pn=normalize(vec3(pp/.014,.6));col=mix(col,vec3(.7,.5,.22)*(.2+max(dot(pn,Ld),0.))+pow(max(dot(reflect(-Ld,pn),vec3(0.,0.,1.)),0.),30.)*.7,fill(pd-.013));}}
 col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col;}` });
})();

/* ---- 8. Resonance: a cello seen from above, varnished spruce glowing amber, ebony fingerboard with pearl dots, f-holes and
   a maple bridge. Draw a finger across a string to bow it: bow faster and it sings louder, slide along the string for the
   next note (it glides), tilt the phone for vibrato, tap without bowing for pizzicato. The two lower strings are cellos,
   then viola, then violin. Zoom out: a whole string section. ---- */
(() => {
  const XS = [-.15, -.05, .05, .15], Y0 = -.58, Y1 = 1.02;
  INST.add({ id: 'resonance', n: 'Resonance', fam: 'Strings', hue: '#ff9a5c', voice: 'cello', sounds: ['cello', 'viola', 'violin', 'cbass', 'strings'], also: ['viola', 'violin'],
    groove: 'waltz', scale: 'pent', oct: -1, mech: 'bow', gain: .8, slack: .02, motion: 'tilt', rep: { k: 'rect', D: [1.75, 2.45] }, zx: 2,
    els: () => XS.map((x, i) => ({ seg: [x, Y0, x, Y1], w: .045, x, y: (Y0 + Y1) / 2, y0: Y0, y1: Y1, deg: i * 3, steps: 5, v: i < 2 ? 'cello' : i === 2 ? 'viola' : 'violin', pos: 0 })),
    pack: e => [e.x, e.pos || 0, 0, e.act], packX: (e, i) => [e.act > .2 ? 1 : 0, 0, 0, 0],
    scene: `
float body(vec2 l){float top=.36-.62*l.x*l.x;float b=l.y-top;vec2 cb=vec2(abs(l.x)-.64,l.y+.16);float cbout=.2-length(cb*vec2(1.,.8));float side=abs(l.x)-(.7+.05*cos(l.y*2.2));return max(max(b,cbout),side);}
vec3 fhole(vec2 f,vec3 c){float s=f.x-.035*sin(f.y*9.);float stem=max(abs(s)-.007,abs(f.y)-.16);float e1=length(f-vec2(.045,.17))-.017,e2=length(f-vec2(-.045,-.17))-.019;
 float nt=max(abs(f.y)-.008,abs(s)-.028);float d=min(min(stem,nt),min(e1,e2));c=mix(c,c*.45,fill(d-.006));return mix(c,vec3(.004,.002,.001),fill(d));}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 Ld=normalize(vec3(-.35+uTilt.x*.3,.6,.7));
 vec3 col=vec3(.004,.003,.003)+vec3(.012,.006,.003)*fbm(w*1.4);
 float bd=body(l);float inb=fill(bd);
 float grain=.5+.5*sin(l.x*140.+fbm(vec2(l.x*5.,l.y*.8))*9.);vec3 varn=mix(vec3(.22,.06,.012),vec3(.5,.17,.035),grain*.55+.25*fbm(l*2.5));
 float dome=exp(-dot(l-vec2(-.25,.0),l-vec2(-.25,.0))*1.4);float gloss=pow(max(0.,1.-abs(l.x+.32+.15*l.y)*3.),6.)*.35;
 vec3 top=varn*(.3+.9*dome)+vec3(1.,.72,.45)*gloss;
 float purf=line(bd+.022,.003)+line(bd+.03,.0018);top=mix(top,vec3(.01,.005,.002),purf*.9);top*=1.-.5*smoothstep(-.05,0.,bd);
 top=fhole(l-vec2(-.34,-.4),top);top=fhole(vec2(-(l.x-.34),l.y+.4),top);
 col=mix(col,top,inb);col=mix(col,vec3(.03,.008,.003),line(bd,.006)*.8);
 float fbw=.21-.035*clamp((l.y+.1)/1.2,0.,1.);float fb=max(abs(l.x)-fbw,-.1-l.y);float fbE=fill(fb);vec3 eb=vec3(.004,.0035,.0035)*(1.+fbm(vec2(l.x*40.,l.y*3.)));
 eb+=vec3(.05,.045,.04)*pow(max(0.,1.-abs(l.x/fbw)),3.)*.15;col=mix(col*(1.-.6*fill(fb-.03)),eb,fbE);
 for(int k=0;k<5;k++){float y=(${Y0.toFixed(2)})+(float(k))/5.*(${(Y1 - Y0).toFixed(2)});if(y>-.08)col=mix(col,vec3(.6,.62,.66),fill(length(l-vec2(0.,y))-.007)*.8);}
 float tp=max(abs(l.x)-.12+(l.y+.95)*.1,abs(l.y+.86)-.1);col=mix(col,vec3(.006,.005,.005)+vec3(.04)*pow(max(0.,1.-abs(l.x)*8.),4.),fill(tp));
 float br=max(abs(l.x)-.27,abs(l.y+.63)-.016);vec3 maple=vec3(.55,.38,.2)*(.6+.4*fbm(vec2(l.x*30.,l.y*200.)));col*=1.-.5*fill(br+.01-(-.02));col=mix(col,maple,fill(br));
 col=mix(col,maple*.6,fill(max(abs(abs(l.x)-.2)-.03,abs(l.y+.66)-.02)));
 for(int i=0;i<4;i++){vec4 e=uE[i];float x=e.x;float a=e.w;float yy=l.y;float vib=a*.007*sin(uT*80.+float(i)*2.)*sin(clamp((yy+.86)/1.96,0.,1.)*PI);float th=.0075-float(i)*.0012;
  float inside=step(-.86,yy);float d=abs(l.x-x-vib);float u=clamp((l.x-x-vib)/th,-1.,1.);vec3 n=normalize(vec3(u,0.,sqrt(max(.05,1.-u*u))));
  float dif=max(dot(n,Ld),0.);float sp=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),40.);vec3 metal=i<2?vec3(.72,.55,.32):vec3(.8,.8,.84);float wind=i<2?.8+.2*sin(yy*1400.):1.;
  col*=1.-.45*fill(abs(l.x-x+.012)-th*1.5)*inside;col=mix(col,metal*(.08+.9*dif)*wind+sp,fill(d-th-a*.004)*inside);
  float bowY=e.y;col+=vec3(1.,.72,.42)*a*exp(-pow((l.y-bowY)*16.,2.))*exp(-pow((l.x-x)*50.,2.))*1.3+vec3(1.,.6,.3)*a*exp(-d*d*3000.)*inside*.35;
  float dust=pow(noise(vec2(l.x*90.,l.y*90.-uT*3.)),14.)*a*exp(-pow((l.y-bowY)*6.,2.))*exp(-abs(l.x-x)*25.);col+=vec3(1.,.9,.7)*dust*3.;}
 col*=1.-.3*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col*1.1;}` });
})();

/* ---- 9. Gravity Strings: golden filaments hanging between glass orbs that float in a twilight sky. The strings sag towards
   wherever the phone says "down" and sway when it moves; swipe across them to strum, touch one to pluck, hold one to
   set it shimmering. Sound: harp, with steel guitar ringing in the octave. Zoom out: a sky of floating harps joined by
   long threads of light. ---- */
(() => {
  const N = 9;
  const xs = i => -.4 + i * (.8 / (N - 1));
  INST.add({ id: 'gravity', n: 'Gravity Strings', fam: 'Strings', hue: '#ffe08a', voice: 'harp', sounds: ['harp', 'guitar', 'nylon', 'koto'],
    groove: 'ambient', scale: 'pent', oct: -1, mech: 'strum', gain: .8, motion: 'gravity', damp: .7, rep: { k: 'hex', D: 2.55 }, zx: 2.1,
    els: () => [...Array(N)].map((_, i) => { const t = .62 + .2 * Math.sin(i * 1.7), b = -.55 - .22 * Math.cos(i * 1.3); return { x: xs(i), xt: xs(i) + .04 * Math.sin(i * 2.1), xb: xs(i) - .03 * Math.cos(i), yt: t, yb: b, y: (t + b) / 2, len: (t - b) / 2, deg: i, also: { v: 'guitar', off: 12, g: .18 } }; }),
    hit: (l, S) => { let best = -1, bd = .035; S.els.forEach((e, i) => { if (l.y > e.yt || l.y < e.yb) return; const d = Math.abs(l.x - stringX(S, e, l.y)); if (d < bd) { bd = d; best = i; } }); return best; },
    crossX: (e, y) => stringX(INST.S, e, y),
    step: (S, dt) => { const gx = S.mo && S.mo.on() ? S.mo.gx : 0; S.P[0] += (gx - S.P[0]) * (1 - Math.exp(-dt * 3)); S.P[1] = Math.sin(S.t * .7) * .3; },
    pack: e => [e.xt, e.yt, e.xb, e.yb], packX: e => [e.amp, e.ph, e.act, e.latched ? 1 : 0],
    scene: `
float sx(vec4 e,float y,float i,vec4 x4){float t=clamp((y-e.w)/(e.y-e.w),0.,1.);float sag=(uP.x*.12+uP.y*.03*sin(uT*.6+i))*sin(t*PI);float vib=x4.x*.03*sin(t*PI)*sin(x4.y*(24.+i*3.));return mix(e.z,e.x,t)+sag+vib;}
vec3 sky(vec2 w,vec2 p){vec3 c=mix(vec3(.004,.007,.016),vec3(.018,.01,.02),smoothstep(-1.,1.2,p.y));c+=vec3(.35,.13,.04)*exp(-pow(p.y+1.15,2.)*3.)*.25;
 float cl=fbm(w*.8+vec2(uT*.01,0.));c+=vec3(.03,.018,.03)*smoothstep(.45,.8,cl);float st=pow(h21(floor(w*140.)),80.)*smoothstep(-.5,1.,p.y);c+=vec3(1.,.95,.85)*st*1.2;
 float bo=0.;for(int k=0;k<6;k++){vec2 bp=vec2(h11(float(k))*2.-1.,fract(h11(float(k)+3.)-uT*.01*(1.+h11(float(k)+7.)))*2.6-1.3);bo+=exp(-length(w-bp*1.2)*40.)*.4;}return c+vec3(1.,.8,.5)*bo;}
vec3 orb(vec2 d,float r,float a){float q=length(d)/r;if(q>1.)return vec3(-1.);vec3 n=normalize(vec3(d/r,sqrt(1.-q*q)));vec3 Ld=normalize(vec3(-.4,.6,.7));float fr=pow(1.-n.z,3.);
 vec3 c=vec3(.03,.05,.08)+vec3(.9,.7,.4)*fr*.8+vec3(1.)*pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),50.)*1.5;c+=vec3(1.,.7,.3)*a*(1.-q)*1.2;return c;}
vec3 scene(vec2 w,vec2 l,vec2 cid,float ck,vec2 p){vec3 col=sky(w,p);
 if(uZoom>.2){float th=0.;for(int k=0;k<3;k++){float an=float(k)*PI/3.;vec2 dv=vec2(cos(an),sin(an));float spc=2.55*.8660254;float u2=dot(w,vec2(-dv.y,dv.x))/spc;float dl=abs(fract(u2+.5)-.5)*spc/uZf;th+=smoothstep(PX*3.*uZf,0.,dl*uZf);}col+=vec3(1.,.75,.35)*th*.18*smoothstep(.2,.8,uZoom)*smoothstep(.6,1.,length(l));}
 for(int i=0;i<9;i++){vec4 e=uE[i];vec4 x4=uX[i];float fi=float(i);if(l.y<e.w-.02||l.y>e.y+.02)continue;float x=sx(e,l.y,fi,x4);float d=abs(l.x-x);float a=x4.z;
  col+=vec3(1.,.72,.3)*(fill(d-.0028-a*.002)*.9+exp(-d*d*4000.)*(.12+a*.6+abs(x4.x)*.5));}
 for(int i=0;i<9;i++){vec4 e=uE[i];float a=uX[i].z;vec2 t=vec2(e.x,e.y),b=vec2(e.z,e.w);float wob=.008*sin(uT*.8+float(i));
  vec3 o1=orb(l-t-vec2(0.,wob),.028,a);if(o1.x>=0.)col=o1;vec3 o2=orb(l-b+vec2(0.,wob),.024,a);if(o2.x>=0.)col=o2;
  col+=vec3(1.,.7,.3)*(exp(-length(l-t)*40.)+exp(-length(l-b)*40.))*(.15+a*.5);}
 col*=1.-.25*smoothstep(.7,1.5,length(p*vec2(1.,.55)));return col;}` });
  function stringX(S, e, y) { const t = Math.max(0, Math.min(1, (y - e.yb) / (e.yt - e.yb))); return e.xb + (e.xt - e.xb) * t + (S.P[0] * .12 + S.P[1] * .03) * Math.sin(t * Math.PI); }
})();
