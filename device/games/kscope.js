/* ======================= Kaleidoscope (FidgetSpin, V1 spec 17 Dec 2026) =======================
   The whole phone becomes a kaleidoscope you play. One real-time engine (a WebGL shader with true mirrored symmetry) and six
   looks that are settings of it, not six apps: Crystalline, Liquid Prism, Cosmic, Infinite Neon, Mechanical and Organic.
   Touch works like a thermal camera: where a finger rests the picture warms, glows and bends; a drag leaves a trail that
   cools away; a tap sends out a ripple. Circling a thumb spins the mirrors and a flick keeps them turning, slowing like a
   real bearing; two fingers pinch for depth.
   The music is hidden in the picture. The screen is a set of invisible zones that always play the same thing in the same
   place, so it can be learned: round the middle, the notes of the scale (circling climbs them; the inner circle is deeper),
   down the left edge bass notes, down the right edge chords. Hold still to keep a note going. Everything plays through
   the shared music engine (MUS): in key, on the beat when a beat is running, recorded by the loop pedal, saved to My
   Library. The Jam keyboard skins can be laid over the top and slid away again.
   It runs inside the games host (wheel.js) so Home, the loop pedal, the music panel and the Jam frame are the same as
   everywhere else; it opens from the Kaleidoscope chip in FidgetSpin and is not on the home wheel's game shelves. */
const kscope = (() => {
  const VARS = [
    { id: 'crystal', n: 'Crystalline', seg: 6, hue: '#7fd3ff', snd: 'Harp', disp: .07, inf: 0, zs: 0 },
    { id: 'liquid', n: 'Liquid Prism', seg: 8, hue: '#ff9bd2', snd: 'Cello', disp: .2, inf: 0, zs: 0 },
    { id: 'cosmic', n: 'Cosmic', seg: 6, hue: '#9d8cff', snd: 'Orchestra', disp: -.1, inf: 1, zs: .045 },
    { id: 'neon', n: 'Infinite Neon', seg: 8, hue: '#3ef3ff', snd: 'Electric piano', disp: .05, inf: 1, zs: .09 },
    { id: 'mech', n: 'Mechanical', seg: 6, hue: '#e8c07d', snd: 'Marimba', disp: .025, inf: 1, zs: .035 },
    { id: 'organic', n: 'Organic', seg: 8, hue: '#ff8fa3', snd: 'Nylon guitar', disp: .06, inf: 0, zs: 0 }];
  const vi = () => Math.max(0, Math.min(VARS.length - 1, store.get('ks_var', 0) | 0)), V = () => VARS[vi()];

  /* ---------------- the shaders: one shared frame (fold, touch field, ripples, transitions), one scene per look ---------------- */
  const HEAD = `precision highp float;
uniform vec2 uRes;uniform float uT,uMT,uRot,uZoom,uSeg,uEnergy,uAudio,uMix,uPx,uDisp;uniform vec2 uTilt,uHT;
uniform sampler2D uHeat,uPrev;uniform vec4 uTap[8];
#define PI 3.14159265
#define TAU 6.2831853
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec2 h22(vec2 p){float n=h21(p);return vec2(n,h21(p+n+7.13));}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float a=h21(i),b=h21(i+vec2(1.,0.)),c=h21(i+vec2(0.,1.)),d=h21(i+vec2(1.,1.));return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
float fbm3(vec2 p){float s=0.,a=.5;for(int i=0;i<3;i++){s+=a*noise(p);p=rot(.6)*p*2.03+3.1;a*=.5;}return s;}
vec2 kfold(vec2 p,float n){float a=atan(p.y,p.x),r=length(p),s=TAU/n;a=mod(a,s);a=abs(a-s*.5);return vec2(cos(a),sin(a))*r;}
vec3 pal(float t,vec3 a,vec3 b,vec3 c,vec3 d){return a+b*cos(TAU*(c*t+d));}
vec3 spec(float t){return pal(t,vec3(.5),vec3(.5),vec3(1.),vec3(0.,.33,.67));}
`;
  const MAIN = `
void main(){vec2 fc=gl_FragCoord.xy,uv=fc/uRes;float m=min(uRes.x,uRes.y);vec2 p=(fc-.5*uRes)/m;
 float h=texture2D(uHeat,uv).r;float gx=texture2D(uHeat,uv+vec2(uHT.x,0.)).r-texture2D(uHeat,uv-vec2(uHT.x,0.)).r,gy=texture2D(uHeat,uv+vec2(0.,uHT.y)).r-texture2D(uHeat,uv-vec2(0.,uHT.y)).r;
 float rip=0.;vec2 dsp=vec2(0.);
 for(int i=0;i<8;i++){vec4 t=uTap[i];if(t.w>0.){vec2 dv=p-t.xy;float d=length(dv);float ring=exp(-pow((d-t.z*.6)*13.,2.))*exp(-t.z*1.5)*t.w;rip+=ring;dsp+=dv/(d+.001)*ring;}}
 vec2 pd=p-vec2(gx,gy)*uDisp*2.+dsp*.025+uTilt*.06;
 vec2 q=kfold(rot(uRot)*pd,uSeg);
 vec3 col=scene(q,pd,h,rip);
 col=1.-exp(-col*1.3);col*=1.+uAudio*.25;
 if(uMix<1.){float r=length(p)/1.2;float w=smoothstep(uMix*1.35-.35,uMix*1.35,r);vec2 su=.5+rot((1.-uMix)*.9)*(uv-.5)*(1.-.3*uMix);col=mix(col,texture2D(uPrev,su).rgb,w);}
 gl_FragColor=vec4(col,1.);}`;
  const SCENES = {
    /* faceted gemstones in leaded glass: two layers of moving facets, light that travels across them, glints; a touch refracts into spectra */
    crystal: `
vec4 voro(vec2 x,out vec2 rel){vec2 n=floor(x),f=fract(x);float d1=8.,d2=8.;vec2 id=vec2(0.);rel=vec2(0.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=h22(n+g);o=.5+.38*sin(uT*.22+TAU*o);vec2 r=g+o-f;float d=dot(r,r);if(d<d1){d2=d1;d1=d;id=n+g;rel=r;}else if(d<d2)d2=d;}
 return vec4(sqrt(d1),sqrt(d2)-sqrt(d1),h21(id),h21(id+3.7));}
vec3 gem(float k){return k<1.?vec3(.78,.02,.1):k<2.?vec3(.04,.14,.85):k<3.?vec3(.02,.55,.28):k<4.?vec3(.45,.07,.75):k<5.?vec3(.95,.5,.04):vec3(.04,.6,.75);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float zf=exp2(uZoom);vec2 rel,rel2;
 vec2 a=rot(uT*.03)*q*5.2*zf;vec4 v=voro(a,rel);
 vec3 L=normalize(vec3(cos(uT*.19)*.8,sin(uT*.15)*.8,.6));
 vec3 nrm=normalize(vec3((h22(vec2(v.z*91.7,v.w*17.3))-.5)*1.3-rel*.9,.7));float dif=max(0.,dot(nrm,L));float spc=pow(max(0.,dot(reflect(-L,nrm),vec3(0.,0.,1.))),24.);
 vec3 g1=gem(floor(v.z*6.));vec3 col=g1*(.08+dif*dif*1.7)+g1*g1*.35*(1.-v.x)+vec3(1.,.97,.92)*spc*1.4;
 vec4 v2=voro(rot(-uT*.02)*q*2.3*zf+7.3,rel2);vec3 g2=gem(floor(v2.z*6.));col=mix(col,col*(g2*2.6+.15),.4)+g2*.05*(1.-v2.x);
 float lead=smoothstep(.015,.075,v.y);float lead2=smoothstep(.0,.035,v2.y);col*=mix(.03,1.,lead)*mix(.25,1.,lead2);
 col+=vec3(.95,.75,.4)*(1.-smoothstep(0.,.02,abs(v.y-.03)))*.28*(.5+dif);
 vec2 sg=a*2.5;vec2 sc=floor(sg);float sh=h21(sc+floor(uT*.7));vec2 so=h22(sc)-.5;float sd=length(fract(sg)-.5-so*.6);
 float tw=.5+.5*sin(uT*4.+sh*30.);col+=vec3(1.,.97,.9)*exp(-sd*sd*900.)*step(.9-h*.4,sh)*tw*2.5*lead;
 col*=.6+.55*smoothstep(1.3,0.,length(p))+uEnergy*.25;
 vec3 sp=spec(v.z*2.+h*.8+uT*.08+length(p));col+=sp*(h*1.3+rip*1.5)*(.35+.65*lead)+sp*pow(max(0.,1.-v.y*9.),3.)*h*1.4;
 return col;}`,
    liquid: `
vec3 scene(vec2 q,vec2 p,float h,float rip){float zf=exp2(uZoom);vec2 a=q*2.*zf;float t=uT;
 vec2 w1=vec2(fbm(a+t*.06),fbm(a+vec2(5.2,1.3)-t*.05));
 vec2 w2=vec2(fbm(a+3.*w1+vec2(1.7,9.2)+t*.08),fbm(a+3.*w1+vec2(8.3,2.8)-t*.04));
 vec2 b=a+3.4*w2+h*.9;float f=fbm(b);float fx=fbm3(b+vec2(.04,0.)),fy=fbm3(b+vec2(0.,.04)),f0=fbm3(b);
 vec3 n=normalize(vec3((f0-fx)*26.,(f0-fy)*26.,1.));vec3 L=normalize(vec3(.5*cos(t*.2),.6,.7));
 float dif=max(0.,dot(n,L)),sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),40.),fr=pow(1.-n.z,2.);
 vec3 film=spec(f*2.2+length(w2)*.8+t*.02+h*.8+rip*.5+fr*2.);
 vec3 chrome=mix(vec3(.03,.035,.05),vec3(.62,.65,.74),dif*dif);
 vec3 col=mix(chrome,film*(.3+dif*1.15),.35+.55*smoothstep(.35,.75,f+fr*.8));
 col+=vec3(1.,.98,.95)*sp*1.2+film*sp*.6;
 col*=.55+.6*smoothstep(.08,.5,length(w2-w1));
 col+=film*(h*1.1+rip*1.6);col*=.85+.3*smoothstep(1.3,0.,length(p))+uEnergy*.2;return col;}`,
    cosmic: `
vec3 scene(vec2 q,vec2 p,float h,float rip){vec2 a=q*1.5;float t=uT;
 float n1=fbm(a*1.4+t*.015),n2=fbm(a*3.+n1*2.2-t*.02);
 vec3 col=vec3(.012,.008,.035)+vec3(.55,.1,.62)*pow(n2,3.)*2.2+vec3(.04,.42,.72)*pow(n1,4.)*2.8+vec3(1.,.48,.18)*pow(n1*n2,5.)*9.;
 col*=.35+.85*smoothstep(.22,.62,fbm3(a*4.2+5.+t*.01));
 float r=length(q),an=atan(q.y,q.x);float arm=.5+.5*sin(an*2.-log(r+.02)*5.+t*.15+uRot);
 col+=vec3(.85,.72,1.)*pow(arm,5.)*exp(-r*2.6)*.55+vec3(1.,.88,.75)*exp(-r*16.)*.9;
 for(int i=0;i<4;i++){float fz=fract(uZoom+float(i)*.25);float fade=sin(PI*fz);vec2 g=q*(9.+float(i)*5.)/exp2(fz*2.);vec2 c=floor(g),f=fract(g)-.5;float hs=h21(c+float(i)*13.1);
  if(hs>.82){vec2 o=(h22(c)-.5)*.6;float d=length(f-o);float tw=.6+.4*sin(t*3.+hs*40.);col+=mix(vec3(.65,.8,1.),vec3(1.,.85,.7),fract(hs*7.))*exp(-d*d*(260.-fz*120.))*fade*tw*(1.3+h*2.);}}
 col+=vec3(.55,.75,1.)*h*1.1+vec3(1.)*pow(h,3.)*1.5+vec3(.7,.85,1.)*rip*1.6;
 col+=vec3(1.,.95,.85)*pow(noise(p*90.+t*4.),12.)*h*6.;col*=1.+uEnergy*.25;return col;}`,
    /* electric geometry: an endless tunnel of glowing rings and spokes, nested mirrors and sweeping lasers; a touch sends pulses down the lines */
    neon: `
float hexd(vec2 p){p=abs(p);return max(dot(p,vec2(.866,.5)),p.y);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float r=length(q)+.001,an=atan(q.y,q.x);
 float z=.3/r+uZoom*1.2+t*.2;
 vec3 cA=mix(vec3(1.,.08,.7),vec3(.05,.9,1.),smoothstep(-.3,.3,sin(z*1.3+t*.3))),cB=mix(vec3(.5,.2,1.),vec3(.2,1.,.55),smoothstep(-.3,.3,sin(z*.5-t*.15)));
 float jit=(noise(p*45.+t*25.)-.5)*h*.07;float fog=smoothstep(.0,.45,r)*smoothstep(1.6,.6,r*.6);
 float ring=abs(fract(z*3.+jit)-.5),ring2=abs(fract(z*1.5+.25)-.5);float spk=abs(fract(an*uSeg/PI*2.+jit*3.)-.5);
 vec3 col=cA*exp(-ring*48.)*1.3*fog/(r*.7+.3)+cB*exp(-ring2*70.)*1.1*fog+mix(cA,cB,.5)*exp(-spk*22./(r+.15))*.55*fog;
 float cell=step(.5,fract(z*1.5))*step(.5,fract(an*uSeg/PI*2.));col+=mix(cA,cB,cell)*.05*fog;
 for(int i=0;i<4;i++){float fz=fract(uZoom*.8+float(i)*.25);float s=exp2(float(i)*.9-fz*.9+.6);float d=abs(hexd(rot(t*.06*(float(i)-1.5))*q*s)-.5)/s;col+=mix(cB,cA,float(i)/3.)*exp(-d*140.)*sin(PI*fz)*.75;}
 for(int i=0;i<3;i++){float ai=t*(.21+float(i)*.13)+float(i)*2.1;float d=abs(dot(q,vec2(-sin(ai),cos(ai))));col+=mix(cA,vec3(1.),.35)*exp(-d*220.)*.5*smoothstep(.05,.3,r);}
 col+=vec3(.012,.0,.03)+vec3(.1,.03,.22)*exp(-r*3.)+cA*exp(-r*14.)*.6;
 col+=mix(cA,vec3(.85,1.,1.),.5)*(rip*2.2+h*1.1)+vec3(.8,1.,1.)*pow(noise(p*70.+t*45.),9.)*h*5.;
 col*=1.+uEnergy*.35;return col;}`,
    /* an endless watch movement: skeleton wheels that really mesh, jewels, a balance wheel and hairspring, bridges with
       Geneva stripes and blued screws; each level of the movement holds a deeper one behind it, revealed as you go in.
       A touch polishes the metal, lifts the front plates to show what's underneath and drives the train faster. */
    mech: `
vec2 pol(vec2 p){return vec2(length(p),atan(p.y,p.x));}
float meshA(float ap,float np,float nc,float th){return -(np/nc)*ap+th*(np+nc)/nc+PI*(nc-1.)/nc;}
vec4 gear(vec2 p,float R,float N,float ang,vec3 metal,float px,float spokes,float skel){vec2 rp=pol(p);float rr=rp.x,a=rp.y-ang;
 float prof=R*(1.+.085*clamp(cos(a*N)*2.4,-1.,1.));float d=rr-prof;float body=smoothstep(px,-px,d);if(body<=0.)return vec4(0.);
 float hub=R*.25,rin=R*(.8-.05*clamp(R*2.,0.,1.));float sw=TAU/spokes;float sa=mod(a+sw*.5,sw)-sw*.5;float sd=abs(sa)*rr-R*.055;
 float hole=skel*smoothstep(-px,px,rr-hub)*smoothstep(-px,px,rin-rr)*smoothstep(-px,px,sd);float al=body*(1.-hole);
 float edge=min(min(abs(d),abs(rr-rin)+(1.-skel)),min(abs(rr-hub)+(1.-skel),abs(sd)+(1.-skel)*9.));
 float brush=noise(vec2(rr*420./R,a*2.))*.25+noise(vec2(rr*90./R,a*6.))*.15;
 float l=.55+.45*cos(rp.y-.9+uRot*.3);vec3 col=metal*(.55+brush)*(.55+.7*l);
 col+=vec3(1.,.95,.85)*smoothstep(R*.035,0.,edge)*.45*l;col*=.85+.3*smoothstep(R*.04,R*.01,abs(rr-R*.9));
 float j=smoothstep(R*.09,R*.08,rr);col=mix(col,vec3(.75,.04,.09)*(.6+.9*smoothstep(R*.08,0.,length(p-vec2(-.025,.03)*R*.6))),j);
 col=mix(col,metal*.35,smoothstep(R*.15,R*.135,rr)*(1.-j)*.6);return vec4(col,al);}
vec3 metalOf(float k){k=mod(k,4.);return k<1.?vec3(.82,.62,.3):k<2.?vec3(.74,.76,.8):k<3.?vec3(.86,.55,.45):vec3(.5,.55,.62);}
vec4 over(vec4 d,vec4 s){return vec4(mix(d.rgb,s.rgb,s.a),max(d.a,s.a));}
vec4 movement(vec2 x,float lev,float spd,float px){float t=uMT*spd;
 float a0=t*.16+uRot;float th=PI/uSeg*.5;vec2 dir=vec2(cos(th),sin(th));
 float R0=.42,N0=36.,N1=12.,R1=R0*N1/N0,N2=20.,R2=R0*N2/N0;
 float a1=meshA(a0,N0,N1,th);float a2=meshA(a1,N1,N2,th);
 vec3 mA=metalOf(lev),mB=metalOf(lev+1.),mC=metalOf(lev+2.);
 vec4 o=vec4(0.);
 o=over(o,gear(x-dir*(R0+R1+R1+R2)*.985,R2,N2,a2,mC,px,6.,1.));
 o=over(o,gear(x-dir*(R0+R1)*.985,R1,N1,a1,mB,px,4.,1.));
 o=over(o,gear(x,R0,N0,a0,mA,px,5.,1.));
 vec2 bc=dir*1.48;float ba=sin(t*TAU*.42)*2.2;vec2 bp=rot(-ba)*(x-bc);float br=length(bp);
 float rim=smoothstep(px,-px,abs(br-.29)-.022);float arm=smoothstep(px,-px,abs(bp.y)-.012)*step(br,.29);float arm2=smoothstep(px,-px,abs(bp.x)-.012)*step(br,.29);
 float spa=atan(bp.y,bp.x);float sr=.035+.02*(spa+PI)/TAU;float hs=smoothstep(px*1.5,0.,abs(fract((br-sr)/.02+.5)-.5)*.02-.0015)*step(br,.22)*step(.03,br);
 vec3 bcol=vec3(.86,.68,.36)*(.7+.5*cos(spa+ba));o=over(o,vec4(bcol,max(rim,max(arm,arm2))));o=over(o,vec4(vec3(.55,.6,.75),hs*.8));
 o=over(o,vec4(vec3(.75,.04,.09),smoothstep(.022,.018,br)));
 float bR=length(x);float band=smoothstep(px,-px,abs(bR-1.2)-.07);float stripes=.75+.25*sin(dot(x,vec2(.7,.7))*140.);
 vec3 plate=vec3(.62,.64,.68)*stripes*(.8+.25*cos(atan(x.y,x.x)*2.-uRot));
 vec2 sc=dir*1.2;float sd=length(x-sc);float screw=smoothstep(.034,.03,sd);float slot=smoothstep(.006,.003,abs(dot(rot(lev+t*.0)*(x-sc),vec2(0.,1.))))*screw;
 plate=mix(plate,vec3(.12,.2,.55)*(1.2-sd*20.)-slot*.1,screw);o=over(o,vec4(plate,band*(1.-uEnergy*.25)));
 return o;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float fz=fract(uZoom),lv=floor(uZoom);float s=exp2(-fz)*1.15;float px=uPx*1.4;
 float gl=length(q*s);vec3 dial=vec3(.035,.045,.08)+vec3(.05,.07,.13)*(.5+.5*sin(gl*120.+sin(atan(q.y,q.x)*uSeg*2.)*3.));dial*=.6+.4*smoothstep(1.4,0.,length(p));
 vec4 back=movement(q*s*2.,lv+1.,1.6,px*s*2.);vec3 col=mix(dial,back.rgb*vec3(.5,.55,.68)*.75,back.a*smoothstep(0.,.35,fz));
 vec4 fr=movement(q*s,lv,1.,px*s);float fa=fr.a*(1.-smoothstep(.72,1.,fz))*(1.-smoothstep(.15,.9,h)*.85);
 col=mix(col*(1.-fa*.45),fr.rgb,fa);
 col+=fr.rgb*h*.9*fr.a+vec3(1.,.85,.55)*rip*.9*fr.a+vec3(1.,.8,.5)*rip*.25;col*=1.+uEnergy*.18;return col;}`,
    /* flowers that keep opening: layers of petals with veins, a golden heart, leaves and butterfly-wing eyespots; a touch makes it bloom */
    organic: `
vec4 petals(vec2 q,float R,float c,vec3 cA,vec3 cB,float open,float px){float r=length(q),an=atan(q.y,q.x);float w=PI/uSeg;float u=clamp((an-c)/w,-1.,1.);
 float sh=R*open*pow(max(0.,cos(u*PI*.5)),.55);float d=r-sh;float al=smoothstep(px*2.,-px*2.,d)*smoothstep(R*.05,R*.2,r);
 float tip=clamp(r/(sh+.001),0.,1.);vec3 col=mix(cA,cB,tip);col*=.75+.35*(1.-abs(u));col*=1.-.25*smoothstep(.85,1.,tip);
 float vein=1.-smoothstep(0.,.02,abs(fract(u*4.5+.5)-.5)*(1.-tip*.5));col=mix(col,cB*1.2+.05,vein*.25*tip);col+=vec3(1.)*pow(1.-abs(u),8.)*tip*.15;
 return vec4(col,al);}
vec4 ov(vec4 d,vec4 s){return vec4(mix(d.rgb,s.rgb,s.a),max(d.a,s.a));}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);q*=zf/(1.+h*.22);float px=uPx*zf;
 float bloom=.86+.14*sin(t*.23)+uEnergy*.12;float w=PI/uSeg;
 vec3 bg=vec3(.02,.05,.035)+vec3(.05,.16,.08)*fbm3(p*2.+t*.02);
 for(int i=0;i<5;i++){vec2 c=vec2(h21(vec2(float(i),3.)),h21(vec2(float(i),9.)))*2.-1.;c.y*=1.6;float d=length(p-c+vec2(sin(t*.1+float(i)),cos(t*.07+float(i)))*.1);bg+=vec3(.25,.4,.2)*smoothstep(.32,.1,d)*.12;}
 vec4 o=vec4(bg,0.);
 float lr=length(q),la=atan(q.y,q.x);float lu=(la-w)/w;float leafR=1.15*bloom*pow(max(0.,cos(lu*PI*.5)),.8);float leaf=smoothstep(px*2.,-px*2.,lr-leafR)*smoothstep(.55,.7,lr);
 float rib=1.-smoothstep(0.,.012,abs(la-w)*lr);float side=1.-smoothstep(0.,.08,abs(fract(lr*9.-abs(lu)*2.)-.5));vec3 lc=mix(vec3(.05,.3,.1),vec3(.25,.55,.18),smoothstep(.6,1.2,lr))*(.8+.2*side)+rib*.12;
 o=ov(o,vec4(lc,leaf));
 vec2 ec=vec2(cos(w*.5),sin(w*.5))*.92*bloom;float ed=length(q-ec);float eye=smoothstep(.12,.11,ed);vec3 ecol=ed<.03?vec3(.02):ed<.06?vec3(.1,.35,.95):ed<.09?vec3(.02,.02,.05):vec3(1.,.55,.1);o=ov(o,vec4(ecol*(.8+.3*smoothstep(.12,0.,ed)),eye*smoothstep(.5,.8,lr)));
 vec3 P0=pal(t*.01,vec3(.6,.25,.4),vec3(.35,.2,.25),vec3(1.),vec3(.0,.1,.2));
 o=ov(o,petals(q,.95,0.,vec3(.45,.05,.25),vec3(.95,.35,.55)*P0*1.6,bloom,px));
 o=ov(o,petals(q,.74,w,vec3(.6,.12,.3),vec3(1.,.55,.45),bloom*(.95+.05*sin(t*.3)),px));
 o=ov(o,petals(q,.55,0.,vec3(.35,.08,.45),vec3(.85,.5,.95),bloom,px));
 o=ov(o,petals(q,.36,w,vec3(.9,.45,.4),vec3(1.,.9,.75),bloom*(.9+.1*sin(t*.4+1.)),px));
 float cr=length(q);vec2 sg=vec2(cr*40.,atan(q.y,q.x)*6.);float st=smoothstep(.35,.0,length(fract(sg)-.5))*step(cr,.15);
 o=ov(o,vec4(mix(vec3(.75,.45,.05),vec3(1.,.85,.3),st),smoothstep(.16,.15,cr)));
 vec3 col=o.rgb;col*=.8+.35*smoothstep(1.4,0.,length(p))+uEnergy*.2;
 col+=vec3(1.,.82,.4)*pow(noise(p*60.+t*2.),10.)*h*5.+vec3(1.,.7,.75)*h*.45+vec3(1.,.9,.95)*rip*1.1;return col;}`
  };

  /* ---------------- state ---------------- */
  const K = { gl: null, cv: null, prog: {}, cur: null, buf: null, heat: null, hc: null, htex: 0, prev: 0, prevW: 0, prevH: 0, W: 0, H: 0, q: .8, fts: [], t: 0, mt: 0,
    rot: 0, rv: .05, z: 0, zv: 0, energy: 0, taps: [], pts: {}, pinch: null, mix: 0, pend: -1, idle: 0, bare: false, audio: 0, an: null, anBuf: null, lastDraw: 0, skip: 0, lost: false, flat: false,
    zones: 0, zflash: {}, icons: null, dial: null, pmOn: null, open: false, kbOn: false };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const SOUNDS = () => grid.packs();
  const sndKey = () => 'ks_snd_' + V().id;
  const sndI = () => { const L = SOUNDS(); let i = store.get(sndKey(), -1); if (i < 0 || i >= L.length) { i = L.findIndex(s => s.n === V().snd); if (i < 0) i = 0; } return i; };
  const pack = () => SOUNDS()[sndI()] || SOUNDS()[0];
  const ok = v => !!(v && KIT[v]);
  const voices = () => { const p = pack(), mel = ok(p.v) ? p.v : 'piano', bowed = /strings|cello|violin|viola|orch/i.test(p.n + p.v);
    return { mel, bass: bowed ? (ok('cello') ? 'cello' : mel) : (ok('upright') ? 'upright' : mel), ch: ok(p.c) ? p.c : mel }; };
  const def = () => store.get('mus_groove', 'synthwave');
  const opt = (k, d) => store.get('ks_' + k, d);

  /* ---------------- WebGL ---------------- */
  function glInit() {
    const cv = document.createElement('canvas'); cv.id = 'ksgl'; K.cv = cv; G.el.insertBefore(cv, G.el.firstChild);
    let gl = null; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); } catch (e) {}
    if (!gl) { K.flat = true; K.c2 = cv.getContext('2d'); return; }
    K.gl = gl; K.flat = false;
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); K.lost = true; }, false);
    cv.addEventListener('webglcontextrestored', () => { K.lost = false; K.prog = {}; glSetup(); }, false);
    glSetup(); }
  function glSetup() { const gl = K.gl;
    K.buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    K.heat = document.createElement('canvas'); K.hc = K.heat.getContext('2d'); heatSize();
    K.htex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, K.htex); texParams(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, K.heat);
    K.prev = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, K.prev); texParams(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); K.prevW = 0; }
  function texParams() { const gl = K.gl; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
  function heatSize() { if (!K.heat) return; const w = 72, h = Math.max(72, Math.round(72 * (K.H || 844) / Math.max(1, K.W || 390))); if (K.heat.width !== w || K.heat.height !== h) { K.heat.width = w; K.heat.height = h; K.hc.fillStyle = '#000'; K.hc.fillRect(0, 0, w, h); } }
  function program(id) { if (K.prog[id]) return K.prog[id]; const gl = K.gl;
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn('kscope shader', id, gl.getShaderInfoLog(s)); return null; } return s; };
    const vs = sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'), fs = sh(gl.FRAGMENT_SHADER, HEAD + SCENES[id] + MAIN); if (!vs || !fs) return null;
    const p = gl.createProgram(); gl.attachShader(p, vs); gl.attachShader(p, fs); gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('kscope link', id, gl.getProgramInfoLog(p)); return null; }
    const u = {}; ['uRes', 'uT', 'uMT', 'uRot', 'uZoom', 'uSeg', 'uEnergy', 'uAudio', 'uMix', 'uPx', 'uDisp', 'uTilt', 'uHT', 'uHeat', 'uPrev', 'uTap'].forEach(n => { u[n] = gl.getUniformLocation(p, n); });
    return (K.prog[id] = { p, u }); }
  function glFree() { try { const gl = K.gl; if (gl) { Object.values(K.prog).forEach(o => o && gl.deleteProgram(o.p)); gl.deleteBuffer(K.buf); gl.deleteTexture(K.htex); gl.deleteTexture(K.prev);
      const lx = gl.getExtension('WEBGL_lose_context'); if (lx) lx.loseContext(); } } catch (e) {}
    if (K.cv) { K.cv.width = 1; K.cv.height = 1; K.cv.remove(); } Object.assign(K, { gl: null, cv: null, prog: {}, buf: null, htex: 0, prev: 0, prevW: 0, c2: null }); }
  function resize() { if (!K.cv) return; const W = innerWidth, H = innerHeight, d = Math.min(2, devicePixelRatio || 1) * K.q; K.W = W; K.H = H;
    const bw = Math.max(2, Math.round(W * d)), bh = Math.max(2, Math.round(H * d)); if (K.cv.width !== bw || K.cv.height !== bh) { K.cv.width = bw; K.cv.height = bh; K.prevW = 0; }
    K.cv.style.width = W + 'px'; K.cv.style.height = H + 'px'; heatSize(); }

  /* ---------------- the touch field: warmth that builds while a finger rests and spreads out, trails that cool ---------------- */
  function heatStep(dt) { const c = K.hc; if (!c) return; const w = K.heat.width, h = K.heat.height, sx = w / K.W, sy = h / K.H;
    c.globalCompositeOperation = 'source-over'; c.fillStyle = `rgba(0,0,0,${(1 - Math.exp(-dt * 1.35)).toFixed(4)})`; c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter';
    const blob = (x, y, r, a) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    const now = performance.now();
    Object.values(K.pts).forEach(P => { if (P.ign) return; const held = (now - P.t0) / 1000, x = P.x * sx, y = P.y * sy;
      const n = Math.max(1, Math.min(10, Math.ceil(Math.hypot(P.x - P.hx, P.y - P.hy) * sx / 1.5)));
      for (let i = 1; i <= n; i++) { const f = i / n; blob(P.hx * sx + (x - P.hx * sx) * f, P.hy * sy + (y - P.hy * sy) * f, 4.5, .16); }
      blob(x, y, 4 + Math.min(9, held * 4.5), (.05 + Math.min(.12, held * .07)) * Math.min(1, dt * 60)); P.hx = P.x; P.hy = P.y; }); }

  /* ---------------- hidden music: the zones ---------------- */
  const EDGE = () => Math.min(66, K.W * .16);
  function zoneAt(x, y) { const e = EDGE(), W = K.W, H = K.H, top = H * .12;
    if (y > top && (x < e || x > W - e)) { const left = x < e, n = left ? 7 : 6, k = cl(Math.floor((H - y) / ((H - top) / n)), 0, n - 1), sw = opt('edges', 0);
      const role = sw === 2 ? 'mel' : (left ? (sw === 1 ? 'ch' : 'bass') : (sw === 1 ? 'bass' : 'ch')); return { key: (left ? 'L' : 'R') + k, role, d: role === 'ch' ? Math.min(k, 5) : k }; }
    const cx = W / 2, cy = H / 2, dx = x - cx, dy = y - cy, r = Math.hypot(dx, dy) / Math.min(W, H);
    if (r < .13) return { key: 'C', role: 'home', d: 0 };
    const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2), s = Math.floor(a / (Math.PI * 2) * 8) % 8;   /* eight slices round the middle, clockwise from 12 o'clock, climbing the scale */
    return { key: (r < .3 ? 'i' : 'o') + s, role: 'mel', d: s, oct: r < .3 ? -1 : 0 }; }
  const live = () => MUS.M.on;
  function playZone(z, loud) { if (!live()) return; const vc = voices(), L = cl(loud || .8, .3, 1.2);
    if (z.role === 'mel') MUS.hit(4 + z.d, def(), vc.mel, z.oct == null ? 0 : z.oct, null, L);
    else if (z.role === 'bass') MUS.hit(4 + z.d, def(), vc.bass, -2, null, L);
    else if (z.role === 'ch') MUS.chord(z.d, def(), vc.ch, null, false, -1);
    else MUS.chord(0, def(), vc.ch, null, true, -1);
    if (V().id === 'mech') tock(L); K.zflash[z.key] = 1; }
  function tock(L) { try { if (!AC) return; const d = DEST; DEST = MUS._bus('notes'); tone('triangle', 620, 380, .045, .05 * L); hiss('bandpass', 1800, 900, .03, .06 * L, 0, 2); DEST = d; } catch (e) {} }
  function holdSpec(z) { const vc = voices(), d = Math.min(7, z.d);
    if (z.role === 'ch' || z.role === 'home') return { kind: 'c', v: vc.ch, pat: 'x.......x...x...', gain: .45 };
    if (z.role === 'bass') return { kind: 'n', v: vc.bass, pat: (`${d}.......${d}...${Math.min(9, d + 2)}...`), oct: -2, gain: .9 };
    return { kind: 'n', v: vc.mel, pat: `${d}...${Math.min(9, d + 1)}...${Math.min(9, d + 2)}...${Math.min(9, d + 1)}...`, oct: z.oct || 0, gain: .42 }; }

  /* ---------------- touch ---------------- */
  const T = () => performance.now();
  function reveal() { K.idle = 0; K.act = T(); setBare(false); }
  function setBare(v) { if (K.bare === v) return; K.bare = v; G.el.classList.toggle('ksidle', v); }
  function pdown(p, id) { if (K.dial) return; const top = 56 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0);
    if (K.bare && p.y < top + 18) { reveal(); K.pts[id] = { ign: true }; return; }
    K.idle = 0; K.act = T(); if (live()) audioInit();
    const z = zoneAt(p.x, p.y), P = { id, x: p.x, y: p.y, x0: p.x, y0: p.y, hx: p.x, hy: p.y, t0: T(), lt: T(), vx: 0, vy: 0, z, nt: T(), held: false, moved: 0, a: angTo(p) };
    K.pts[id] = P; addTap(p.x, p.y, .9); playZone(z, .85); try { hap(); } catch (e) {}
    const ids = Object.keys(K.pts).filter(k => !K.pts[k].ign); if (ids.length === 2) { const [A, B] = ids.map(k => K.pts[k]); K.pinch = { d: Math.hypot(A.x - B.x, A.y - B.y), a: Math.atan2(B.y - A.y, B.x - A.x) }; } }
  const angTo = p => Math.atan2(p.y - K.H / 2, p.x - K.W / 2);
  function pmove(p, id) { const P = K.pts[id]; if (!P || P.ign) return; const now = T(), dt = Math.max(.008, (now - P.lt) / 1000), dx = p.x - P.x, dy = p.y - P.y;
    P.vx = P.vx * .5 + dx / dt * .5; P.vy = P.vy * .5 + dy / dt * .5; P.x = p.x; P.y = p.y; P.lt = now; P.moved += Math.hypot(dx, dy);
    const ids = Object.keys(K.pts).filter(k => !K.pts[k].ign);
    if (ids.length >= 2 && K.pinch) { const [A, B] = ids.slice(0, 2).map(k => K.pts[k]), d = Math.hypot(A.x - B.x, A.y - B.y), a = Math.atan2(B.y - A.y, B.x - A.x);
      let da = a - K.pinch.a; da = ((da + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      K.z += Math.log2(d / Math.max(1, K.pinch.d)) * .9; K.rot += da; K.rv = K.rv * .7 + (da / dt) * .3; K.pinch = { d, a }; }
    else { /* one finger: going round the middle turns the mirrors; moving in and out changes the depth */
      const a = angTo(p), r = Math.hypot(p.x - K.W / 2, p.y - K.H / 2); let da = a - P.a; da = ((da + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI; P.a = a;
      const w = cl(r / (Math.min(K.W, K.H) * .18), 0, 1); K.rot -= da * w * .85; K.rv = K.rv * .75 + (-da * w * .85 / dt) * .25;
      const rad = (dx * (p.x - K.W / 2) + dy * (p.y - K.H / 2)) / Math.max(30, r); K.zv += rad / Math.min(K.W, K.H) * .9; }
    if (P.held && P.moved > 26 && !opt('latch', 0)) { stopHold(P); }
    const z = zoneAt(p.x, p.y);   /* sliding across the zones plays each one you cross: a run */
    if (z.key !== P.z.key && now - P.nt > 65) { P.z = z; P.nt = now; playZone(z, cl(Math.hypot(P.vx, P.vy) / 1400, .45, 1.1)); if (now - (P.tapT || 0) > 120) { addTap(p.x, p.y, .45); P.tapT = now; } } }
  function stopHold(P) { if (P.riff) { MUS.riff(P.riff, def()); P.riff = null; } P.held = false; }
  function pup(p, id) { const P = K.pts[id]; delete K.pts[id]; if (!P || P.ign) return; if (Object.keys(K.pts).length < 2) K.pinch = null;
    if (P.held && !opt('latch', 0)) stopHold(P);
    const sp = Math.hypot(P.vx, P.vy), fresh = T() - P.lt < 80;
    if (fresh && sp > 900 && P.moved > 40) { /* a flick: the mirrors keep turning, and a run climbs out of it */
      const a = angTo(p), tx = -Math.sin(a), ty = Math.cos(a), tang = (P.vx * tx + P.vy * ty) / Math.max(60, Math.hypot(p.x - K.W / 2, p.y - K.H / 2));
      K.rv -= cl(tang, -14, 14) * .45; K.energy = Math.min(1.5, K.energy + .6); addTap(p.x, p.y, 1.2);
      if (live()) MUS.rise(P.z.d || 0, P.z.oct || 0, voices().mel, [0, 1, 2, 3, 4], def(), 'ksr'); }
    else addTap(p.x, p.y, .35); }
  function holdCheck() { const now = T();
    Object.values(K.pts).forEach(P => { if (P.ign || P.held || P.moved > 14 || now - P.t0 < 430) return; P.held = true; K.energy = Math.min(1.5, K.energy + .25);
      if (!live()) return; const z = P.z, lat = opt('latch', 0);
      if (lat) { const id = 'ksl' + z.key; MUS.riff(id, def(), holdSpec(z)); }
      else { P.riff = 'ksh' + P.id; if (MUS.riffOn(P.riff)) MUS.riff(P.riff, def()); MUS.riff(P.riff, def(), holdSpec(z)); } }); }
  function addTap(x, y, s) { K.taps.push({ x: (x - K.W / 2) / Math.min(K.W, K.H), y: (K.H / 2 - y) / Math.min(K.W, K.H), t: 0, s }); if (K.taps.length > 8) K.taps.shift(); K.energy = Math.min(1.5, K.energy + s * .12); }

  /* ---------------- the variation dial: a ring of the six looks, turned like the MindSpin wheel ---------------- */
  function iconsMake() { if (K.icons) return K.icons; const out = []; const gl = K.gl;
    if (!gl) { K.icons = VARS.map(() => ''); return K.icons; }
    const S = 120, fb = gl.createFramebuffer(), tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); texParams(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    const px = new Uint8Array(S * S * 4), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
    VARS.forEach((v, i) => { const pr = program(v.id); if (!pr) { out.push(''); return; } gl.viewport(0, 0, S, S); use(pr, { W: S, H: S, t: 40 + i * 7, mt: 40 + i * 7, rot: .4, z: v.inf ? .3 : .15, seg: v.seg, mix: 1, energy: .3, disp: 0, taps: [], heatOff: true });
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); x.putImageData(im, 0, 0); out.push(c.toDataURL('image/jpeg', .85)); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tx); K.icons = out; return out; }
  function dialOpen() { if (K.dial) return dialClose(); reveal(); const ic = iconsMake(), d = document.createElement('div'); d.id = 'ksdial'; K.dial = { el: d, a: -vi() * 60, drag: null, foc: vi() };
    d.innerHTML = `<div class="ksring">${VARS.map((v, i) => `<button data-v="${i}" style="--h:${v.hue}" aria-label="${esc(v.n)}">${ic[i] ? `<img src="${ic[i]}" alt="">` : `<i>${esc(v.n[0])}</i>`}</button>`).join('')}<div class="kshub"><b></b></div></div>`;
    G.el.appendChild(d); dialLay(); requestAnimationFrame(() => d.classList.add('on'));
    const ring = d.querySelector('.ksring'), ctr = () => { const r = ring.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
    d.addEventListener('pointerdown', e => { e.stopPropagation(); const c = ctr(), r = Math.hypot(e.clientX - c.x, e.clientY - c.y); if (r > 175) { K.dial.out = true; return; } K.dial.drag = { a0: Math.atan2(e.clientY - c.y, e.clientX - c.x), d0: K.dial.a, moved: 0, b: e.target.closest('[data-v]') }; try { d.setPointerCapture(e.pointerId); } catch (er) {} });
    d.addEventListener('pointermove', e => { const D = K.dial && K.dial.drag; if (!D) return; const c = ctr(); let da = Math.atan2(e.clientY - c.y, e.clientX - c.x) - D.a0; da = ((da + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      D.moved = Math.max(D.moved, Math.abs(da)); K.dial.a = D.d0 + da * 180 / Math.PI; dialLay(); const f = ((Math.round(-K.dial.a / 60) % 6) + 6) % 6; if (f !== K.dial.foc) { K.dial.foc = f; try { click(1); } catch (er) {} try { hap(); } catch (er) {} } });
    const end = e => { if (!K.dial) return; const D = K.dial.drag; K.dial.drag = null;
      if (K.dial.out && !D) { K.dial.out = false; return dialClose(); }
      if (D && D.moved < .05) { if (D.b) { setVar(+D.b.dataset.v); return dialClose(); } if (e.target.closest('.kshub')) return dialClose(); }
      K.dial.a = -K.dial.foc * 60; dialLay(); setVar(K.dial.foc); };
    d.addEventListener('pointerup', end); d.addEventListener('pointercancel', end); }
  function dialLay() { const D = K.dial; if (!D) return; D.el.querySelectorAll('[data-v]').forEach((b, i) => { const a = (D.a + i * 60 - 90) * Math.PI / 180; b.style.transform = `translate(${Math.cos(a) * 118}px,${Math.sin(a) * 118}px)`; b.classList.toggle('on', i === D.foc); });
    const hb = D.el.querySelector('.kshub b'); if (hb) hb.textContent = VARS[D.foc].n; }
  function dialClose() { const D = K.dial; if (!D) return; K.dial = null; D.el.classList.remove('on'); setTimeout(() => D.el.remove(), 260); K.idle = 0; K.act = T(); }
  function setVar(i) { i = cl(i | 0, 0, VARS.length - 1); if (i === vi() && K.pend < 0) return; store.set('ks_var', i); K.pend = i; preload(); try { MUS.ui(); } catch (e) {} }
  function preload() { try { const vc = voices(); [vc.mel, vc.bass, vc.ch].forEach(n => { if (SAMPLES.has(n)) SAMPLES.load(n); }); } catch (e) {} }

  /* ---------------- drawing ---------------- */
  function use(pr, o) { const gl = K.gl, u = pr.u; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.uRes, o.W, o.H); gl.uniform1f(u.uT, o.t % 3600); gl.uniform1f(u.uMT, o.mt % 3600); gl.uniform1f(u.uRot, o.rot); gl.uniform1f(u.uZoom, o.z); gl.uniform1f(u.uSeg, o.seg);
    gl.uniform1f(u.uEnergy, Math.min(1, o.energy)); gl.uniform1f(u.uAudio, o.audio || 0); gl.uniform1f(u.uMix, o.mix); gl.uniform1f(u.uPx, 1 / Math.min(o.W, o.H)); gl.uniform1f(u.uDisp, o.disp);
    gl.uniform2f(u.uTilt, o.tx || 0, o.ty || 0); gl.uniform2f(u.uHT, 1.5 / (K.heat ? K.heat.width : 72), 1.5 / (K.heat ? K.heat.height : 150));
    const tp = new Float32Array(32); (o.taps || []).forEach((t, i) => { tp.set([t.x, t.y, t.t, t.s], i * 4); }); gl.uniform4fv(u.uTap, tp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, K.htex); if (!o.heatOff) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, K.heat); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); K.heatDirty = true; }
    gl.uniform1i(u.uHeat, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.uniform1i(u.uPrev, 1); }
  function render() { const gl = K.gl; if (!gl || K.lost) return; if (K.shown == null) K.shown = vi(); const v = VARS[K.shown];
    const pr = program(v.id); if (!pr) return; gl.viewport(0, 0, K.cv.width, K.cv.height);
    use(pr, { W: K.cv.width, H: K.cv.height, t: K.t, mt: K.mt, rot: K.rot, z: v.inf ? (K.z % 16 + 16) % 16 : K.z, seg: v.seg, mix: K.mix < 1 ? K.mix * K.mix * (3 - 2 * K.mix) : 1, energy: K.energy, audio: K.audio, disp: v.disp, taps: K.taps, tx: K.tilt ? K.tilt[0] : 0, ty: K.tilt ? K.tilt[1] : 0 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (K.pend >= 0) { /* a new look: keep this picture, and let the new one grow out of it from the middle */
      if (K.prevW !== K.cv.width || K.prevH !== K.cv.height) { gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, K.cv.width, K.cv.height, 0, gl.RGB, gl.UNSIGNED_BYTE, null); K.prevW = K.cv.width; K.prevH = K.cv.height; }
      gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, K.cv.width, K.cv.height);
      K.shown = K.pend; K.pend = -1; K.mix = 0; if (!VARS[K.shown].inf) K.z = 0; program(VARS[K.shown].id); } }
  function flat(c) { /* no WebGL: a simpler mirrored picture drawn in 2D, so the toy still works */ const x = K.c2; if (!x) return; const W = K.cv.width, H = K.cv.height, v = V(), n = v.seg * 2;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2);
    for (let i = 0; i < n; i++) { x.save(); x.rotate(K.rot + i * Math.PI * 2 / n); if (i % 2) x.scale(1, -1);
      for (let j = 0; j < 5; j++) { const r = (60 + j * 55 + 30 * Math.sin(K.t * .5 + j)) * Math.min(W, H) / 800; x.beginPath(); x.arc(r, r * .3, 18 + j * 6, 0, Math.PI * 2); x.fillStyle = `hsla(${(K.t * 20 + j * 50 + vi() * 60) % 360},80%,60%,.5)`; x.fill(); }
      x.restore(); } }
  /* the hidden zones, shown faintly only when the player asks for them in the music panel */
  function zonesDraw(c) { if (!opt('zones', 0)) return; const W = K.W, H = K.H, e = EDGE(), top = H * .12, m = Math.min(W, H);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.setLineDash([4, 6]);
    [[0, 7], [W - e, 6]].forEach(([x0, n], s) => { c.strokeRect(x0 + .5, top, e - 1, H - top); for (let k = 1; k < n; k++) { const y = H - k * (H - top) / n; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + e, y); c.stroke(); } });
    c.beginPath(); c.arc(W / 2, H / 2, m * .13, 0, Math.PI * 2); c.stroke(); c.beginPath(); c.arc(W / 2, H / 2, m * .3, 0, Math.PI * 2); c.stroke();
    for (let s = 0; s < 8; s++) { const a = -Math.PI / 2 + s * Math.PI / 4; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * m * .13, H / 2 + Math.sin(a) * m * .13); c.lineTo(W / 2 + Math.cos(a) * m * .62, H / 2 + Math.sin(a) * m * .62); c.stroke(); }
    c.restore(); }

  /* ---------------- sound into light: the picture breathes with what's playing ---------------- */
  function audioTap() { if (K.an || !AC || !OUT) return; try { K.an = AC.createAnalyser(); K.an.fftSize = 64; K.an.smoothingTimeConstant = .6; OUT.connect(K.an); K.anBuf = new Uint8Array(K.an.frequencyBinCount); } catch (e) { K.an = null; } }
  function audioLevel() { if (!K.an) { if (AC && live()) audioTap(); return 0; } K.an.getByteFrequencyData(K.anBuf); let s = 0; for (let i = 1; i < 12; i++) s += K.anBuf[i]; return s / (11 * 255); }

  /* ---------------- the top bar: Home stays as a faint mini wheel; the rest fades away while you play ---------------- */
  function barButtons() { const mw = G.el.querySelector('#gxmw'); if (!mw || mw.querySelector('#ksv')) return;
    const b = document.createElement('button'); b.id = 'ksv'; b.setAttribute('aria-label', 'Kaleidoscope looks'); b.innerHTML = '<i></i>'; b.onclick = e => { e.stopPropagation(); dialOpen(); };
    const k = document.createElement('button'); k.id = 'kskb'; k.setAttribute('aria-label', 'Lay a keyboard over the picture'); k.innerHTML = '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7 14h10"/></svg>'; k.onclick = e => { e.stopPropagation(); keyboard(true); };
    const s = document.createElement('button'); s.id = 'ksst'; s.setAttribute('aria-label', 'Sounds and settings'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.4"/><circle cx="12" cy="15" r="2.4"/><circle cx="19" cy="7" r="2.4"/></svg>'; s.onclick = e => { e.stopPropagation(); reveal(); MUS.sheet(); };
    mw.insertBefore(k, mw.firstChild); mw.appendChild(s); mw.appendChild(b); barSync(); }
  function barRemove() { ['ksv', 'kskb', 'ksst'].forEach(id => { const x = G.el && G.el.querySelector('#' + id); if (x) x.remove(); }); }
  function barSync() { const v = G.el && G.el.querySelector('#ksv'); if (v) v.style.setProperty('--h', V().hue); const k = G.el && G.el.querySelector('#kskb'); if (k) k.hidden = !!(STAGE.active()); }
  function keyboard(on) { reveal(); store.set('ks_kb', !!on); if (on) { store.set('jam_slide', false); store.set('jam_kscope', true); if (!STAGE.active()) STAGE.start(g); } else { store.set('jam_kscope', false); STAGE.stop(); G.jamStage = null; } barSync(); MUS.ui(); }

  /* ---------------- the music panel's rows: the hidden notes are set up here, then the panel closes and nothing shows ---------------- */
  const ROWS = [
    { k: 'edges', title: 'Edges of the screen', items: ['Bass left · chords right', 'Chords left · bass right', 'Melody everywhere'] },
    { k: 'latch', title: 'Holding still', items: ['Plays while you hold', 'Locks on (hold again to stop)'] },
    { k: 'zones', title: 'Hidden notes', items: ['Stay hidden', 'Show where they are'] },
    { k: 'kb', title: 'Keyboard', items: ['Off', 'Over the picture'] },
    { k: 'quiet', title: 'Silent play', items: ['Off: with sound', 'On: just the picture'] },
    { k: 'mixo', title: 'Music from other apps', items: ['Pause it', 'Keep it playing'] },
    { k: 'tilt', title: 'Tilt the phone', items: ['Off', 'Gently moves the mirrors'] }];
  function rowSel(k) { if (k === 'kb') return STAGE.active() ? 1 : 0; if (k === 'quiet') return live() ? 0 : 1; return opt(k, 0) | 0; }
  function rowSet(k, i) {
    if (k === 'kb') return keyboard(!!i);
    if (k === 'quiet') { if (i) { MUS.setOn(false); } else { MUS.setOn(true); audioInit(); } return; }
    store.set('ks_' + k, i);
    if (k === 'latch' && !i) stopLatched();
    if (k === 'mixo') ambient(!!i);
    if (k === 'tilt' && i) { try { motionAsk(okk => { if (okk) { recenter(); } else store.set('ks_tilt', 0); try { MUS.sheet(); } catch (e) {} }); } catch (e) {} } }
  function stopLatched() { ['L', 'R'].forEach(s => { for (let k = 0; k < 7; k++) { const id = 'ksl' + s + k; if (MUS.riffOn(id)) MUS.riff(id, def()); } }); ['C'].concat([...Array(8)].flatMap((_, s) => ['i' + s, 'o' + s])).forEach(z => { const id = 'ksl' + z; if (MUS.riffOn(id)) MUS.riff(id, def()); }); }
  function ambient(on) { window.MS_AMBIENT = !!on; try { if (navigator.audioSession) navigator.audioSession.type = on ? 'ambient' : 'playback'; } catch (e) {} }

  /* ---------------- the game object the host runs ---------------- */
  const g = { id: 'kscope', n: 'Kaleidoscope', hue: '#c9a7ff', ic: 'gkscope', line: 'The whole screen is a kaleidoscope you play: touch, drag, circle and flick. Six looks.', tag: 'A kaleidoscope you play with your fingers.',
    how: { touch: '', motion: '' }, best: { fmt: () => '', better: () => false }, touchOnly: true, wide: true, offWheel: true, music: 'always', multi: true, lazyAudio: true, bare: true, frameOpt: { noScore: true },
    looks: VARS, look: vi, setLook: setVar };
  g.sounds = () => SOUNDS().map(p => p.n); g.sound = sndI; g.setSound = i => { store.set(sndKey(), i | 0); preload(); };
  g.preview = () => { if (!live()) MUS.setOn(true); const vc = voices(); MUS.rise(0, 0, vc.mel, [0, 1, 2, 4, 3, 5], def(), 'pv'); setTimeout(() => { try { MUS.chord(0, def(), vc.ch, null, true, -1); } catch (e) {} }, 700); };
  g.panelRows = () => ROWS.map(r => ({ title: r.title, items: r.items, sel: rowSel(r.k), set: i => rowSet(r.k, i) }));
  g.start = () => { if (K.open) return; K.open = true; G.el.classList.add('ks'); glInit(); resize();
    K.pmOn = MUS.M.on; MUS.M.on = store.get('ks_on', true) !== false;   /* the kaleidoscope keeps its own sound on/off, so silent play here never mutes the games */
    if (opt('mixo', 0)) ambient(true);
    K.shown = vi(); Object.assign(K, { t: 20 + Math.random() * 60, mt: 0, rot: 0, rv: .06, z: 0, zv: 0, energy: .4, act: performance.now(), taps: [], pts: {}, pinch: null, mix: 0, pend: -1, idle: 0, bare: false, audio: 0, fts: [], q: K.q || .8 });
    if (K.gl) { const pr = program(V().id); if (!pr) { K.flat = true; } } barButtons(); preload();
    if (store.get('ks_kb', false)) setTimeout(() => { if (K.open && !STAGE.active()) { store.set('jam_kscope', true); STAGE.start(g); barSync(); MUS.ui(); } }, 0); else store.set('jam_kscope', false); };
  g.stop = () => { if (!K.open) return; K.open = false; dialClose(); stopLatched(); Object.values(K.pts).forEach(P => P && P.riff && MUS.riff(P.riff, def())); K.pts = {};
    store.set('ks_on', MUS.M.on); MUS.M.on = K.pmOn == null ? MUS.M.on : K.pmOn; store.set('mus_on', MUS.M.on);
    try { if (K.an) { OUT.disconnect(K.an); } } catch (e) {} K.an = null; ambient(false); window.MS_AMBIENT = false;
    barRemove(); glFree(); K.icons = null; G.el.classList.remove('ks', 'ksidle'); K.bare = false; store.set('jam_kscope', false); };
  g.lay = () => { resize(); };
  g.down = p => { K.prim = G.ptr; pdown(p, K.prim); }; g.move = p => pmove(p, K.prim); g.up = p => pup(p, K.prim);
  g.down2 = (p, id) => pdown(p, id); g.move2 = (p, id) => pmove(p, id); g.up2 = (p, id) => pup(p, id);
  g.canSwitch = () => true;
  g.step = dt => { K.t += dt; holdCheck();
    const v = V(), anyTouch = Object.values(K.pts).some(P => !P.ign);
    K.rot += K.rv * dt; const base = .045 * (v.id === 'mech' ? 0 : 1); K.rv += (base * Math.sign(K.rv || 1) - K.rv) * (1 - Math.exp(-dt * (anyTouch ? .2 : .55)));   /* flicks glide and slow down like a real bearing, settling to a slow drift */
    if (v.inf) { K.z += (v.zs * (1 + K.energy * 1.5) + K.zv) * dt; } else { K.z += K.zv * dt; K.z += (.22 * Math.sin(K.t * .11) - K.z) * dt * .08; K.z = cl(K.z, -1.2, 1.6); }   /* the looks that go on forever keep travelling in; the others breathe */
    K.zv *= Math.exp(-dt * 1.6); K.energy += ((anyTouch ? .55 : .12) + Math.min(.6, Math.abs(K.rv) * .08) - K.energy) * (1 - Math.exp(-dt * 1.2));
    K.mt += dt * (.35 + K.energy * 2.4 + Math.abs(K.rv) * .25);   /* the watch movement: idles slowly, runs when you play with it */
    K.taps.forEach(t => { t.t += dt; }); K.taps = K.taps.filter(t => t.t < 2.6);
    if (K.mix < 1) K.mix = Math.min(1, K.mix + dt / 1.1);
    const lv = live() ? audioLevel() : 0; K.audio += (lv - K.audio) * .25;
    K.tilt = opt('tilt', 0) && MO.seen ? [MO.tx * .6, -MO.ty * .6] : null; if (K.tilt) K.rv += MO.tx * dt * .25;
    if (anyTouch || K.dial || MUS.M.sheet) { K.idle = 0; K.act = T(); if (MUS.M.sheet) setBare(false); } else { K.idle = (T() - (K.act || T())) / 1000; if (K.idle > 3.2) setBare(true); }   /* by the clock, not by frames, so a busy phone fades on time */
    Object.keys(K.zflash).forEach(k => { K.zflash[k] -= dt * 3; if (K.zflash[k] <= 0) delete K.zflash[k]; }); barSync(); };
  g.draw = c => { if (!K.cv) return; const now = performance.now(), dt = K.lastDraw ? Math.min(.05, (now - K.lastDraw) / 1000) : .016; K.lastDraw = now;
    /* battery: full rate while it's being played or moving; a calm picture left alone draws every other frame */
    const calm = K.idle > 8 && Math.abs(K.rv) < .2 && K.mix >= 1 && !Object.keys(K.pts).length; K.skip = calm ? (K.skip + 1) % 2 : 0;
    heatStep(dt);
    if (!K.skip) { if (K.flat) flat(c); else render(); adapt(dt); }
    zonesDraw(c); };
  /* quality follows the phone: if frames run slow the picture renders at a lower resolution, and climbs back when there is room */
  function adapt(dt) { const f = K.fts; f.push(dt); if (f.length < 45) return; const avg = f.reduce((a, b) => a + b, 0) / f.length; K.fts = [];
    if (avg > .024 && K.q > .42) { K.q = Math.max(.42, K.q * .84); resize(); } else if (avg < .0175 && K.q < 1) { K.q = Math.min(1, K.q * 1.08); resize(); } }
  g.test = { grab: () => { if (!K.gl) return []; render(); const gl = K.gl, w = K.cv.width, h = K.cv.height, out = [], b = new Uint8Array(4); for (let y = 0; y < 24; y++) for (let x = 0; x < 12; x++) { gl.readPixels(Math.floor((x + .5) / 12 * w), Math.floor((y + .5) / 24 * h), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); out.push(b[0], b[1], b[2], 255); } return out; }, K, VARS, zoneAt, setVar, dialOpen, dialClose, keyboard, iconsMake, rows: () => g.panelRows() };
  return g;
})();
