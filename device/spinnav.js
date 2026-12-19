/* ===== FidgetSpin on the home wheel: the spinners, chosen on the wheel (founder, 17 Dec 2026) =====
   The MindSpin wheel picks the experience; the experience is where you play. FidgetSpin is a category like Arcade:
   Select it and the outer ring holds the spinner families, the inner ring the spinners of the family you're on, and
   Select launches the highlighted spinner straight away. Selecting a family just hands the turn to the inner ring
   (it never drills in), so the wheel keeps its two rings.
       FidgetSpin › family › spinner
   It's all data: a new spinner is a new entry in a family's list, a new family a new entry in FAMS, with an open()
   that starts it however it wants (a frame on the wheel, a full-screen engine, anything), so families of very different
   spinners need no change to the wheel. Each spinner closes back to the wheel exactly where it was launched from. */
const SPINNERS = (() => {
  if (!DIRMODE || typeof ENT === 'undefined') return null;
  const fid = NODES.fidget; if (!fid) return null;
  const KS = (typeof GAMES !== 'undefined' && GAMES.has('kscope')) ? GAMES.kscope() : null;
  const kpic = id => `shots/fidget-k-${id}.jpg`;   /* the Kaleidoscope's own miniatures (the ones its looks wheel showed), saved once */
  const FAMS = [
    { id: 'classic', n: 'Classic spinners', full: 'Classic programmable spinners', ic: fid.ic, hue: fid.hue || '#ffd166', pics: ['shots/fidget-1.jpg', 'shots/fidget-2.jpg', 'shots/fidget-3.jpg'],
      kids: [{ id: 'fidgetspin', n: 'FidgetSpin', ic: fid.ic, hue: fid.hue || '#ffd166', pics: ['shots/fidget-1.jpg', 'shots/fidget-2.jpg', 'shots/fidget-3.jpg'], open: () => classic() }] },
    { id: 'multi', n: 'Multi-mechanism spinners', full: 'Multi-mechanism spinners', ic: 'i:gmspin', hue: '#e8c07d', pics: ['shots/fidget-mspin.jpg'], node: 'snd-mspin' },
    KS && { id: 'kscope', n: 'Kaleidoscopes', full: 'Kaleidoscopes', ic: 'i:gkscope', hue: '#c9a7ff', tri: true, pics: KS.looks.filter(v => !v.fam).map(v => kpic(v.id)),
      both: true, kids: look(v => !v.fam) }].filter(Boolean);
  /* a Kaleidoscope look on the wheel, by its place in the engine's list (saved picks are indices, so the list is only appended to) */
  function look(keep) { return KS.looks.map((v, i) => [v, i]).filter(([v]) => keep(v)).map(([v, i]) => ({ id: 'k-' + v.id, n: v.n, ic: 'pic:' + kpic(v.id), hue: v.hue, pics: [kpic(v.id)], ring: v.ring ? 1 : 0, open: () => { KS.setLook(i); GAMES.open('kscope', { direct: true }); } })); }
  /* Instruments (founder, 18 Dec 2026): the Kaleidoscope's Instrument editions (its own engine with the founder's artwork and
     each instrument's sound) are the Instruments collection on the wheel; trial 151's separate instrument experiences
     (inst.js) were rejected and stay in the code, off the wheel */
  const INSTK = KS ? look(v => v.fam === 'inst').map((k, i) => Object.assign(k, { ring: i < 9 ? 0 : 1 })) : [];   /* both rings, like Kaleidoscopes (founder, 18 Dec 2026): keys and strings outside; winds, brass and percussion inside */
  /* the collection registry (device/games/xp.js, 18 Dec 2026): the three families above are its first entries, in this order;
     Instruments, Nature, Architecture, Sports and Cosmos are registered there, hidden, and join the wheel by themselves once
     they hold a ready experience (a family of its own, one experience each on the wheel, opened by its open()). */
  const XP = GAMES.XP;
  if (XP) { FAMS.forEach((f, i) => XP.collection({ id: f.id, n: f.n, full: f.full, ic: f.ic, hue: f.hue, pics: f.pics, own: true, order: i }));
    XP.visible().filter(c => !c.own).forEach(c => FAMS.push({ id: c.id, n: c.n, full: c.full || c.n, ic: c.ic, hue: c.hue, pics: c.pics || [],
      kids: c.id === 'instruments' && INSTK.length ? INSTK : XP.items(c.id).map(e => ({ id: c.id + '-' + e.id, n: e.n, ic: e.ic, hue: e.hue || c.hue, pics: e.pics || [], open: e.open })) }));
    const fi = FAMS.find(f => f.id === 'instruments'); if (fi && INSTK.length) { fi.pics = INSTK.map(k => k.pics[0]); fi.full = 'Instrument kaleidoscopes'; fi.both = true; fi.tri = true; } }

  const cat = { id: 'sh-spin', kind: 'shelf', n: fid.n || 'FidgetSpin', ic: fid.ic, hue: fid.hue || '#ffd166', line: fid.line || 'Spinners to play.', parent: 'home', c: [], pics: { list: ['shots/fidget-1.jpg', 'shots/fidget-2.jpg', 'shots/fidget-3.jpg'] } };
  NODES[cat.id] = cat;
  FAMS.forEach(f => { const fn = { id: 'spf-' + f.id, kind: 'shelf', fam: true, n: f.n, ic: f.ic, hue: f.hue, line: f.full, parent: cat.id, c: [], pics: { tri: !!f.tri && f.pics.length > 1, list: f.pics } }; NODES[fn.id] = fn; cat.c.push(fn);
    if (f.node && NODES[f.node]) { const m = NODES[f.node]; m.parent = fn.id; m.pics = { list: f.pics }; fn.c.push(m); }   /* the Master Spinner keeps its own node, card and opener */
    (f.kids || []).forEach(k => { const xn = { id: 'spx-' + k.id, kind: 'spinx', n: k.n, ic: k.ic, hue: k.hue, parent: fn.id, pics: { list: k.pics }, open: k.open, ring: k.ring }; NODES[xn.id] = xn; fn.c.push(xn); });
    if (f.both) both(fn); });
  /* Kaleidoscopes (founder, 18 Dec 2026): Select opens the family and BOTH rings fill with kaleidoscopes, the bright ones on
     the outer ring, the calm ones on the inner ring. The two rings turn on their own: the inner ring is one shared list
     (spk-<family>), not the contents of whatever the outer ring is on, so turning the outer ring never moves it.
     Select plays the highlighted look of the ring you turned last. Every other family keeps its usual one-ring behaviour. */
  function both(fn) { const outer = fn.c.filter(x => !x.ring), inner = fn.c.filter(x => x.ring);
    const pn = { id: 'spk-' + fn.id, kind: 'shelf', n: fn.n, ic: fn.ic, hue: fn.hue, parent: fn.id, c: inner, pics: fn.pics }; NODES[pn.id] = pn;
    fn.both = true; fn.outer = outer; outer.forEach(x => { x.pair = pn.id; }); }
  /* the original FidgetSpin: the wheel itself becomes the spinner, as before; Home brings you back to this spot on the wheel */
  function classic() { pushHist(); clunk(); S.frame = 'fidget'; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); }
  const oh = BAND.has, oa = BAND.act, oc = BAND.card;
  BAND.has = t => !!(t && t.kind === 'spinx') || oh(t);
  BAND.act = t => t && t.kind === 'spinx' ? (t.open(), true) : oa(t);
  BAND.card = t => t && t.kind === 'spinx' ? '' : oc(t);
  ENT.setSpin(cat);   /* before the wheel is built: it fills its rings from ROOT itself */
  return { cat, FAMS, XP };
})();
