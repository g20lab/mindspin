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
   everywhere else. Each look is picked on the MindSpin wheel (FidgetSpin › Kaleidoscopes › look, device/spinnav.js) and
   Home goes straight back there; it is not on the home wheel's game shelves. */
const kscope = (() => {
  const VARS = [
    { id: 'crystal', n: 'Crystalline', seg: 6, hue: '#7fd3ff', snd: 'Harp', disp: .07, inf: 0, zs: 0 },
    { id: 'liquid', n: 'Liquid Prism', seg: 8, hue: '#ff9bd2', snd: 'Cello', disp: .2, inf: 0, zs: 0 },
    { id: 'cosmic', n: 'Cosmic', seg: 6, hue: '#9d8cff', snd: 'Orchestra', disp: -.1, inf: 1, zs: .045 },
    { id: 'neon', n: 'Infinite Neon', seg: 8, hue: '#3ef3ff', snd: 'Electric piano', disp: .05, inf: 1, zs: .09 },
    { id: 'mech', n: 'Mechanical', seg: 6, hue: '#e8c07d', snd: 'Marimba', disp: .025, inf: 1, zs: .035 },
    { id: 'organic', n: 'Organic', seg: 8, hue: '#ff8fa3', snd: 'Nylon guitar', disp: .06, inf: 0, zs: 0, ring: 1, zx: 2.6 },
    /* the collection (founder, 18 Dec 2026): always appended, never inserted, so saved picks keep pointing at the same look.
       ring: 0 the bright ones (outer ring of the wheel), 1 the calm ones (inner ring).
       zx: how far out the look can be zoomed (default 1.6): the looks with a world around them (18 Dec 2026) go further */
    { id: 'bloom', n: 'Crystal Bloom', seg: 6, hue: '#bfe8ff', snd: 'Grand piano', disp: .12, inf: 0, zs: 0, zx: 2.7 },
    { id: 'orrery', n: 'Orrery', seg: 6, hue: '#ffcf7a', snd: 'Brass', disp: .04, inf: 0, zs: 0, ring: 1, zx: 2.6 },
    { id: 'sacred', n: 'Sacred Geometry', seg: 6, hue: '#ffc46b', snd: 'Organ', disp: .03, inf: 0, zs: 0, ring: 1, zx: 2.3 },
    { id: 'lotus', n: 'Electric Lotus', seg: 8, hue: '#b98cff', snd: 'Koto', disp: .08, inf: 0, zs: 0, ring: 1, zx: 2.2 },
    { id: 'aurora', n: 'Aurora', seg: 5, hue: '#5dffa8', snd: 'Strings', disp: .1, inf: 0, zs: 0, ring: 1, zx: 2.4 },
    { id: 'glass', n: 'Cathedral Glass', seg: 8, hue: '#ff6a5c', snd: 'Choir', disp: .03, inf: 0, zs: 0, zx: 2.6 },
    { id: 'abyss', n: 'Abyss', seg: 5, hue: '#3fe0ff', snd: 'Cello', disp: .1, inf: 0, zs: 0, ring: 1, zx: 2.5 },
    { id: 'ocean', n: 'Ocean', seg: 6, hue: '#2fc6d8', snd: 'Acoustic guitar', disp: .15, inf: 0, zs: 0, ring: 1 },
    { id: 'fractal', n: 'Fractal Infinity', seg: 6, hue: '#ff9b5c', snd: 'Clarinet', disp: .05, inf: 1, zs: .05, ring: 1 },
    { id: 'tunnel', n: 'Prism Tunnel', seg: 6, hue: '#e0f4ff', snd: 'Desert oud', disp: .06, inf: 1, zs: .08 },
    { id: 'velvet', n: 'Velvet Waves', seg: 6, hue: '#e6a0d8', snd: 'Saxophone', disp: .2, inf: 0, zs: 0, ring: 1 },
    { id: 'symphony', n: 'Chromatic Symphony', seg: 8, hue: '#ff7ae0', snd: 'Orchestra', disp: .07, inf: 0, zs: 0 },
    /* the Instrument editions (founder, 18 Dec 2026): the same engine, mirrors, touch, music and zoom, with the founder's
       artwork in the object chamber, the way a real kaleidoscope mirrors what's inside it, and each its own instrument's sound.
       Always after the eighteen looks above, so saved picks keep pointing at the same look. fam: 'inst' puts them on the wheel
       under FidgetSpin › Instruments (not Kaleidoscopes). art: the picture (power-of-two sizes, so it mip-maps sharply when
       zoomed out; files and credits in xp/instruments/); artA: its original width / height; tint: the metal of the frames;
       vc: the edition's own voices (melody, bass, chords; mo/bo shift them by octaves); perc: a percussion edition's eight
       drums instead. zn: how far in it can be zoomed (into the formation inside the heart of the picture) */
    ...[
      ['piano', 'Piano', 4, '#e9d6b0', '1.,.8,.5', 1086 / 1448, { mel: 'piano', bass: 'piano', ch: 'piano' }, 'Grand piano'],
      ['synth', 'Synthesizer', 4, '#ff5fd1', '.8,.85,1.', 252 / 380, { mel: 'xs_mag', bass: 'xs_sub', ch: 'xs_pad' }, 'Analogue synth'],
      ['aguitar', 'Acoustic guitar', 4, '#f0a04a', '1.,.76,.42', 1, { mel: 'guitar', bass: 'guitar', ch: 'guitar', bo: 1 }, 'Acoustic guitar'],
      ['eguitar', 'Electric guitar', 4, '#8a7bff', '.82,.86,1.', 1, { mel: 'eg_amp', bass: 'eg_bass', ch: 'eg_amp' }, 'Electric guitar'],
      ['bass', 'Bass guitar', 4, '#3ad1ff', '.85,.9,1.', 252 / 380, { mel: 'eg_bass', bass: 'eg_bass', ch: 'eg_amp', mo: -1 }, 'Bass guitar'],
      ['violin', 'Violin', 4, '#ff7a3a', '1.,.72,.4', 1, { mel: 'violin', bass: 'cello', ch: 'strings' }, 'Violin'],
      ['cello', 'Cello', 4, '#d9692c', '1.,.7,.4', 252 / 380, { mel: 'cello', bass: 'cbass', ch: 'cello', mo: -1 }, 'Cello'],
      ['harp', 'Harp', 4, '#c9b6ff', '1.,.86,.6', 1, { mel: 'harp', bass: 'harp', ch: 'harp' }, 'Harp'],
      ['flute', 'Flute', 4, '#7fd6ff', '.86,.93,1.', 1, { mel: 'flute', bass: 'bassoon', ch: 'flute' }, 'Flute'],
      ['clarinet', 'Clarinet', 4, '#b48cff', '.88,.9,1.', 252 / 380, { mel: 'clarinet', bass: 'bassoon', ch: 'clarinet' }, 'Clarinet'],
      ['brass', 'Brass & Saxophones', 4, '#f2b544', '1.,.74,.36', 941 / 1672, { mel: 'sax', bass: 'trombone', ch: 'brass' }, 'Saxophone'],
      ['trumpet', 'Trumpet', 4, '#ffc44d', '1.,.76,.38', 252 / 380, { mel: 'trumpet', bass: 'trombone', ch: 'trumpet' }, 'Trumpet'],
      ['horn', 'French horn', 4, '#e8a23c', '1.,.74,.36', 252 / 380, { mel: 'brass', bass: 'tuba', ch: 'brass' }, 'French horn'],
      ['trombone', 'Trombone', 4, '#f0b040', '1.,.75,.38', 252 / 380, { mel: 'trombone', bass: 'tuba', ch: 'trombone', mo: -1 }, 'Trombone'],
      ['drums', 'Drums', 4, '#ff5a4a', '.9,.88,.85', 1, null, 'Drum kit', ['akick', 'tom', 'asnare', 'tom', 'chh', 'open', 'ride', 'crash']],
      ['congas', 'Congas', 4, '#e89a4a', '1.,.76,.42', 252 / 380, null, 'Congas', ['tumba', 'congaO', 'congaS', 'conga', 'bongoL', 'bongoH', 'bongo', 'shaker']],
      ['marimba', 'Marimba', 4, '#ffb24a', '1.,.78,.45', 252 / 380, { mel: 'marim', bass: 'marim', ch: 'marim' }, 'Marimba'],
      ['eperc', 'Electronic percussion', 4, '#ff6ad5', '.8,.85,1.', 252 / 380, null, 'Electronic kit', ['k808', 'snap', 'clap', 'chh', 'open', 'cow', 'rim', 'tk']]
    ].map(([id, n, seg, hue, tint, artA, vc, snd, perc]) => ({ id, n, seg, hue, tint, snd, vc, perc, fam: 'inst', disp: .035, inf: 0, zs: 0, zx: 1.9, zn: -1.8, art: 'xp/instruments/k-' + id + '.jpg', artA }))];
  const vi = () => Math.max(0, Math.min(VARS.length - 1, store.get('ks_var', 0) | 0)), V = () => VARS[vi()];

  /* ---------------- the shaders: one shared frame (fold, touch field, ripples, transitions), one scene per look ---------------- */
  const HEAD = `precision highp float;
uniform vec2 uRes;uniform float uT,uMT,uRot,uZoom,uSeg,uEnergy,uAudio,uMix,uPx,uDisp;uniform vec2 uTilt,uHT;
uniform sampler2D uHeat,uPrev,uArt;uniform vec2 uArtA;uniform vec4 uTap[8];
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
/* ---- expanding worlds (founder, 18 Dec 2026): at the home zoom every look is exactly as it was; zooming out past it reveals
   the world around it, in that look's own way. These helpers map a screen point to the piece of the world that owns it and
   return the point folded by that piece's own mirrors, in the units the look already draws in. They also set gW (the point
   in world units), gK (the piece's size, 1 = the original), gI (its id) and gD (0 = the original, more = further out). ---- */
vec2 gW;vec2 gI;float gK;float gD;
vec2 wf(vec2 L,float dir,float off){return kfold(rot(uRot*dir+off)*L,uSeg);}
vec2 Whex(vec2 p,float zf,float D){gW=p*zf;vec2 s=vec2(D,D*1.7320508);vec2 a=floor(gW/s+.5)*s;vec2 b=floor((gW-s*.5)/s+.5)*s+s*.5;vec2 c=dot(gW-a,gW-a)<dot(gW-b,gW-b)?a:b;
 gI=floor(vec2(c.x/(D*.5),c.y/(D*.8660254))+.5);gK=1.;gD=length(c)/D;if(gD<.5)return wf(gW,1.,0.);return wf(gW-c,mod(gI.y,2.)<.5?-1.:1.,h21(gI)*TAU);}
vec2 Wfield(vec2 p,float zf,float D,float jit,float k0,float k1,float drift){gW=p*zf;vec2 b=floor(gW/D+.5);float best=1e9;vec2 bc=vec2(0.);float Lm=max(2.6,D*.85);gK=1.;gI=vec2(0.);
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 id=b+vec2(float(i),float(j));float home=step(dot(id,id),.5);
  vec2 c=(id+(h22(id+.37)-.5)*jit)*D;c.y+=sin(uT*.05*drift+h21(id+1.7)*TAU)*drift*.16*D;float lc=length(c);if(lc<Lm)c*=Lm/max(lc,1e-3);c*=1.-home;
  float k=mix(mix(k0,k1,h21(id+4.1)),1.,home);float d=length(gW-c)/k;if(d<best){best=d;bc=c;gK=k;gI=id;}}
 gD=length(gI);if(gD<.5)return wf(gW,1.,0.);return wf((gW-bc)/gK,mod(gI.x+gI.y,2.)<.5?1.:-1.,h21(gI+2.3)*TAU);}
vec2 Wrose(vec2 p,float zf,float R1,float n,float k1){gW=p*zf;float r=length(gW);gK=1.;gI=vec2(0.);gD=0.;if(r<R1*.62)return wf(gW,1.,0.);
 float i=max(1.,floor(log2(r/R1)+.5)+1.);float Ri=R1*exp2(i-1.),N=n*exp2(i-1.);float a=atan(gW.y,gW.x),sc=TAU/N,off=mod(i+1.,2.)*sc*.5;float j=floor((a-off)/sc+.5);float ac=j*sc+off;
 vec2 c=vec2(cos(ac),sin(ac))*Ri;gK=k1;gI=vec2(i,j);gD=i;return wf((gW-c)/gK,mod(i,2.)<.5?1.:-1.,i*.9);}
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
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);q=Wfield(p,zf,2.3,.42,.4,.72,0.)/(1.+h*.22);float px=uPx*zf/gK;float vr=step(.5,gD)*h21(gI+9.1);
 float bloom=.86+.14*sin(t*.23)+uEnergy*.12;float w=PI/uSeg;
 vec3 bg=vec3(.02,.05,.035)+vec3(.05,.16,.08)*fbm3(p*2.+t*.02);
 for(int i=0;i<5;i++){vec2 c=vec2(h21(vec2(float(i),3.)),h21(vec2(float(i),9.)))*2.-1.;c.y*=1.6;float d=length(p-c+vec2(sin(t*.1+float(i)),cos(t*.07+float(i)))*.1);bg+=vec3(.25,.4,.2)*smoothstep(.32,.1,d)*.12;}
 vec4 o=vec4(bg,0.);
 float lr=length(q),la=atan(q.y,q.x);float lu=(la-w)/w;float leafR=1.15*bloom*pow(max(0.,cos(lu*PI*.5)),.8);float leaf=smoothstep(px*2.,-px*2.,lr-leafR)*smoothstep(.55,.7,lr);
 float rib=1.-smoothstep(0.,.012,abs(la-w)*lr);float side=1.-smoothstep(0.,.08,abs(fract(lr*9.-abs(lu)*2.)-.5));vec3 lc=mix(vec3(.05,.3,.1),vec3(.25,.55,.18),smoothstep(.6,1.2,lr))*(.8+.2*side)+rib*.12;
 o=ov(o,vec4(lc,leaf));
 vec2 ec=vec2(cos(w*.5),sin(w*.5))*.92*bloom;float ed=length(q-ec);float eye=smoothstep(.12,.11,ed);vec3 ecol=ed<.03?vec3(.02):ed<.06?vec3(.1,.35,.95):ed<.09?vec3(.02,.02,.05):vec3(1.,.55,.1);o=ov(o,vec4(ecol*(.8+.3*smoothstep(.12,0.,ed)),eye*smoothstep(.5,.8,lr)));
 vec3 P0=pal(t*.01+vr*.6,vec3(.6,.25,.4),vec3(.35,.2,.25),vec3(1.),vec3(.0,.1,.2));
 o=ov(o,petals(q,.95,0.,vec3(.45,.05,.25),vec3(.95,.35,.55)*P0*1.6,bloom,px));
 o=ov(o,petals(q,.74,w,vec3(.6,.12,.3),vec3(1.,.55,.45),bloom*(.95+.05*sin(t*.3)),px));
 o=ov(o,petals(q,.55,0.,vec3(.35,.08,.45),vec3(.85,.5,.95),bloom,px));
 o=ov(o,petals(q,.36,w,vec3(.9,.45,.4),vec3(1.,.9,.75),bloom*(.9+.1*sin(t*.4+1.)),px));
 float cr=length(q);vec2 sg=vec2(cr*40.,atan(q.y,q.x)*6.);float st=smoothstep(.35,.0,length(fract(sg)-.5))*step(cr,.15);
 o=ov(o,vec4(mix(vec3(.75,.45,.05),vec3(1.,.85,.3),st),smoothstep(.16,.15,cr)));
 vec3 col=o.rgb;col*=.8+.35*smoothstep(1.4,0.,length(p))+uEnergy*.2;
 col+=vec3(1.,.82,.4)*pow(noise(p*60.+t*2.),10.)*h*5.+vec3(1.,.7,.75)*h*.45+vec3(1.,.9,.95)*rip*1.1;return col;}`,
    /* Crystal Bloom: layered flowers of cut glass; the light behind them splits into its colours through every facet; the music opens the flower */
    bloom: `
vec3 bgl(vec2 p){float t=uT;vec3 c=spec(dot(p,vec2(.55,.35))*.9+sin(p.y*2.6+t*.13)*.35+t*.025)*.3;
 c+=vec3(1.,.96,.9)*pow(max(0.,sin(p.x*2.3-p.y*1.7+t*.21)),18.)*.9;c+=vec3(.8,.9,1.)*pow(max(0.,sin(-p.x*1.6+p.y*3.1-t*.17+1.)),24.)*.6;return c;}
vec4 shard(vec2 x,vec2 p,float R,float off,float s,float px,float lay){float r=length(x),a=atan(x.y,x.x);float u=(a-off)/s;if(abs(u)>1.)return vec4(0.);
 float sh=R*(1.-abs(u)*.82);float d=r-sh;float al=smoothstep(px*2.,-px*2.,d)*smoothstep(R*.08,R*.2,r);if(al<=0.)return vec4(0.);
 float hi=step(.55,r/sh);vec2 nn=vec2(sign(u)*(.45+.25*hi),(hi-.5)*.9);vec3 n=normalize(vec3(rot(a)*nn,1.));
 float k=.06+.05*lay;vec3 g=vec3(bgl(p+n.xy*k).r,bgl(p+n.xy*k*1.35).g,bgl(p+n.xy*k*1.7).b);
 vec3 L=normalize(vec3(cos(uT*.23),sin(uT*.19),.8));float sp=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),40.);
 float edge=min(abs(d),min(abs(u)*r*s,abs(r-sh*.55)));float eg=smoothstep(px*3.+.002,0.,edge);
 vec3 tint=mix(vec3(.75,.9,1.),spec(lay*.21+uT*.01),.3);
 vec3 col=g*tint*1.3+tint*.06+vec3(1.)*sp*1.3+spec(r*2.+lay*.3+uT*.05)*eg*.7+vec3(1.)*eg*.25;return vec4(col,al*.92);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float zf=exp2(uZoom);float s=PI/uSeg;vec2 qw=Wrose(p,zf,2.6,6.,.62);float px=uPx*zf/gK;
 float open=.88+.1*sin(uT*.21)+uAudio*.12+h*.15;vec2 x=qw/open;
 vec4 o=vec4(vec3(.006,.01,.025)+bgl(p*.7)*.18,0.);
 for(int i=0;i<4;i++){float fi=float(i);vec4 sd=shard(rot(sin(uT*.05+fi)*.04)*x,p,1.15-fi*.25,mod(fi,2.)*s,s,px,fi);o.rgb=mix(o.rgb*(1.-sd.a*.3),sd.rgb,sd.a);}
 vec3 col=o.rgb;float c=length(x);col+=spec(uT*.05+c*4.)*smoothstep(.12,0.,c)*1.2+vec3(1.)*exp(-c*30.)*.8;
 float rr=length(gW);if(rr>1.61){float ri=2.6*exp2(floor(log2(rr/2.6)+.5));float dl=abs(rr-ri)/zf;col+=(spec(rr*.25+uT*.04)*exp(-dl*70.)*.35+vec3(1.)*smoothstep(uPx*1.5,0.,dl)*.18)*smoothstep(.2,.8,uZoom)*(1.-o.a*.8);}
 col+=spec(h*2.+uT*.1)*h*.9+spec(length(p)*3.-uT*.4)*rip*1.4;col*=1.+uEnergy*.25;return col;}`,
    /* Orrery: celestial geometry. Gold orbit rings with ticked dials, planets and moons that really go round a burning sun,
       tilted armillary rings and a field of stars that brighten under a finger; the music makes the orbits glow */
    orrery: `
vec3 sphere(vec2 d,float R,vec3 c,vec2 sd){float r=length(d)/R;if(r>1.)return vec3(0.);float z=sqrt(1.-r*r);vec3 n=vec3(d/R,z);float l=max(0.,dot(n,normalize(vec3(sd,.35))));return c*(.05+l*1.3)+vec3(1.)*pow(l,30.)*.5;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float zf=exp2(uZoom);vec2 x=Whex(p,zf,2.9)*1.05;float t=uT+step(.5,gD)*h21(gI+3.3)*60.;float r=length(x),a=atan(x.y,x.x);float px=uPx*zf;
 vec3 col=vec3(.008,.01,.028)+vec3(.06,.03,.1)*fbm3(p*1.6+uT*.01)+vec3(.02,.05,.09)*fbm3(p*3.-uT*.01);
 vec2 g=p*34.;vec2 c=floor(g);float hs=h21(c);vec2 o=h22(c)*.6+.2;float sd=length(fract(g)-o);col+=vec3(.75,.82,1.)*step(.93,hs)*exp(-sd*sd*500.)*(.5+.5*sin(uT*2.+hs*50.))*(1.+h*4.);
 vec3 gold=vec3(1.,.78,.42);
 for(int i=0;i<6;i++){float fi=float(i);float R=.17+fi*.155;float d=abs(r-R);
  col+=gold*(smoothstep(px*1.5,0.,d-.002)*.55+exp(-d*60.)*.05)*(1.+uAudio*.8);
  float n=8.+fi*4.;float tk=abs(fract(a/(PI/uSeg)*n*.5)-.5)*2.;col+=gold*smoothstep(.14,.0,tk)*smoothstep(.016,.008,abs(r-R-.012))*.45;
  float sp=.55/(1.+fi*.9);float pa=t*sp+fi*1.9;vec2 pp=kfold(vec2(cos(pa),sin(pa))*R,uSeg);vec2 sdir=-normalize(pp);
  vec3 pc=spec(fi*.17+.05)*.8+.2;col+=sphere(x-pp,.024+.01*fi*(1.-fi*.12),pc,sdir)+pc*exp(-length(x-pp)*18.)*.3;
  if(i==2||i==4){vec2 mp=pp+vec2(cos(t*1.7+fi),sin(t*1.7+fi))*.055;col+=sphere(x-mp,.009,vec3(.85),sdir);col+=gold*smoothstep(px*1.2,0.,abs(length(x-pp)-.055)-.001)*.25;}}
 for(int i=0;i<2;i++){float fi=float(i);vec2 y=rot(t*.03*(fi*2.-1.)+fi)*x;float tl=.35+.25*fi;float e=abs(length(vec2(y.x,y.y/tl))-(.62+fi*.3));col+=vec3(.6,.75,1.)*smoothstep(px*2.,0.,e*tl-.001)*.35;}
 vec3 sc=vec3(1.,.62,.22);col+=sc*exp(-r*9.)*(1.3+uEnergy*.8+uAudio)+vec3(1.,.9,.7)*smoothstep(.07,.05,r)*(1.+.3*fbm3(x*30.+t));
 col+=sc*pow(max(0.,sin(a*uSeg*4.+t*.5)),12.)*exp(-r*4.)*.4;
 float zl=smoothstep(.25,.8,uZoom);if(zl>0.){float m=smoothstep(.95,1.3,r);for(int i=0;i<3;i++){float an=float(i)*PI/3.;vec2 dv=vec2(cos(an),sin(an));float spc=2.9*.8660254;float u2=dot(gW,vec2(-dv.y,dv.x))/spc;float dl=abs(fract(u2+.5)-.5)*spc/zf;
  float al=dot(gW,dv)/2.9;float cm=pow(max(0.,sin((al-uT*.05+floor(u2+.5)*.37)*PI)),40.);col+=gold*(smoothstep(uPx*2.,0.,dl)*.35+exp(-dl*90.)*.12+exp(-dl*60.)*cm*1.2)*m*zl;}}
 col+=gold*h*.5+vec3(.7,.85,1.)*rip*1.3;col*=1.+uEnergy*.2;return col;}`,
    /* Sacred Geometry: the Flower of Life, Metatron's cube and a golden spiral, drawn in light that writes itself on and
       fades in turns; a touch gilds the lines, the music thickens them */
    sacred: `
float ln(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float hh=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);return length(pa-ba*hh);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);vec2 x=rot(t*.02)*q*zf*1.25;float r=length(x);float px=uPx*zf*1.25;
 vec3 col=vec3(.012,.01,.04)+vec3(.09,.04,.16)*smoothstep(1.5,0.,length(p))+vec3(.05,.02,.08)*fbm3(p*2.+t*.02);
 float R=.25;float dF=9.;float th=px*1.3+.0015+uAudio*.003;float lim=min(18.,2.+max(0.,zf-1.19)*6.);float lFw=0.,gF=0.;
 vec2 ax=vec2(x.x/R-x.y/(R*1.7320508),x.y/(R*.8660254));vec2 b0=floor(ax+.5);
 for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){vec2 ij=b0+vec2(float(i),float(j));float n=max(max(abs(ij.x),abs(ij.y)),abs(ij.x+ij.y));float w=clamp(lim+1.-n,0.,1.);if(w<=0.)continue;
  vec2 c=vec2(ij.x+ij.y*.5,ij.y*.866)*R;float d=abs(length(x-c)-R);dF=min(dF,d);lFw=max(lFw,smoothstep(th,0.,d)*w);gF=max(gF,exp(-d*70.)*w);}
 float Ro=R*(1.+max(2.,lim));float dO=min(abs(r-Ro),abs(r-Ro-R*.12));
 float dM=9.;for(int i=0;i<6;i++){float ai=float(i)*PI/3.+PI/6.;vec2 A=vec2(cos(ai),sin(ai))*R*1.732;vec2 A2=A*2.;for(int k=0;k<6;k++){float ak=float(k)*PI/3.+PI/6.;dM=min(dM,ln(x,A,vec2(cos(ak),sin(ak))*R*3.464));}dM=min(dM,ln(x,vec2(0.),A2));}
 vec2 y=rot(t*.05)*x;float an=atan(y.y,y.x);float b=.3063;float k=(log(max(r,.001))/b-an)/TAU;float dS=abs(fract(k)-.5)*TAU*b*r;
 float rv1=.5+.5*sin(t*.11),rv2=.5+.5*sin(t*.11+2.1),rv3=.5+.5*sin(t*.11+4.2);
 float lF=lFw*(.35+.65*rv1),lM=smoothstep(th*.8,0.,dM)*rv2*step(r,R*3.5),lS=smoothstep(th,0.,dS)*rv3*smoothstep(1.6*max(1.,zf*.82),.2,r);
 vec3 gold=vec3(1.,.76,.36),rose=vec3(1.,.45,.55),cyan=vec3(.4,.85,1.);
 col+=gold*(lF*1.1+gF*(.35+.65*rv1)*.25)+rose*(lM*.9+exp(-dM*90.)*rv2*.2)+cyan*(lS*.9+exp(-dS*60.)*rv3*.25)+gold*smoothstep(th,0.,dO)*.8;
 float pts=0.;for(int i=0;i<6;i++){float ai=float(i)*PI/3.;vec2 dd=x-vec2(cos(ai),sin(ai))*R;pts+=exp(-dot(dd,dd)*3000.);}col+=vec3(1.,.95,.85)*pts*(.6+uAudio)+vec3(1.,.9,.7)*exp(-r*r*2500.);
 col+=gold*h*(lF+lM+lS+.15)*1.5+gold*rip*(.4+lF+lM);col*=1.+uEnergy*.25;return col;}`,
    /* Electric Lotus: a lotus of dark violet glass on night water, lightning running up every vein, pulses that climb out
       with the music; a touch sparks it */
    lotus: `
vec4 lpet(vec2 x,float R,float off,float s,float px,float ph,out float vein){float r=length(x),a=atan(x.y,x.x);float u=(a-off)/s;vein=9.;if(abs(u)>1.)return vec4(0.);
 float sh=R*pow(max(0.,1.-u*u),.42)*(1.-.12*pow(abs(u),3.));float rr=r/(sh+1e-3);float al=smoothstep(px*2.,-px*2.,r-sh)*smoothstep(.0,.15,rr);
 vec3 c=mix(vec3(.08,.02,.18),vec3(.55,.2,.85),pow(rr,1.6));c+=vec3(.2,.7,1.)*smoothstep(.75,1.,rr)*.5;c*=.75+.35*(1.-abs(u));
 float jit=(noise(vec2(r*14.+ph,uT*5.))-.5)*.12*(1.+uAudio*2.);vein=abs(u+jit*(1.-abs(u)))*r*s;return vec4(c,al);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);float s=PI/uSeg;vec2 qw=Wfield(p,zf,2.2,.5,.38,.7,.35);float px=uPx*zf/gK;float dep=gD<.5?1.:.5+.5*gK;
 float br=.9+.08*sin(t*.25)+uAudio*.1;vec2 x=qw/br;float r=length(x);float wr=r*gK*br;float edge=gD<.5?smoothstep(2.6,1.4,wr):smoothstep(1.35,.7,wr);
 vec3 col=vec3(.005,.01,.03)+(vec3(.02,.05,.12)*(.5+.5*sin(r*28.-t*.9))*exp(-r*.8)*.6+vec3(.15,.05,.3)*exp(-r*1.5)*.3)*edge*dep;
 for(int i=0;i<4;i++){float fi=float(i);float vein;vec4 P=lpet(rot(sin(t*.3+fi)*.02)*x,1.12-fi*.24,mod(fi,2.)*s,s,px,fi*3.1,vein);
  col=mix(col*(1.-P.a*.5),P.rgb,P.a);
  float pulse=exp(-pow((fract(r*.9-t*.45-fi*.17)-.5)*6.,2.))*(.5+uAudio*1.5+uEnergy*.6);
  col+=mix(vec3(.35,.85,1.),vec3(.85,.5,1.),fi/3.)*(exp(-vein*vein*9000.)+exp(-vein*80.)*.15)*P.a*(.45+pulse*1.6);}
 col+=vec3(1.,.85,.4)*smoothstep(.11,.09,r)*(.7+.3*noise(x*60.+t))+vec3(.5,.85,1.)*exp(-r*12.)*(.6+uAudio);
 col+=vec3(.6,.9,1.)*pow(noise(p*80.+t*30.),10.)*(h*6.+uAudio*1.5);
 col*=mix(1.,dep,smoothstep(1.2,.3,wr));
 float zw=smoothstep(.35,1.1,uZoom);if(zw>0.){float sh=pow(.5+.5*sin(gW.y*7.+fbm3(gW*1.1+vec2(uT*.04,0.))*7.),3.);col+=(vec3(.05,.08,.2)*sh+vec3(.25,.2,.45)*pow(sh,12.)*noise(gW*14.+uT*.3))*zw*smoothstep(.5,1.4,wr);}   /* moonlight rippling on the open water between the flowers */
 col+=vec3(.5,.8,1.)*h*.6+vec3(.75,.6,1.)*rip*1.6;col*=1.+uEnergy*.3;return col;}`,
    /* Aurora: curtains of light round a polar night sky, swaying and folding, green into violet, over an icy horizon;
       the music makes them flare */
    aurora: `
float curtain(float u,float v,float k,float t,float sp){float base=.45+.22*sin(u*k+t*sp)+.12*fbm3(vec2(u*k*.6,t*.05*sp+k));float d=v-base;
 float str=(.55+.45*noise(vec2(u*k*9.,t*.4)))*(.78+.22*sin(u*k*9.+t*.7));return str*smoothstep(-.015,.0,d)*exp(-max(d,0.)*(5.+k*.4));}
vec3 aur(float u,float v,float t,float k){float c1=curtain(u,v,2.3,t,.35),c2=curtain(u+.7,v-.12,3.4,t,-.28),c3=curtain(u+2.1,v+.12,1.6,t,.22);
 vec3 gA=vec3(.15,1.,.55),gB=vec3(.75,.25,1.),gC=vec3(.25,.6,1.);vec3 s0=gA;gA=mix(gA,gB,.35*mod(k,2.));gB=mix(gB,vec3(1.,.45,.55),.4);gC=mix(gC,s0,.3);
 return mix(gA,gB,smoothstep(.45,.95,v))*c1*1.1+mix(gC,gA,smoothstep(.3,.8,v))*c2*.8+mix(gB,vec3(1.,.4,.5),.3)*c3*.6;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);vec2 x=q*zf;float r=length(x),a=atan(x.y,x.x);float u=a*uSeg/PI*3.;
 vec3 col=mix(vec3(.004,.01,.03),vec3(.02,.04,.09),smoothstep(1.3,0.,r));
 vec2 g=p*46.;vec2 c=floor(g);float hs=h21(c);col+=vec3(.8,.85,1.)*step(.96,hs)*exp(-length(fract(g)-.5-(h22(c)-.5)*.6)*30.)*(.5+.5*sin(t*1.5+hs*40.));
 float v=r*.9;float e=1.+uAudio*.9+uEnergy*.4;
 float c1=curtain(u,v,2.3,t,.35),c2=curtain(u+.7,v-.12,3.4,t,-.28),c3=curtain(u+2.1,v+.12,1.6,t,.22);
 vec3 gA=vec3(.15,1.,.55),gB=vec3(.75,.25,1.),gC=vec3(.25,.6,1.);
 col+=(mix(gA,gB,smoothstep(.45,.95,v))*c1*1.1+mix(gC,gA,smoothstep(.3,.8,v))*c2*.8+mix(gB,vec3(1.,.4,.5),.3)*c3*.6)*e;
 float zl=smoothstep(.2,.7,uZoom);if(zl>0.&&r>.9){float f=2.3;float k=max(1.,floor(log(r/1.05)/log(f))+1.);
  for(int i=0;i<2;i++){float kk=k-float(i);if(kk<1.)continue;float rl=r/pow(f,kk);float uu=u*(mod(kk,2.)<.5?1.:-1.)+kk*1.7;col+=aur(uu,rl*.9,t+kk*17.,kk)*e*zl*(.9/(1.+kk*.2));}}
 float hz=smoothstep(.16,.1,r);col=mix(col,vec3(.75,.82,.95)*(.15+.1*sin(a*uSeg*6.))+vec3(.15,.8,.5)*c1*.15,hz);
 col+=vec3(.3,1.,.6)*h*.5+vec3(.6,.4,1.)*h*h*.6+mix(gA,gB,.5)*rip*1.2;return col;}`,
    /* Cathedral Glass: a rose window, leaded panes of ruby, cobalt, emerald and gold in real tracery (a rosette, roundels
       with quatrefoils, lancet arches), sunlight moving across it and shafts of light in the air; the music lights the panes */
    glass: `
vec3 gcol(float k){k=floor(k*6.);return k<1.?vec3(.75,.05,.08):k<2.?vec3(.05,.15,.8):k<3.?vec3(.05,.55,.22):k<4.?vec3(.95,.62,.08):k<5.?vec3(.45,.1,.65):vec3(.1,.55,.8);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);vec2 x=Whex(p,zf,2.6)*1.05;float r=length(x),a=atan(x.y,x.x);float s=PI/uSeg;float u=a/s;float px=uPx*zf;
 float lead=9.;vec2 cid=vec2(0.);float R0=.17,R1=.47,R2=.82,R3=1.02;
 if(r<R0){vec2 pc=vec2(R0*.55,0.);float dp=length(x-pc);lead=min(min(abs(r-R0*.5),abs(r-R0)),abs(dp-R0*.42));cid=vec2(step(R0*.5,r),step(dp,R0*.42));}
 else if(r<R1){vec2 cc=vec2(cos(s*.5),sin(s*.5))*(R0+R1)*.5;float rc=(R1-R0)*.42;float dc=length(x-cc);vec2 lc=(x-cc)/rc;float qa=atan(lc.y,lc.x);
  lead=min(min(abs(r-R0),abs(r-R1)),min(abs(dc-rc),u*r*s));lead=min(lead,abs(dc-rc*.5));for(int k=0;k<4;k++){float ak=float(k)*PI*.5+PI*.25;lead=min(lead,abs(dot(x-cc,vec2(-sin(ak),cos(ak))))+step(rc*.5,dc)*9.+step(dot(x-cc,vec2(cos(ak),sin(ak))),0.)*9.);}
  cid=vec2(2.+step(dc,rc)+step(dc,rc*.5)+floor(qa/(PI*.5)+2.)*step(dc,rc*.5),0.);}
 else if(r<R2){float cu=s*.5;vec2 ax=vec2(cos(cu),sin(cu));vec2 lx=vec2(dot(x,ax),dot(x,vec2(-ax.y,ax.x)));float hw=lx.x*s*.36;float tp=R2-.05;
  vec2 ac=vec2(tp-hw*1.6,0.);float arch=max(length(vec2(lx.x-ac.x,abs(lx.y)+hw*.8))-hw*1.8,ac.x-lx.x);float inside=step(abs(lx.y),hw)*step(R1+.035,lx.x)*step(min(arch,0.)+step(ac.x,lx.x)*arch,0.);
  float side=abs(abs(lx.y)-hw)+step(ac.x,lx.x)*9.;float top=abs(arch)+step(lx.x,ac.x)*9.;
  lead=min(min(abs(r-R1),abs(r-R2)),u*r*s);lead=min(lead,min(side,top)+step(lx.x,R1+.035)*9.);lead=min(lead,abs(lx.x-R1-.035)+step(hw,abs(lx.y))*9.);lead=min(lead,abs(lx.y)+(1.-inside)*9.);
  cid=vec2(10.+inside*2.+step(0.,lx.y),step(ac.x,lx.x));}
 else if(r<R3){lead=min(min(abs(r-R2),abs(r-R3)),min(u*r*s,abs(fract(u*2.)-.5)*r*s));cid=vec2(20.+floor(u*2.),0.);}
 else{lead=abs(r-R3);cid=vec2(30.,0.);}
 float hid=h21(cid+7.3+gI*13.7);vec3 gc=gcol(hid);
 float mot=.75+.5*fbm3(x*9.+cid*3.)-.25*noise(x*40.);
 vec2 sd=vec2(cos(t*.07),sin(t*.07));float sun=.3+1.*smoothstep(-.7,1.,dot(p,sd)*.8+.2*sin(t*.05));
 float lit=step(hid,uAudio*1.1+.05);
 vec3 col=gc*mot*sun*(.95+lit*1.4+uEnergy*.35)*(.45+.75*smoothstep(0.,.07,lead));col+=gc*gc*pow(max(0.,1.-lead*20.),2.)*.25+vec3(1.,.95,.85)*pow(mot,6.)*sun*.08;
 float lw=.004+px*.8;float L=smoothstep(lw,lw+px*1.5+.002,lead);col=mix(vec3(.02,.018,.015)+vec3(.25,.2,.12)*smoothstep(lw,0.,abs(lead-lw*.5))*.35,col,L);
 if(r>R3)col=vec3(.02,.018,.03)+vec3(.05,.04,.035)*noise(p*30.)+gcol(h21(vec2(37.3,7.3)))*.04;
 vec2 sp=p-vec2(-1.1,1.4);float ra=atan(sp.y,sp.x);float shaft=pow(noise(vec2(ra*26.,t*.05)),3.)*smoothstep(3.2,.5,length(sp));col+=vec3(1.,.9,.7)*shaft*.16;
 col+=vec3(1.,.95,.85)*pow(noise(p*55.+vec2(t*.3,-t*.2)),14.)*shaft*2.5;
 col+=gc*h*1.4+vec3(1.,.9,.75)*h*h*.6+gc*rip*1.6;return col;}`,
    /* Abyss: the deep sea at night. Jellyfish pulse out from the middle trailing their tentacles, plankton glows wherever a
       finger passes, faint light ripples far above; the music sets the jellies pulsing */
    abyss: `
vec3 jelly(vec2 x,vec2 c,float R,float ph,vec3 col){vec2 dir=normalize(c);vec2 w=x-c;vec2 d=vec2(dot(w,vec2(-dir.y,dir.x)),dot(w,dir));
 float pu=.85+.15*sin(uT*1.6+ph)+uAudio*.12;vec2 e=vec2(d.x/(R*pu),d.y/(R*(1.15-.15*pu)));float le=length(e);float bell=step(0.,e.y)*(1.-smoothstep(.92,1.,le));
 float rim=exp(-pow((le-.95)*9.,2.))*step(-.05,e.y);float inner=exp(-pow(length(e-vec2(0.,.35))*2.2,2.));
 vec3 o=col*(bell*(.18+.25*pow(le,3.))+rim*.9+inner*.35*bell);
 for(int k=0;k<5;k++){float fk=float(k);float tx=(fk-2.)*.38*R;float yy=-d.y;float wav=sin(yy*18.-uT*2.+fk*1.3+ph)*.018*min(1.,yy*4.);float dd=abs(d.x-tx-wav);
  float ty=max(yy,0.);o+=col*exp(-dd*dd*30000./(1.+ty*6.))*step(0.,yy)*exp(-ty*4.5)*.45;}
 return o;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float zf=exp2(uZoom);vec2 x=Wfield(p,zf,2.9,.35,.45,.85,1.);float t=uT+step(.5,gD)*h21(gI+5.)*30.;float s=PI/uSeg;float dep=gD<.5?1.:.3+.7*gK;
 vec3 col=mix(vec3(.0,.012,.03),vec3(.0,.05,.09),smoothstep(-1.,1.2,p.y));
 vec2 cp=p*3.;float cs=abs(sin(cp.x*1.3+fbm3(cp+uT*.1)*3.)*sin(cp.y*1.1-fbm3(cp*1.3-uT*.08)*3.));col+=vec3(.05,.3,.42)*pow(1.-cs,6.)*smoothstep(-.6,1.4,p.y)*.7+vec3(.0,.06,.1)*exp(-length(p)*1.2);
 for(int i=0;i<4;i++){float fi=float(i);float cyc=t*(.03+.012*fi)+fi*.25+.1;float rr=.12+fract(cyc)*1.3;float an=s*(.25+.5*h21(vec2(fi,floor(cyc))));vec2 c=vec2(cos(an),sin(an))*rr;
  float fade=smoothstep(0.,.12,fract(cyc))*smoothstep(1.,.8,fract(cyc));
  vec3 jc=fi<1.?vec3(.25,.95,1.):fi<2.?vec3(.85,.4,1.):fi<3.?vec3(.3,1.,.7):vec3(1.,.5,.75);col+=jelly(x,c,.13+.04*mod(fi,2.)+rr*.05,fi*2.3,mix(vec3(.1,.35,.8),jc,dep))*fade*1.3*dep;}
 for(int l=0;l<2;l++){float fl=float(l);vec2 g=(x+vec2(0.,t*(.02+fl*.015)))*(22.+fl*14.);vec2 c=floor(g);float hs=h21(c+fl*9.);vec2 o=h22(c)*.7+.15;float d=length(fract(g)-o);
  col+=mix(vec3(.2,.9,1.),vec3(.4,1.,.7),hs)*step(.72,hs)*exp(-d*d*(70.+fl*50.))*(.35+h*5.+uAudio*.8)*(.6+.4*sin(t*3.+hs*30.));}
 col+=vec3(.15,.75,.9)*h*.35+vec3(.3,1.,.9)*rip*1.4;col*=1.+uEnergy*.2;return col;}`,
    /* Ocean: the open sea from above. Rolling swells, sun glitter, foam on the crests and light rippling over the sand
       below; a tap splashes, a drag cuts a white wake, and the swell rises with the music */
    ocean: `
float wh(vec2 x,float A,out vec2 gr){float t=uT;float hh=0.;gr=vec2(0.);
 for(int i=0;i<6;i++){float fi=float(i);float an=fi*1.7+.4;vec2 d=vec2(cos(an),sin(an));float k=3.+fi*2.3;float w=sqrt(9.8*k)*.18;float am=A/(1.+fi*.9);float ph=dot(x,d)*k-t*w+fi*1.3;
  float e=exp(sin(ph)-1.);hh+=am*e;gr+=am*e*cos(ph)*k*d;}
 return hh;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);vec2 x=q*zf*1.2+vec2(t*.02,0.);
 float A=.05*(1.+uEnergy*.7+uAudio*.9);vec2 gr;float hh=wh(x,A,gr);
 vec2 ng=gr*.8+vec2(fbm3(x*12.+t*.3)-.5,fbm3(x*12.-t*.25+4.)-.5)*.3;vec3 n=normalize(vec3(-ng,1.));
 vec3 V=vec3(0.,0.,1.);vec3 L=normalize(vec3(.35*cos(t*.02),.5,.8));float fr=.04+.96*pow(1.-max(0.,dot(n,V)),5.);
 vec2 cx=x*5.+n.xy*.6;float cau=pow(abs(sin(cx.x+fbm3(cx+t*.15)*2.5)*sin(cx.y-fbm3(cx*1.1-t*.12)*2.5)),.35);
 vec3 water=mix(vec3(.0,.05,.12),vec3(.0,.3,.38),clamp(.25+hh*3.+.2*(1.-cau),0.,1.))+vec3(.5,.9,.85)*pow(1.-cau,8.)*.3;
 vec3 col=mix(water,vec3(.5,.7,.88),fr*.55);
 float sp=pow(max(0.,dot(reflect(-L,n),V)),220.);col+=vec3(1.,.95,.85)*(sp*3.+sp*step(.6,noise(x*90.+t*3.))*6.);
 float foam=smoothstep(.62,.95,hh/A*.3+fbm3(x*18.-t*.4)*.75)*.9+smoothstep(.4,1.,h*1.6)*(.6+.4*noise(x*40.+t*2.))+rip*.9*noise(x*60.);
 col=mix(col,vec3(.92,.97,1.),clamp(foam,0.,1.)*.85);
 col*=.85+.25*smoothstep(1.4,0.,length(p))+uEnergy*.15;return col;}`,
    /* Fractal Infinity: a pattern made of smaller copies of itself, folding inwards for ever (two depths of the same
       fractal cross-fade, so the zoom never jumps); a touch and the music make its edges burn */
    fractal: `
vec3 kifs(vec2 x){float t=uT;const float S=1.75;float ang=.42+.06*sin(t*.07);vec2 off=vec2(.82,.36+.05*sin(t*.05));float sc=1.;float dm=9.,dl=9.,tr=9.,ki=0.;
 for(int i=0;i<10;i++){x=abs(x);if(x.y>x.x)x=x.yx;x=rot(ang)*x;x=x*S-off*(S-1.);sc*=S;float d=(length(x)-.35)/sc;if(d<dm){dm=d;ki=float(i);}dl=min(dl,abs(x.y)/sc);tr=min(tr,length(x-off*.5)/sc);}
 vec3 c1=spec(ki*.13+t*.01),c2=spec(ki*.13+.35+t*.01);
 vec3 col=c1*exp(-abs(dm)*90.)*.9+c2*exp(-dl*180.)*.55+c1*smoothstep(.004,0.,abs(dm))*.6+mix(c1,c2,.5)*exp(-tr*40.)*.25+vec3(1.)*exp(-abs(dm)*600.)*(.3+uAudio*.8);
 col+=c2*.06*smoothstep(0.,-.03,dm);return col;}
vec3 scene(vec2 q,vec2 p,float h,float rip){float fz=fract(uZoom);const float S=1.75;
 vec3 A=kifs(q*1.6*pow(S,-fz)),B=kifs(q*1.6*pow(S,1.-fz));float w=smoothstep(0.,1.,fz);
 vec3 col=vec3(.01,.008,.025)+mix(A,B,w);
 col+=spec(uT*.03+length(q))*h*.9+vec3(1.)*h*h*.5+spec(uT*.03+.5)*rip*1.3;col*=1.+uEnergy*.3;return col;}`,
    /* Prism Tunnel: flying down an endless six-sided tunnel of cut glass, each pane splitting light into its colours,
       bright seams between the panes and white light at the far end; the music speeds the panes past and lights the seams */
    tunnel: `
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float sa=TAU/uSeg;float a=atan(q.y,q.x);float r=length(q)+1e-3;float rp=r*cos(a);
 float z=.32/rp+uZoom*1.25;float u=a/(sa*.5);
 vec2 cell=vec2(floor(u*2.),mod(floor(z*2.),40.));vec2 f=vec2(fract(u*2.),fract(z*2.));float hs=h21(cell);vec3 tint=spec(hs*.6+t*.02);
 vec2 bv=min(f,1.-f);float edge=min(bv.x,bv.y*.6);
 vec3 n=normalize(vec3((f-.5)*vec2(.9,.6)*step(.08,edge),1.));float disp=dot(n.xy,vec2(.7));vec3 rainbow=spec(f.x*.8+f.y*.5+disp*1.5+t*.05);
 vec3 col=mix(tint*.35,rainbow,.55)*(.35+.9*pow(max(0.,n.z*.5+.5+disp*.5),3.));
 col+=vec3(1.)*smoothstep(.06,.0,edge)*(.8+uAudio*1.2)+spec(z*.3+t*.1)*smoothstep(.12,.0,edge)*.6;
 col*=1.-exp(-rp*5.);col=mix(vec3(1.,.97,.92)*1.6,col,smoothstep(.0,.22,rp))+vec3(1.,.95,.9)*exp(-rp*14.)*(.6+uEnergy);
 col+=tint*h*1.2+vec3(1.)*rip*1.2*smoothstep(.1,0.,edge+.02);return col;}`,
    /* Velvet Waves: slow velvet bands of colour folding over one another like silk under water, soft and dreamy, made for
       long relaxed sessions; the music makes them breathe */
    velvet: `
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT*.6;float zf=exp2(uZoom);vec2 x=q*zf*1.6;
 for(int i=1;i<5;i++){float fi=float(i);x+=vec2(sin(x.y*fi*.9+t*.3+fi)*.32/fi,cos(x.x*fi*.8-t*.25+fi*1.7)*.32/fi)*(1.+uAudio*.35);}
 float v=sin(x.x*2.1+x.y*1.3+t*.2)*.5+.5,w=sin(length(x)*3.2-t*.35)*.5+.5;
 vec3 a=pal(v*.6+w*.25+t*.015,vec3(.55,.45,.6),vec3(.4,.35,.35),vec3(1.),vec3(.0,.15,.35));
 vec3 b=pal(w*.5+t*.02+.4,vec3(.5,.4,.55),vec3(.35,.3,.4),vec3(1.),vec3(.6,.25,.1));
 vec3 col=mix(a,b,smoothstep(.3,.7,sin(x.x*1.3-x.y*1.7+t*.1)*.5+.5));
 col+=vec3(1.,.95,.98)*pow(sin(v*PI*6.)*.5+.5,8.)*.18;col*=.55+.45*smoothstep(0.,.25,abs(fract(v*3.)-.5));
 col*=.75+.3*smoothstep(1.4,0.,length(p));col+=spec(t*.05)*h*.6+vec3(1.)*rip*.6;return col*.85;}`,
    /* Chromatic Symphony: three layers playing together. Slow deep rings for the bass, turning star polygons for the
       harmony, bright threads of melody racing over them, each in its own colours travelling round the colour wheel */
    symphony: `
float poly(vec2 x,float n,float R){float a=atan(x.y,x.x);float s=TAU/n;float am=mod(a,s)-s*.5;return length(x)*cos(am)-R*cos(s*.5);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);vec2 x=q*zf;float r=length(x);float px=uPx*zf;
 vec3 col=vec3(.012,.01,.03);float hb=t*.02;vec3 cB=spec(hb),cH=spec(hb+.33),cM=spec(hb+.66);
 float bass=pow(sin(r*9.-t*.8)*.5+.5,3.)*(.35+uAudio*1.2+uEnergy*.4)*exp(-r*.9);col+=cB*bass*.9+cB*.05;
 for(int i=0;i<4;i++){float fi=float(i);vec2 y=rot(t*(.07+fi*.035)*(mod(fi,2.)*2.-1.))*x;float n=3.+fi;float R=.22+fi*.19+uAudio*.03;float d=abs(poly(y,n,R));float d2=abs(poly(rot(PI/n)*y,n,R));
  vec3 hc=mix(cH,cM,fi/6.);col+=hc*(smoothstep(px*2.,0.,d-.002)*.9+exp(-d*40.)*.12+smoothstep(px*2.,0.,d2-.0015)*.45);}
 for(int i=0;i<5;i++){float fi=float(i);float ph=t*(.5+fi*.13)+fi*1.3;float yy=x.y-(.08+.12*fi)*sin(x.x*(2.+fi)*PI+ph)*(.6+uAudio)-fi*.045;float d=abs(yy-.15);
  float trav=pow(fract(x.x*.6-t*(.15+fi*.03)+fi*.27),6.);col+=cM*exp(-d*d*9000.)*(.25+trav*2.2)+vec3(1.)*exp(-d*d*40000.)*trav*.8;}
 col+=mix(cB,cM,.5)*h*1.1+vec3(1.)*rip*1.3;col*=1.+uEnergy*.25;return col;}`
  };

  /* ---------------- the Instrument editions' scene: one template for every edition (founder, 18 Dec 2026) ----------------
     The edition's artwork in the object chamber, mirrored so its own radial layout lines up with the mirrors. Light travels
     across the metal (the picture's own relief catches a moving key light), polished rings frame each formation, and a whole
     formation sits inside the heart of the picture: zooming in goes through it into the next, smaller one (up to four deep),
     zooming out shows a rose of formations around this one, each turning its own way, filling the screen. A touch polishes
     it; the music makes the bright metal glow. Only the picture, the number of mirrors, the frames' metal and the sound differ
     between editions. artMap (below) follows the same steps in script, so a finger lands on the piece of the picture it sees. */
  const ART_SCENE = v => `
vec3 bart(vec2 x){vec2 a=vec2(x.y,x.x);vec2 uv=vec2(.5+a.x*.5/uArtA.x,.5+a.y*.5);vec3 c=mix(vec3(.09,.035,.13),texture2D(uArt,uv).rgb,uArtA.y);c=c*c*(3.-2.*c)*.35+c*.65;return -log(max(1.-c*.97,.03))/1.3;}   /* undoes the engine's tone curve, so the art keeps its own contrast */
vec3 benv(vec3 r){vec2 a=rot(uT*.11)*r.xy;vec3 c=vec3(.04,.02,.07)+vec3(.2,.08,.3)*smoothstep(-.7,.5,-a.y);
 c+=vec3(1.,.86,.6)*smoothstep(.3,.85,a.y)*1.6+vec3(1.,.62,.25)*pow(max(0.,a.x),4.)*1.2+vec3(.6,.35,1.)*pow(max(0.,-a.x),5.)*.8+vec3(1.,.95,.85)*pow(abs(sin(a.y*4.+a.x*2.)),50.)*.8;return c;}
vec3 bring(vec3 col,vec2 x,float R,float w,float px,float tw){float r=length(x),d=r-R;float sh=exp(-max(abs(d)-w,0.)*55.);col*=1.-.55*sh;
 float a=smoothstep(w+px,w-px,abs(d));if(a<=0.)return col;float u=clamp(d/w,-1.,1.);vec2 dn=x/max(r,1e-4);vec3 n=vec3(dn*u,sqrt(max(0.,1.-u*u)));
 vec3 rf=reflect(vec3(0.,0.,-1.),n);vec3 g=vec3(${v.tint || '1.,.74,.36'});vec3 m=g*(benv(rf)*1.3+.03)+g*pow(1.-n.z,2.)*.3;
 float an=atan(x.y,x.x);float bd=abs(fract(an*R*95./TAU+tw)-.5);m*=.82+.18*smoothstep(.0,.18,bd);
 return mix(col,m,a);}
vec3 scene(vec2 q,vec2 p,float h,float rip){float t=uT;float zf=exp2(uZoom);const float S=.7;
 vec2 x=Wrose(p*S,zf,1.37,8.,.6);float px=uPx*S*zf/gK;float sc=1.;float lv=0.;
 float br=1.+.025*sin(t*.37)+uAudio*.04;x/=br;
 /* the heart of the bells holds the whole formation again, turning the other way: up to four levels deep */
 for(int i=0;i<4;i++){if(length(x)>=.125)break;lv+=1.;x=kfold(rot(t*.045*(mod(lv,2.)*2.-1.)+lv*.7)*x*6.8,uSeg);sc*=6.8;}
 float e=.0035;vec3 c0=bart(x);vec3 cx=bart(x+vec2(e,0.)),cy=bart(x+vec2(0.,e));
 float l0=dot(c0,vec3(.3,.55,.15)),lx=dot(cx,vec3(.3,.55,.15)),ly=dot(cy,vec3(.3,.55,.15));
 float mg=.001*br/max(uPx*S*zf*sc/gK,1e-6);c0+=(2.*c0-cx-cy)*clamp(mg-1.,0.,2.5)*.28;   /* zoomed past the picture's own resolution: keep its edges crisp */
 vec3 n=normalize(vec3((l0-lx)*7.,(l0-ly)*7.,1.));vec3 L=normalize(vec3(cos(t*.27)*.85,sin(t*.21)*.85,.55));
 float spc=pow(max(0.,dot(reflect(-L,n),vec3(0.,0.,1.))),22.)*smoothstep(.25,.75,l0);float dif=.82+.3*max(0.,dot(n,L));
 vec3 col=c0*dif*(1.+uEnergy*.18)+vec3(1.,.9,.68)*spc*(.55+uAudio*.6);
 float gold=smoothstep(.45,.85,l0)*smoothstep(-.05,.15,c0.r-c0.b);col+=c0*gold*uAudio*.9;   /* the bells glow with the music */
 vec2 sg=x*sc*55.;vec2 cc=floor(sg);float sh=h21(cc+floor(t*.6)+lv*7.);vec2 so=h22(cc)-.5;float sd=length(fract(sg)-.5-so*.5);
 float tw=.5+.5*sin(t*4.+sh*30.);col+=vec3(1.,.95,.85)*exp(-sd*sd*500.)*step(.88-h*.3,sh)*tw*smoothstep(.6,.95,l0)*2.2;
 float r=length(x);col*=mix(1.,.72,smoothstep(.86,.9,r));col+=vec3(.05,.015,.09)*smoothstep(.86,.95,r);   /* outside the frame the brass falls back into the dark: room between the formations */
 col=bring(col,x,.12,.009,px*sc,t*.02);col=bring(col,x,.86,.016,px*sc,-t*.015);
 col+=c0*h*1.1+vec3(1.,.85,.55)*h*h*.5+vec3(1.,.9,.7)*rip*1.1*smoothstep(.3,.8,l0+.2);
 return col;}`;
  VARS.forEach(v => { if (v.art) SCENES[v.id] = ART_SCENE(v); });

  /* ---------------- state ---------------- */
  const K = { gl: null, cv: null, prog: {}, cur: null, buf: null, heat: null, hc: null, htex: 0, prev: 0, prevW: 0, prevH: 0, W: 0, H: 0, q: .8, fts: [], t: 0, mt: 0,
    rot: 0, rv: .05, z: 0, zv: 0, energy: 0, taps: [], pts: {}, pinch: null, mix: 0, pend: -1, idle: 0, bare: false, audio: 0, an: null, anBuf: null, lastDraw: 0, skip: 0, lost: false, flat: false,
    zones: 0, zflash: {}, pmOn: null, open: false, kbOn: false };
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const SOUNDS = () => grid.packs();
  const sndKey = () => 'ks_snd_' + V().id;
  const sndI = () => { const L = SOUNDS(); let i = store.get(sndKey(), -1); if (i < 0 || i >= L.length) { i = L.findIndex(s => s.n === V().snd); if (i < 0) i = 0; } return i; };
  const pack = () => SOUNDS()[sndI()] || SOUNDS()[0];
  const ok = v => !!(v && KIT[v]);
  const own = () => { const v = V(); return (v.vc || v.perc) && store.get(sndKey(), -1) < 0 ? v : null; };   /* an Instrument edition plays its own instrument unless another sound was picked */
  const voices = () => { const e = own(); if (e && e.vc) { const m = ok(e.vc.mel) ? e.vc.mel : 'piano'; return { mel: m, bass: ok(e.vc.bass) ? e.vc.bass : m, ch: ok(e.vc.ch) ? e.vc.ch : m, mo: e.vc.mo || 0, bo: e.vc.bo || 0 }; }
    if (e && e.perc) return { mel: 'piano', bass: 'piano', ch: 'piano', mo: 0, bo: 0, perc: e.perc.map(d => ok(d) ? d : 'tom') };
    const p = pack(), mel = ok(p.v) ? p.v : 'piano', bowed = /strings|cello|violin|viola|orch/i.test(p.n + p.v);
    return { mel, bass: bowed ? (ok('cello') ? 'cello' : mel) : (ok('upright') ? 'upright' : mel), ch: ok(p.c) ? p.c : mel, mo: 0, bo: 0 }; };
  const def = () => store.get('mus_groove', 'synthwave');
  const opt = (k, d) => store.get('ks_' + k, d);

  /* ---------------- WebGL ---------------- */
  function glInit() {
    const cv = document.createElement('canvas'); cv.id = 'ksgl'; K.cv = cv; G.el.insertBefore(cv, G.el.firstChild);
    let gl = null; try { gl = cv.getContext('webgl', { antialias: false, alpha: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: false, powerPreference: 'high-performance' }); } catch (e) {}
    if (!gl) { K.flat = true; K.c2 = cv.getContext('2d'); return; }
    K.gl = gl; K.flat = false; K.lost = false;
    /* only this canvas's own events count: closing a kaleidoscope throws its old context away, and that 'lost' event can
       arrive after the next one has opened (it used to blank the new picture: the black screen on opening, 18 Dec 2026) */
    cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (K.cv === cv) K.lost = true; }, false);
    cv.addEventListener('webglcontextrestored', () => { if (K.cv !== cv) return; K.lost = false; K.prog = {}; K.arts = {}; glSetup(); }, false);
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
    const u = {}; ['uRes', 'uT', 'uMT', 'uRot', 'uZoom', 'uSeg', 'uEnergy', 'uAudio', 'uMix', 'uPx', 'uDisp', 'uTilt', 'uHT', 'uHeat', 'uPrev', 'uTap', 'uArt', 'uArtA'].forEach(n => { u[n] = gl.getUniformLocation(p, n); });
    return (K.prog[id] = { p, u }); }
  function glFree() { try { const gl = K.gl; if (gl) { Object.values(K.prog).forEach(o => o && gl.deleteProgram(o.p)); Object.values(K.arts || {}).forEach(A => gl.deleteTexture(A.tex)); gl.deleteBuffer(K.buf); gl.deleteTexture(K.htex); gl.deleteTexture(K.prev);
      const lx = gl.getExtension('WEBGL_lose_context'); if (lx) lx.loseContext(); } } catch (e) {}
    if (K.cv) { K.cv.width = 1; K.cv.height = 1; K.cv.remove(); } Object.assign(K, { gl: null, cv: null, prog: {}, arts: {}, buf: null, htex: 0, prev: 0, prevW: 0, c2: null }); }
  function resize() { if (!K.cv) return; const W = innerWidth, H = innerHeight, d = K.qg ? K.qg.scale : Math.min(2, devicePixelRatio || 1) * K.q; K.W = W; K.H = H;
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
    if (V().art) return artZone(x, y);
    const a = (Math.atan2(dx, -dy) + Math.PI * 2) % (Math.PI * 2), s = Math.floor(a / (Math.PI * 2) * 8) % 8;   /* eight slices round the middle, clockwise from 12 o'clock, climbing the scale */
    return { key: (r < .3 ? 'i' : 'o') + s, role: 'mel', d: s, oct: r < .3 ? -1 : 0 }; }
  /* the same steps as the edition's scene (ART_SCENE): screen point → the formation it belongs to (Wrose) → its mirrors →
     the formation nested inside it → the point of the picture. A ring of the picture plays a step of the scale (the heart
     low, the rim high, the formation nested inside an octave lower), so every copy of the same piece plays the same note,
     however it is turned or zoomed; between the formations' frames, chords. Same numbers as the shader, kept in step. */
  const R2 = (a, x, y) => { const c = Math.cos(a), s = Math.sin(a); return [c * x + s * y, -s * x + c * y]; };
  const fmod = (a, b) => a - b * Math.floor(a / b);
  const kfold = (x, y, n) => { let a = Math.atan2(y, x); const r = Math.hypot(x, y), s = Math.PI * 2 / n; a = fmod(a, s); a = Math.abs(a - s * .5); return [Math.cos(a) * r, Math.sin(a) * r]; };
  function artMap(sx, sy) { const v = V(), m = Math.min(K.W, K.H), S = .7, zf = Math.pow(2, K.z), t = K.t % 3600, n = v.seg;
    const wf = (x, y, dir, off) => { const q = R2(K.rot * dir + off, x, y); return kfold(q[0], q[1], n); };
    let gx = (sx - K.W / 2) / m * S * zf, gy = (K.H / 2 - sy) / m * S * zf, x, y; const r = Math.hypot(gx, gy), R1 = 1.37;
    if (r < R1 * .62) [x, y] = wf(gx, gy, 1, 0);
    else { const i = Math.max(1, Math.floor(Math.log2(r / R1) + .5) + 1), Ri = R1 * Math.pow(2, i - 1), N = 8 * Math.pow(2, i - 1), a = Math.atan2(gy, gx), sc = Math.PI * 2 / N, off = fmod(i + 1, 2) * sc * .5;
      const j = Math.floor((a - off) / sc + .5), ac = j * sc + off; [x, y] = wf((gx - Math.cos(ac) * Ri) / .6, (gy - Math.sin(ac) * Ri) / .6, fmod(i, 2) < .5 ? 1 : -1, i * .9); }
    const br = 1 + .025 * Math.sin(t * .37) + Math.min(1, K.audio || 0) * .04; x /= br; y /= br; let lv = 0;
    for (let k = 0; k < 4; k++) { if (Math.hypot(x, y) >= .125) break; lv++; const q = R2(t * .045 * (fmod(lv, 2) * 2 - 1) + lv * .7, x * 6.8, y * 6.8); [x, y] = kfold(q[0], q[1], n); }
    return { r: Math.hypot(x, y), a: Math.atan2(y, x), lv, x, y }; }
  function artZone(sx, sy) { const A = artMap(sx, sy);
    if (A.r > .86) { const k = Math.min(7, A.lv * 2 + (A.a > Math.PI / V().seg / 2 ? 1 : 0)); return { key: 'f' + k, role: 'ch', d: k % 6, art: A }; }
    const d = cl(Math.floor((A.r - .125) / (.86 - .125) * 8), 0, 7); return { key: (A.lv ? 'i' : 'o') + d, role: 'mel', d, oct: A.lv ? -1 : 0, art: A }; }
  const live = () => MUS.M.on;
  /* a percussion edition: the picture's rings and the edges are its drums (the low ones on the left edge, cymbals on the right) */
  const drumOf = (z, P) => z.role === 'bass' ? P[[0, 0, 1, 2, 1, 3, 2][z.d % 7]] : z.role === 'ch' ? P[4 + z.d % 4] : z.role === 'home' ? P[0] : P[z.d % P.length];
  function playZone(z, loud) { if (!live()) return; const vc = voices(), L = cl(loud || .8, .3, 1.2);
    if (vc.perc) { MUS.hit(0, def(), drumOf(z, vc.perc), 0, null, L); if (z.role === 'home') MUS.hit(1, def(), vc.perc[2], 0, null, L * .8); K.zflash[z.key] = 1; return; }
    if (z.role === 'mel') MUS.hit(4 + z.d, def(), vc.mel, (z.oct == null ? 0 : z.oct) + vc.mo, null, L);
    else if (z.role === 'bass') MUS.hit(4 + z.d, def(), vc.bass, -2 + vc.bo, null, L);
    else if (z.role === 'ch') MUS.chord(z.d, def(), vc.ch, null, false, -1);
    else MUS.chord(0, def(), vc.ch, null, true, -1);
    if (V().id === 'mech') tock(L); K.zflash[z.key] = 1; }
  function tock(L) { try { if (!AC) return; const d = DEST; DEST = MUS._bus('notes'); tone('triangle', 620, 380, .045, .05 * L); hiss('bandpass', 1800, 900, .03, .06 * L, 0, 2); DEST = d; } catch (e) {} }
  function holdSpec(z) { const vc = voices(), d = Math.min(7, z.d);
    if (vc.perc) return { kind: 'h', v: drumOf(z, vc.perc), pat: z.role === 'ch' ? 'x...x...x...x.x.' : 'x.x.x.x.x.x.xxxx', gain: .7 };   /* holding a drum rolls on it, in time */
    if (z.role === 'ch' || z.role === 'home') return { kind: 'c', v: vc.ch, pat: 'x.......x...x...', gain: .45 };
    if (z.role === 'bass') return { kind: 'n', v: vc.bass, pat: (`${d}.......${d}...${Math.min(9, d + 2)}...`), oct: -2 + vc.bo, gain: .9 };
    return { kind: 'n', v: vc.mel, pat: `${d}...${Math.min(9, d + 1)}...${Math.min(9, d + 2)}...${Math.min(9, d + 1)}...`, oct: (z.oct || 0) + vc.mo, gain: .42 }; }

  /* ---------------- touch ---------------- */
  const T = () => performance.now();
  /* the toolbar hides and comes back in the host now, the same for every full-screen experience (wheel.js, BAR, 18 Dec 2026) */
  function reveal() { K.idle = 0; K.act = T(); if (G.barPoke) G.barPoke(); }
  function pdown(p, id) { const top = 56 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0);
    K.idle = 0; K.act = T(); if (live()) audioInit();
    const z = zoneAt(p.x, p.y), P = { id, x: p.x, y: p.y, x0: p.x, y0: p.y, hx: p.x, hy: p.y, t0: T(), lt: T(), vx: 0, vy: 0, z, nt: T(), held: false, moved: 0, a: angTo(p) };
    K.pts[id] = P; addTap(p.x, p.y, .9);
    /* a note locked on by holding is let go by touching its spot again (18 Dec 2026): the same place that started it stops it */
    const lid = 'ksl' + z.key; if (opt('latch', 0) && live() && MUS.riffOn(lid)) { MUS.riff(lid, def()); P.rel = true; K.zflash[z.key] = 1; } else playZone(z, .85);
    try { hap(); } catch (e) {}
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
      if (live()) { const vc = voices(); if (vc.perc) [0, 1, 2, 3].forEach(k => setTimeout(() => { if (K.open) MUS.hit(0, def(), vc.perc[(P.z.d + k) % 8], 0, null, .9 - k * .1); }, k * 70)); else MUS.rise(P.z.d || 0, (P.z.oct || 0) + vc.mo, vc.mel, [0, 1, 2, 3, 4], def(), 'ksr'); } }
    else addTap(p.x, p.y, .35); }
  function holdCheck() { const now = T();
    Object.values(K.pts).forEach(P => { if (P.ign || P.rel || P.held || P.moved > 14 || now - P.t0 < 430) return; P.held = true; K.energy = Math.min(1.5, K.energy + .25);
      if (!live()) return; const z = P.z, lat = opt('latch', 0);
      if (lat) { const id = 'ksl' + z.key; MUS.riff(id, def(), holdSpec(z)); }
      else { P.riff = 'ksh' + P.id; if (MUS.riffOn(P.riff)) MUS.riff(P.riff, def()); MUS.riff(P.riff, def(), holdSpec(z)); } }); }
  function addTap(x, y, s) { K.taps.push({ x: (x - K.W / 2) / Math.min(K.W, K.H), y: (K.H / 2 - y) / Math.min(K.W, K.H), t: 0, s }); if (K.taps.length > 8) K.taps.shift(); K.energy = Math.min(1.5, K.energy + s * .12); }

  /* ---------------- the looks' miniatures (on the MindSpin wheel: device/make_kscope_icons.py saves them as pictures) ---------------- */
  function iconsMake(size) { const out = []; const gl = K.gl;
    if (!gl) return VARS.map(() => '');
    const S = size || 120, fb = gl.createFramebuffer(), tx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tx); texParams(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, S, S, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tx, 0);
    const px = new Uint8Array(S * S * 4), c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S);
    VARS.forEach((v, i) => { const pr = program(v.id); if (!pr) { out.push(''); return; } gl.viewport(0, 0, S, S); use(pr, { W: S, H: S, t: 40 + i * 7, mt: 40 + i * 7, rot: .4, z: v.inf ? .3 : .15, seg: v.seg, mix: 1, energy: .3, disp: 0, art: artTex(v), taps: [], heatOff: true });
      gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, S, S, gl.RGBA, gl.UNSIGNED_BYTE, px);
      for (let y = 0; y < S; y++) im.data.set(px.subarray((S - 1 - y) * S * 4, (S - y) * S * 4), y * S * 4); x.putImageData(im, 0, 0); out.push(c.toDataURL('image/jpeg', .85)); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); gl.deleteTexture(tx); return out; }
  function setVar(i) { i = cl(i | 0, 0, VARS.length - 1); if (i === vi() && K.pend < 0) return; store.set('ks_var', i); K.pend = i; artTex(VARS[i]); preload(); try { MUS.ui(); } catch (e) {} }
  function preload() { try { const vc = voices(), src = { eg_amp: 'guitar', eg_bass: 'upright' }; [vc.mel, vc.bass, vc.ch].map(n => src[n] || n).forEach(n => { if (SAMPLES.has(n)) SAMPLES.load(n); }); } catch (e) {}
    try { if (V().art && typeof MSOFF !== 'undefined' && MSOFF.install && !K.asked) { K.asked = true; const r = MSOFF.install(['col:instruments']); if (r && r.catch) r.catch(() => {}); } } catch (e) {} }   /* the editions' pictures come with the Instruments download (offline afterwards) */

  /* ---------------- drawing ---------------- */
  function use(pr, o) { const gl = K.gl, u = pr.u; gl.useProgram(pr.p); gl.bindBuffer(gl.ARRAY_BUFFER, K.buf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(u.uRes, o.W, o.H); gl.uniform1f(u.uT, o.t % 3600); gl.uniform1f(u.uMT, o.mt % 3600); gl.uniform1f(u.uRot, o.rot); gl.uniform1f(u.uZoom, o.z); gl.uniform1f(u.uSeg, o.seg);
    gl.uniform1f(u.uEnergy, Math.min(1, o.energy)); gl.uniform1f(u.uAudio, o.audio || 0); gl.uniform1f(u.uMix, o.mix); gl.uniform1f(u.uPx, 1 / Math.min(o.W, o.H)); gl.uniform1f(u.uDisp, o.disp);
    gl.uniform2f(u.uTilt, o.tx || 0, o.ty || 0); gl.uniform2f(u.uHT, 1.5 / (K.heat ? K.heat.width : 72), 1.5 / (K.heat ? K.heat.height : 150));
    const tp = new Float32Array(32); (o.taps || []).forEach((t, i) => { tp.set([t.x, t.y, t.t, t.s], i * 4); }); gl.uniform4fv(u.uTap, tp);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, K.htex); if (!o.heatOff) { gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, K.heat); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); }
    else { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255])); K.heatDirty = true; }
    gl.uniform1i(u.uHeat, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.uniform1i(u.uPrev, 1);
    if (u.uArt) { const A = o.art; gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, A ? A.tex : K.prev); gl.uniform1i(u.uArt, 2); gl.uniform2f(u.uArtA, A ? A.a : 1, A && A.ok ? 1 : 0); gl.activeTexture(gl.TEXTURE0); } }
  /* a themed edition's artwork: loaded once per open, mip-mapped, mirrored at its edges so the chamber never runs out */
  function artTex(v) { if (!v || !v.art || !K.gl) return null; const gl = K.gl; K.arts = K.arts || {}; let A = K.arts[v.id]; if (A) return A;
    A = K.arts[v.id] = { tex: gl.createTexture(), ok: false, a: v.artA || 1 }; gl.bindTexture(gl.TEXTURE_2D, A.tex); texParams();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([22, 10, 34, 255]));
    const im = new Image(); im.onload = () => { if (!K.gl || !K.arts || K.arts[v.id] !== A) return; gl.bindTexture(gl.TEXTURE_2D, A.tex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
      const ex = gl.getExtension('EXT_texture_filter_anisotropic'); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(4, gl.getParameter(ex.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
      A.ok = true; }; im.src = v.art; return A; }
  function render() { const gl = K.gl; if (!gl || K.lost) return; if (K.shown == null) K.shown = vi(); const v = VARS[K.shown];
    const pr = program(v.id); if (!pr) return; gl.viewport(0, 0, K.cv.width, K.cv.height);
    use(pr, { W: K.cv.width, H: K.cv.height, t: K.t, mt: K.mt, rot: K.rot, z: v.inf ? (K.z % 16 + 16) % 16 : K.z, seg: v.seg, mix: K.mix < 1 ? K.mix * K.mix * (3 - 2 * K.mix) : 1, energy: K.energy, audio: K.audio, disp: v.disp, art: artTex(v), taps: K.taps, tx: K.tilt ? K.tilt[0] : 0, ty: K.tilt ? K.tilt[1] : 0 });
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    const pa = K.pend >= 0 && VARS[K.pend].art ? artTex(VARS[K.pend]) : null;   /* an edition's picture still loading: keep showing this one until it's there */
    if (K.pend >= 0 && !(pa && !pa.ok && (K.pw = (K.pw || 0) + 1) < 90)) { K.pw = 0; /* a new look: keep this picture, and let the new one grow out of it from the middle */
      if (K.prevW !== K.cv.width || K.prevH !== K.cv.height) { gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, K.cv.width, K.cv.height, 0, gl.RGB, gl.UNSIGNED_BYTE, null); K.prevW = K.cv.width; K.prevH = K.cv.height; }
      gl.bindTexture(gl.TEXTURE_2D, K.prev); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, K.cv.width, K.cv.height);
      K.shown = K.pend; K.pend = -1; K.mix = 0; if (!VARS[K.shown].inf) { K.z = 0; K.zu = 0; } program(VARS[K.shown].id);
      const before = K.qg && K.qg.scale; qualityFor(K.shown); K.lastR = 0; if (K.qg.scale !== before) resize(); } }
  function flat(c) { /* no WebGL: a simpler mirrored picture drawn in 2D, so the toy still works */ const x = K.c2; if (!x) return; const W = K.cv.width, H = K.cv.height, v = V(), n = v.seg * 2;
    x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, 0, W, H); x.translate(W / 2, H / 2);
    for (let i = 0; i < n; i++) { x.save(); x.rotate(K.rot + i * Math.PI * 2 / n); if (i % 2) x.scale(1, -1);
      for (let j = 0; j < 5; j++) { const r = (60 + j * 55 + 30 * Math.sin(K.t * .5 + j)) * Math.min(W, H) / 800; x.beginPath(); x.arc(r, r * .3, 18 + j * 6, 0, Math.PI * 2); x.fillStyle = `hsla(${(K.t * 20 + j * 50 + vi() * 60) % 360},80%,60%,.5)`; x.fill(); }
      x.restore(); } }
  /* the hidden zones, shown faintly only when the player asks for them in the music panel */
  function zonesDraw(c) { if (!opt('zones', 0)) return; const W = K.W, H = K.H, e = EDGE(), top = H * .12, m = Math.min(W, H);
    c.save(); c.strokeStyle = 'rgba(255,255,255,.22)'; c.lineWidth = 1; c.setLineDash([4, 6]);
    [[0, 7], [W - e, 6]].forEach(([x0, n], s) => { c.strokeRect(x0 + .5, top, e - 1, H - top); for (let k = 1; k < n; k++) { const y = H - k * (H - top) / n; c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + e, y); c.stroke(); } });
    c.beginPath(); c.arc(W / 2, H / 2, m * .13, 0, Math.PI * 2); c.stroke(); if (V().art) { c.restore(); return; }   /* an edition's notes are the rings of its picture */
    c.beginPath(); c.arc(W / 2, H / 2, m * .3, 0, Math.PI * 2); c.stroke();
    for (let s = 0; s < 8; s++) { const a = -Math.PI / 2 + s * Math.PI / 4; c.beginPath(); c.moveTo(W / 2 + Math.cos(a) * m * .13, H / 2 + Math.sin(a) * m * .13); c.lineTo(W / 2 + Math.cos(a) * m * .62, H / 2 + Math.sin(a) * m * .62); c.stroke(); }
    c.restore(); }

  /* ---------------- sound into light: the picture breathes with what's playing ---------------- */
  function audioTap() { if (K.an || !AC || !OUT) return; try { K.an = AC.createAnalyser(); K.an.fftSize = 64; K.an.smoothingTimeConstant = .6; OUT.connect(K.an); K.anBuf = new Uint8Array(K.an.frequencyBinCount); } catch (e) { K.an = null; } }
  function audioLevel() { if (!K.an) { if (AC && live()) audioTap(); return 0; } K.an.getByteFrequencyData(K.anBuf); let s = 0; for (let i = 1; i < 12; i++) s += K.anBuf[i]; return s / (11 * 255); }

  /* ---------------- the top bar: Home stays as a faint mini wheel; the rest fades away while you play ---------------- */
  function barButtons() { const mw = G.el.querySelector('#gxmw'); if (!mw || mw.querySelector('#ksst')) return;
    const k = document.createElement('button'); k.id = 'kskb'; k.setAttribute('aria-label', 'Lay a keyboard over the picture'); k.innerHTML = '<svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7 14h10"/></svg>'; k.onclick = e => { e.stopPropagation(); keyboard(true); };
    const s = document.createElement('button'); s.id = 'ksst'; s.setAttribute('aria-label', 'Sounds and settings'); s.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.4"/><circle cx="12" cy="15" r="2.4"/><circle cx="19" cy="7" r="2.4"/></svg>'; s.onclick = e => { e.stopPropagation(); reveal(); MUS.sheet(); };
    mw.insertBefore(k, mw.firstChild); mw.appendChild(s); barSync(); }
  function barRemove() { ['kskb', 'ksst'].forEach(id => { const x = G.el && G.el.querySelector('#' + id); if (x) x.remove(); }); }
  function barSync() { const k = G.el && G.el.querySelector('#kskb'); if (k) k.hidden = !!(STAGE.active()); }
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
  function latchedCount() { return ['C'].concat([...Array(7)].flatMap((_, k) => ['L' + k, 'R' + k]), [...Array(8)].flatMap((_, s) => ['i' + s, 'o' + s, 'f' + s])).filter(z => MUS.riffOn('ksl' + z)).length; }
  function stopLatched() { ['L', 'R'].forEach(s => { for (let k = 0; k < 7; k++) { const id = 'ksl' + s + k; if (MUS.riffOn(id)) MUS.riff(id, def()); } }); ['C'].concat([...Array(8)].flatMap((_, s) => ['i' + s, 'o' + s, 'f' + s])).forEach(z => { const id = 'ksl' + z; if (MUS.riffOn(id)) MUS.riff(id, def()); }); }
  function ambient(on) { window.MS_AMBIENT = !!on; try { if (navigator.audioSession) navigator.audioSession.type = on ? 'ambient' : 'playback'; } catch (e) {} }

  /* ---------------- the game object the host runs ---------------- */
  const g = { id: 'kscope', n: 'Kaleidoscope', hue: '#c9a7ff', ic: 'gkscope', line: 'The whole screen is a kaleidoscope you play: touch, drag, circle and flick. Nineteen looks.', tag: 'A kaleidoscope you play with your fingers.',
    how: { touch: '', motion: '' }, best: { fmt: () => '', better: () => false }, touchOnly: true, wide: true, offWheel: true, music: 'always', multi: true, partsWithKeys: true, lazyAudio: true, bare: true, frameOpt: { noScore: true },
    looks: VARS, look: vi, setLook: setVar };
  g.sounds = () => SOUNDS().map(p => p.n); g.sound = sndI; g.setSound = i => { store.set(sndKey(), i | 0); preload(); };
  /* the look's own instrument can always come back: one button at the top of the Sound list (music.js), shown only here */
  g.soundDef = () => ({ on: store.get(sndKey(), -1) < 0, n: V().snd }); g.resetSound = () => { store.set(sndKey(), -1); preload(); };
  g.preview = () => { if (!live()) MUS.setOn(true); const vc = voices(); MUS.rise(0, 0, vc.mel, [0, 1, 2, 4, 3, 5], def(), 'pv'); setTimeout(() => { try { MUS.chord(0, def(), vc.ch, null, true, -1); } catch (e) {} }, 700); };
  g.panelRows = () => ROWS.map(r => ({ title: r.title, items: r.items, sel: rowSel(r.k), set: i => rowSet(r.k, i) }));
  g.start = () => { if (K.open) return; K.open = true; G.el.classList.add('ks'); glInit(); resize();
    K.pmOn = MUS.M.on; MUS.M.on = store.get('ks_on', true) !== false;   /* the kaleidoscope keeps its own sound on/off, so silent play here never mutes the games */
    if (opt('mixo', 0)) ambient(true);
    /* mix 1: the picture is there from the first frame (it used to grow out of black, which read as a black opening frame) */
    K.shown = vi(); Object.assign(K, { t: 20 + Math.random() * 60, mt: 0, rot: 0, rv: .06, z: 0, zu: 0, zv: 0, energy: .4, act: performance.now(), taps: [], pts: {}, pinch: null, mix: 1, pend: -1, idle: 0, bare: false, audio: 0, fts: [], lastR: 0 });
    qualityFor(K.shown); resize(); artTex(V());
    if (K.gl) { const pr = program(V().id); if (!pr) { K.flat = true; } } barButtons(); preload();
    if (store.get('ks_kb', false)) setTimeout(() => { if (K.open && !STAGE.active()) { store.set('jam_kscope', true); STAGE.start(g); barSync(); MUS.ui(); } }, 0); else store.set('jam_kscope', false); };
  g.stop = () => { if (!K.open) return; K.open = false; stopLatched(); Object.values(K.pts).forEach(P => P && P.riff && MUS.riff(P.riff, def())); K.pts = {};
    store.set('ks_on', MUS.M.on); MUS.M.on = K.pmOn == null ? MUS.M.on : K.pmOn; store.set('mus_on', MUS.M.on);
    try { if (K.an) { OUT.disconnect(K.an); } } catch (e) {} K.an = null; ambient(false); window.MS_AMBIENT = false;
    barRemove(); glFree(); G.el.classList.remove('ks'); store.set('jam_kscope', false); };
  g.lay = () => { resize(); };
  g.down = p => { K.prim = G.ptr; pdown(p, K.prim); }; g.move = p => pmove(p, K.prim); g.up = p => pup(p, K.prim);
  g.down2 = (p, id) => pdown(p, id); g.move2 = (p, id) => pmove(p, id); g.up2 = (p, id) => pup(p, id);
  g.canSwitch = () => true;
  g.stopHeld = () => { const n = latchedCount(); stopLatched(); return n; };   /* the loop button, held with no loop recorded: lets go of every locked note */
  g.step = dt => { K.t += dt; holdCheck();
    const v = V(), anyTouch = Object.values(K.pts).some(P => !P.ign);
    K.rot += K.rv * dt; const base = .045 * (v.id === 'mech' ? 0 : 1); K.rv += (base * Math.sign(K.rv || 1) - K.rv) * (1 - Math.exp(-dt * (anyTouch ? .2 : .55)));   /* flicks glide and slow down like a real bearing, settling to a slow drift */
    if (v.inf) { K.z += (v.zs * (1 + K.energy * 1.5) + K.zv) * dt; } else { const zx = v.zx || 1.6; K.z += K.zv * dt; if (anyTouch || Math.abs(K.zv) > .04) K.zu = K.z;
      const zn = v.zn == null ? -1.2 : v.zn; K.zu = cl(K.zu || 0, zn, zx); K.z += (K.zu + .22 * Math.sin(K.t * .11) - K.z) * dt * .08; K.z = cl(K.z, zn, zx); }   /* the looks that go on forever keep travelling in; the others breathe round wherever you zoomed them (18 Dec 2026: they used to drift back to the start) */
    K.zv *= Math.exp(-dt * 1.6); K.energy += ((anyTouch ? .55 : .12) + Math.min(.6, Math.abs(K.rv) * .08) - K.energy) * (1 - Math.exp(-dt * 1.2));
    K.mt += dt * (.35 + K.energy * 2.4 + Math.abs(K.rv) * .25);   /* the watch movement: idles slowly, runs when you play with it */
    K.taps.forEach(t => { t.t += dt; }); K.taps = K.taps.filter(t => t.t < 2.6);
    if (K.mix < 1) K.mix = Math.min(1, K.mix + dt / 1.1);
    const lv = live() ? audioLevel() : 0; K.audio += (lv - K.audio) * .25;
    K.tilt = opt('tilt', 0) && MO.seen ? [MO.tx * .6, -MO.ty * .6] : null; if (K.tilt) K.rv += MO.tx * dt * .25;
    if (anyTouch || MUS.M.sheet) { K.idle = 0; K.act = T(); } else { K.idle = (T() - (K.act || T())) / 1000; }
    Object.keys(K.zflash).forEach(k => { K.zflash[k] -= dt * 3; if (K.zflash[k] <= 0) delete K.zflash[k]; }); barSync(); };
  g.draw = c => { if (!K.cv) return; const now = performance.now(), dt = K.lastDraw ? Math.min(.05, (now - K.lastDraw) / 1000) : .016; K.lastDraw = now;
    /* battery: full rate while it's being played or moving; a calm picture left alone draws every other frame */
    const calm = K.idle > 8 && Math.abs(K.rv) < .2 && K.mix >= 1 && !Object.keys(K.pts).length; K.skip = calm ? (K.skip + 1) % 2 : 0;
    heatStep(dt);
    if (!K.skip) { if (K.flat) flat(c); else render(); const fd = K.lastR ? (now - K.lastR) / 1000 : 0; K.lastR = now; if (!calm) adapt(dt, fd); else K.lastR = 0; }
    zonesDraw(c); };
  /* quality follows the phone: if frames run slow the picture renders at a lower resolution, and climbs back when there is room */
  /* (18 Dec 2026) each look has its own quality, starting at the phone's native resolution or at what this phone settled on
     for that look last time; it steps down only when frames stay slow, and one heavy look no longer leaves the next one
     soft. The governor is shared by every FidgetSpin experience (XP.quality, device/games/xp.js) */
  function adapt(dt, frameDt) { if (!K.qg) return; if (K.qg.frame(frameDt)) { resize(); render(); } }   /* draw again at once: a resized canvas is empty until drawn */
  function qualityFor(i) { K.qg = XP.quality('ks_' + VARS[i].id); K.q = K.qg.scale / Math.max(1, Math.min(3, devicePixelRatio || 1)); }
  g.test = { icons: size => iconsMake(size), grab: (nx = 12, ny = 24) => { if (!K.gl) return []; render(); const gl = K.gl, w = K.cv.width, h = K.cv.height, out = [], b = new Uint8Array(4); for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { gl.readPixels(Math.floor((x + .5) / nx * w), Math.floor((y + .5) / ny * h), 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, b); out.push(b[0], b[1], b[2], 255); } return out; }, K, VARS, zoneAt, artMap, voices, KIT, setVar, keyboard, iconsMake, rows: () => g.panelRows() };
  return g;
})();
