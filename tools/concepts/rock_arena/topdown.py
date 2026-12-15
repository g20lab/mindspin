# Rock Arena top-down design drawing (SVG -> PNG). Table units: u across 0..1, v down 0..1; drawn at 1000 x 2000.
import math
import os
ART=os.environ.get('ART')=='1'
M=0 if ART else 50; W=1000; H=2000
X=lambda u: M+u*W; Y=lambda v: M+v*H
def P(u,v): return f"{X(u):.1f},{Y(v):.1f}"
def path(pts, close=False): return "M"+" L".join(P(u,v) for u,v in pts)+(" Z" if close else "")
def smooth(pts):  # catmull-rom to bezier
    d=f"M{P(*pts[0])}"
    for i in range(len(pts)-1):
        p0=pts[max(0,i-1)]; p1=pts[i]; p2=pts[i+1]; p3=pts[min(len(pts)-1,i+2)]
        c1=(p1[0]+(p2[0]-p0[0])/6, p1[1]+(p2[1]-p0[1])/6); c2=(p2[0]-(p3[0]-p1[0])/6, p2[1]-(p3[1]-p1[1])/6)
        d+=f" C{P(*c1)} {P(*c2)} {P(*p2)}"
    return d
o=[]; a=o.append
a(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W+2*M}" height="{H+2*M}" viewBox="0 0 {W+2*M} {H+2*M}" font-family="Inter,Helvetica,Arial,sans-serif">')
a('''<defs>
<linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0b16"/><stop offset=".45" stop-color="#2a0d1e"/><stop offset="1" stop-color="#0c0610"/></linearGradient>
<radialGradient id="stageg"><stop offset="0" stop-color="#6b4a2a"/><stop offset=".7" stop-color="#3b2614"/><stop offset="1" stop-color="#1d120a"/></radialGradient>
<linearGradient id="riser" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a2a12"/><stop offset="1" stop-color="#2d1408"/></linearGradient>
<linearGradient id="beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c4" stop-opacity=".35"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></linearGradient>
<pattern id="truss" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M0 0 L18 18 M18 0 L0 18" stroke="#bfe9ff" stroke-width="2" opacity=".8"/></pattern>
<pattern id="cloth" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#1b1b1f"/><circle cx="4" cy="4" r="1.4" fill="#2e2e36"/></pattern>
<marker id="ar" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="context-stroke"/></marker>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
</defs>''')
a(f'<rect width="{W+2*M}" height="{H+2*M}" fill="#0b0a0d"/>')
# cabinet & playfield outline: flat top with a rounded top-left corner (the orbit), square top-right
outline=[(0,1)]+[(0,.08)]+[(.08-.08*math.cos(t),.08-.08*math.sin(t)) for t in [i*math.pi/2/10 for i in range(11)]]+[(1,0),(1,1)]
a(f'<path d="{path(outline,True)}" fill="url(#pf)" stroke="#c9ced6" stroke-width="7"/>')
# stage-floor art: light beams from the truss, crowd at the bottom
for x0,x1 in [(.30,.10),(.50,.42),(.70,.78)]:
    a(f'<path d="{path([(x0-.01,.0),(x0+.01,.0),(x1+.12,.86),(x1-.12,.86)],True)}" fill="url(#beam)" opacity=".5"/>')
for i in range(60):
    u=.02+i*.0163; h=.012+.01*abs(math.sin(i*1.7))
    a(f'<circle cx="{X(u):.0f}" cy="{Y(.93-h):.0f}" r="9" fill="#050306"/><rect x="{X(u)-9:.0f}" y="{Y(.93-h):.0f}" width="18" height="{(h+.07)*H:.0f}" fill="#050306"/>')
    if i%3==0: a(f'<rect x="{X(u)+6:.0f}" y="{Y(.92-h)-26:.0f}" width="5" height="22" fill="#050306" transform="rotate(-15 {X(u):.0f} {Y(.92-h):.0f})"/><circle cx="{X(u)+9:.0f}" cy="{Y(.92-h)-28:.0f}" r="3.5" fill="#fff6c8"/>')
# shooter lane, orbit lanes, walls
a(f'<rect x="{X(.93)}" y="{Y(.10)}" width="{.07*W}" height="{.9*H}" fill="#08070a" opacity=".85"/>')
walls=[[(.93,1),(.93,.10)], [(.86,.53),(.86,.22)], [(.075,.62),(.075,.34)], [(.115,.75),(.30,.865)], [(.805,.75),(.62,.865)]]
for w in walls: a(f'<path d="{path(w)}" stroke="#aeb6c2" stroke-width="9" fill="none" stroke-linecap="round"/>')
# Count-In lanes 1-2-3-4
for i,u in enumerate([.58,.66,.74,.82]):
    a(f'<path d="{path([(u-.04,.06),(u-.04,.11)])}" stroke="#d8c18a" stroke-width="8" stroke-linecap="round"/>')
    a(f'<circle cx="{X(u)}" cy="{Y(.09)}" r="15" fill="#ffd23e" opacity=".85"/><text x="{X(u)}" y="{Y(.09)+7}" font-size="20" font-weight="900" text-anchor="middle" fill="#1a0b16">{i+1}</text>')
a(f'<path d="{path([(.86,.06),(.86,.11)])}" stroke="#d8c18a" stroke-width="8" stroke-linecap="round"/>')
if not ART:
    a(f'<path d="{path([(.07,.06),(.35,.06),(.35,.27),(.29,.31),(.13,.31),(.07,.27)],True)}" fill="url(#riser)" stroke="#ff9a3e" stroke-width="6"/>')
    a(f'<path d="{path([(.07,.06),(.35,.06)])}" stroke="#ffd9a0" stroke-width="10"/>')
    for u,v,r,c in [(.21,.19,.05,'#d4202a'),(.13,.13,.035,'#d4202a'),(.29,.13,.035,'#d4202a')]:
        a(f'<circle cx="{X(u)}" cy="{Y(v)}" r="{r*W}" fill="{c}" stroke="#e6e6e6" stroke-width="6"/><circle cx="{X(u)}" cy="{Y(v)}" r="{r*W*.78}" fill="#f2ecdc"/>')
    for u in [.13,.21,.29]:
        a(f'<ellipse cx="{X(u)}" cy="{Y(.075)}" rx="30" ry="10" fill="#e8b830" stroke="#fff2b0" stroke-width="2"/>')
    for u,s in [(.155,1),(.255,-1)]:   # riser mini flippers
        a(f'<path d="M{X(u)},{Y(.29)} l{s*48},{24}" stroke="#f5f5f5" stroke-width="16" stroke-linecap="round"/><path d="M{X(u)},{Y(.29)} l{s*48},{24}" stroke="#ff2e2e" stroke-width="5" stroke-linecap="round"/>')
    a(f'<path d="{path([(.35,.15),(.40,.15),(.43,.20)])}" stroke="#ffb46a" stroke-width="22" fill="none" opacity=".6" stroke-linecap="round"/>')  # fill lane drop
if not ART:
    cx,cy,R=.50,.34,.13
    a(f'<circle cx="{X(cx)}" cy="{Y(cy)}" r="{R*W}" fill="url(#stageg)" stroke="#ffd23e" stroke-width="8"/>')
    for k in range(1,6): a(f'<circle cx="{X(cx)}" cy="{Y(cy)}" r="{R*W*k/6}" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>')
    gap=math.radians(70); a0=math.pi/2-gap/2
    a(f'<path d="M{X(cx)+math.cos(a0)*R*W:.1f},{Y(cy)+math.sin(a0)*R*W:.1f} A{R*W},{R*W} 0 0 1 {X(cx)+math.cos(a0+gap)*R*W:.1f},{Y(cy)+math.sin(a0+gap)*R*W:.1f}" stroke="#2a0d1e" stroke-width="14" fill="none"/>')
    for t in [0,2.1,4.2]: a(f'<circle cx="{X(cx)+math.cos(t)*R*W*.55:.0f}" cy="{Y(cy)+math.sin(t)*R*W*.55:.0f}" r="16" fill="none" stroke="#7d5dff" stroke-width="4" stroke-dasharray="6 5"/>')
    a(f'<circle cx="{X(cx)}" cy="{Y(cy)}" r="26" fill="#7d5dff" opacity=".85"/><text x="{X(cx)}" y="{Y(cy)+7}" font-size="18" font-weight="900" text-anchor="middle" fill="#fff">MAG</text>')
if not ART:
    for i in range(14):
        h=20+60*abs(math.sin(i*1.3)); a(f'<rect x="{X(.38)+i*17:.0f}" y="{Y(.175)-h:.0f}" width="12" height="{h:.0f}" fill="#3ef3ff" opacity=".7"/>')
if not ART:
    for u,v in [(.68,.15),(.80,.17),(.74,.255)]:
        a(f'<circle cx="{X(u)}" cy="{Y(v)}" r="{.044*W}" fill="#ffd23e" stroke="#e6e6e6" stroke-width="6"/><circle cx="{X(u)}" cy="{Y(v)}" r="{.03*W}" fill="#1a0b16"/><circle cx="{X(u)}" cy="{Y(v)}" r="12" fill="#ffd23e"/>')
if not ART:
    a(f'<rect x="{X(.74)}" y="{Y(.34)}" width="{.11*W}" height="{.13*H}" rx="8" fill="url(#cloth)" stroke="#8a8f99" stroke-width="5"/>')
    for v in [.37,.43]: a(f'<circle cx="{X(.795)}" cy="{Y(v)}" r="34" fill="#0d0d10" stroke="#555" stroke-width="5"/><circle cx="{X(.795)}" cy="{Y(v)}" r="12" fill="#2b2b33"/>')
    a(f'<circle cx="{X(.795)}" cy="{Y(.40)}" r="10" fill="#fff" opacity=".9"/>')
    for i in range(3):
        u=.69+i*.03; v=.505-i*.012; a(f'<rect x="{X(u)}" y="{Y(v)}" width="26" height="12" fill="#ff8c2a" stroke="#ffd08a" stroke-width="2" transform="rotate(-12 {X(u)} {Y(v)})"/>')
if not ART:
    a(f'<circle cx="{X(.13)}" cy="{Y(.48)}" r="22" fill="#000" stroke="#ff5a10" stroke-width="6"/>')
    for k in range(3): a(f'<path d="M{X(.17)+k*8},{Y(.47)} q8,-30 0,-55" stroke="#ff8a1a" stroke-width="5" fill="none" opacity="{.9-k*.25}"/>')
    a(f'<path d="{smooth([(.13,.48),(.12,.40),(.11,.30),(.10,.22)])}" stroke="#ffffff" stroke-width="16" fill="none" opacity=".25"/>')
if not ART:
    a(f'<path d="{path([(.40,.49),(.64,.49)])}" stroke="#3ef3ff" stroke-width="3" stroke-dasharray="8 6"/><rect x="{X(.49)}" y="{Y(.485)}" width="60" height="18" rx="9" fill="#c9fbff" filter="url(#glow)"/>')
    a(f'<path d="{path([(.45,.60),(.47,.47),(.53,.47),(.55,.60)],True)}" fill="#ffd23e" opacity=".22" stroke="#ffd23e" stroke-width="4"/>')
    a(f'<rect x="{X(.475)}" y="{Y(.615)}" width="50" height="30" rx="5" fill="#000" stroke="#b48cff" stroke-width="5" stroke-dasharray="7 5"/>')
if not ART:
    for u,v in [(.33,.55),(.37,.565)]: a(f'<rect x="{X(u)}" y="{Y(v)}" width="26" height="12" fill="#7dffb0" stroke="#e8fff0" stroke-width="2"/>')
    for u,v in [(.61,.565),(.65,.55)]: a(f'<rect x="{X(u)}" y="{Y(v)}" width="26" height="12" fill="#7d9bff" stroke="#e8eeff" stroke-width="2"/>')
if not ART:
    a(f'<circle cx="{X(.46)}" cy="{Y(.735)}" r="24" fill="#7d5dff" opacity=".85"/><text x="{X(.46)}" y="{Y(.735)+7}" font-size="17" font-weight="900" text-anchor="middle" fill="#fff">MAG</text>')
if not ART:
    a(f'<path d="{path([(.02,.48),(.07,.48)])}" stroke="#e6ebf2" stroke-width="12"/>')
if not ART:
    for tri,c in [([(.17,.645),(.255,.775),(.17,.735)],'#ff2e2e'),([(.75,.645),(.665,.775),(.75,.735)],'#ff2e2e')]:
        a(f'<path d="{path(tri,True)}" fill="{c}" stroke="#fff" stroke-width="5" opacity=".9"/>')
    for u,v,s,L in [(.30,.89,1,.15),(.62,.89,-1,.15),(.91,.585,-1,.125)]:
        dx=s*math.cos(.55)*L*W; dy=math.sin(.55)*L*W
        a(f'<path d="M{X(u)},{Y(v)} l{dx:.0f},{dy:.0f}" stroke="#f5f5f5" stroke-width="26" stroke-linecap="round"/><path d="M{X(u)},{Y(v)} l{dx:.0f},{dy:.0f}" stroke="#ff2e2e" stroke-width="7" stroke-linecap="round"/>')
# setlist inserts (8 concert stages)
for i in range(8):
    t=math.pi*(1.15+i*.1); a(f'<circle cx="{X(.46)+math.cos(t)*150:.0f}" cy="{Y(.86)+math.sin(t)*150:.0f}" r="17" fill="{["#3ef3ff","#7dffb0","#ffd23e","#ff9f43","#ff5d73","#ff5df0","#b48cff","#ffffff"][i]}" opacity=".9"/>')
# kickback + outlanes letters
a(f'<circle cx="{X(.06)}" cy="{Y(.93)}" r="16" fill="#ff5d73"/>')
for u,l in [(.06,'R'),(.14,'O'),(.79,'C'),(.87,'K')]: a(f'<circle cx="{X(u)}" cy="{Y(.80)}" r="15" fill="#ffd23e" opacity=".8"/><text x="{X(u)}" y="{Y(.80)+7}" font-size="18" font-weight="900" text-anchor="middle" fill="#1a0b16">{l}</text>')
if not ART:
    neck=[(.70,.60),(.765,.46),(.80,.28),(.76,.10),(.58,.035),(.34,.03),(.12,.035),(.05,.10),(.045,.30),(.05,.50),(.08,.66),(.125,.745)]
    a(f'<path d="{smooth(neck)}" stroke="#ffb02e" stroke-width="56" fill="none" opacity=".32" stroke-linecap="round"/>')
    a(f'<path d="{smooth(neck)}" stroke="#ffd27a" stroke-width="56" fill="none" opacity=".9" stroke-dasharray="3 22" stroke-linecap="butt"/>')   # frets
    a(f'<path d="{path([(.04,.04),(.12,.012),(.15,.05),(.10,.075)],True)}" fill="#c8862e" stroke="#ffd27a" stroke-width="4"/>')   # headstock
    for k in range(3): a(f'<circle cx="{X(.085)+k*22}" cy="{Y(.035)+k*-8}" r="5" fill="#e8e8e8"/>')
    rig=[(.27,.58),(.30,.45),(.36,.31),(.46,.17),(.60,.10),(.74,.11),(.885,.20),(.895,.36),(.88,.56),(.84,.745)]
    a(f'<path d="{smooth(rig)}" stroke="url(#truss)" stroke-width="46" fill="none" opacity=".95"/><path d="{smooth(rig)}" stroke="#bfe9ff" stroke-width="46" fill="none" opacity=".18"/>')
    a(f'<path d="{smooth(rig)}" stroke="#bfe9ff" stroke-width="3" fill="none"/>')
    a(f'<rect x="{X(.335)-14}" y="{Y(.31)-14}" width="28" height="28" fill="#ff5df0" stroke="#fff" stroke-width="3" transform="rotate(30 {X(.335)} {Y(.31)})"/>')  # diverter
if not ART:
    a(f'<path d="{smooth([(.50,.63),(.62,.66),(.80,.60),(.80,.42)])}" stroke="#b48cff" stroke-width="10" fill="none" stroke-dasharray="18 12" marker-end="url(#ar)"/>')
    a(f'<path d="{smooth([(.205,.31),(.20,.45),(.17,.62),(.13,.72)])}" stroke="#b48cff" stroke-width="10" fill="none" stroke-dasharray="18 12" marker-end="url(#ar)"/>')
if not ART:
    def arrow(pts,col,w=7,dash=None): a(f'<path d="{smooth(pts)}" stroke="{col}" stroke-width="{w}" fill="none" marker-end="url(#ar)" {"stroke-dasharray=\"%s\"" % dash if dash else ""} opacity=".95"/>')
    arrow([(.40,.85),(.60,.70),(.70,.61)],'#ffb02e')       # left flipper -> guitar neck
    arrow([(.55,.85),(.36,.70),(.27,.59)],'#bfe9ff')       # right flipper -> light rig
    arrow([(.50,.84),(.50,.62),(.50,.50)],'#ffd23e')       # center -> stage ramp
    arrow([(.55,.86),(.20,.70),(.045,.62),(.045,.40)],'#7dffb0')   # left orbit
    arrow([(.80,.62),(.55,.50),(.30,.40),(.14,.49)],'#ff8a5a',5,'10 8')   # upper flipper -> pyro pit
    arrow([(.13,.47),(.12,.36),(.11,.25)],'#ffffff',5,'4 8')  # VUK up
if not ART:
    calls=[(1,.46,.955),(2,.84,.555),(3,.20,.335),(4,.04,.17),(5,.39,.12),(6,.50,.245),(7,.585,.585),(8,.67,.475),(9,.52,.655),(10,.70,.66),(11,.80,.31),(12,.69,.55),(13,.62,.075),(14,.44,.355),(15,.26,.48),(16,.10,.53),(17,.01,.45),(18,.84,.115),(19,.565,.17),(20,.28,.525),(21,.70,.525),(22,.51,.775),(23,.10,.965),(24,.29,.255),(25,.20,.07)]
    for n,u,v in calls:
        a(f'<circle cx="{X(u)}" cy="{Y(v)}" r="23" fill="#ffffff" stroke="#111" stroke-width="3"/><text x="{X(u)}" y="{Y(v)+8}" font-size="22" font-weight="900" text-anchor="middle" fill="#111">{n}</text>')
a('</svg>')
open('art.svg' if ART else 'topdown.svg','w').write("\n".join(o)); print('ok')
