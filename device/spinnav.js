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
    KS && { id: 'kscope', n: 'Kaleidoscopes', full: 'Kaleidoscopes', ic: 'i:gkscope', hue: '#c9a7ff', tri: true, pics: KS.looks.map(v => kpic(v.id)),
      kids: KS.looks.map((v, i) => ({ id: 'k-' + v.id, n: v.n, ic: 'pic:' + kpic(v.id), hue: v.hue, pics: [kpic(v.id)], open: () => { KS.setLook(i); GAMES.open('kscope', { direct: true }); } })) }].filter(Boolean);

  const cat = { id: 'sh-spin', kind: 'shelf', n: fid.n || 'FidgetSpin', ic: fid.ic, hue: fid.hue || '#ffd166', line: fid.line || 'Spinners to play.', parent: 'home', c: [], pics: { list: ['shots/fidget-1.jpg', 'shots/fidget-2.jpg', 'shots/fidget-3.jpg'] } };
  NODES[cat.id] = cat;
  FAMS.forEach(f => { const fn = { id: 'spf-' + f.id, kind: 'shelf', fam: true, n: f.n, ic: f.ic, hue: f.hue, line: f.full, parent: cat.id, c: [], pics: { tri: !!f.tri && f.pics.length > 1, list: f.pics } }; NODES[fn.id] = fn; cat.c.push(fn);
    if (f.node && NODES[f.node]) { const m = NODES[f.node]; m.parent = fn.id; m.pics = { list: f.pics }; fn.c.push(m); }   /* the Master Spinner keeps its own node, card and opener */
    (f.kids || []).forEach(k => { const xn = { id: 'spx-' + k.id, kind: 'spinx', n: k.n, ic: k.ic, hue: k.hue, parent: fn.id, pics: { list: k.pics }, open: k.open }; NODES[xn.id] = xn; fn.c.push(xn); }); });
  /* the original FidgetSpin: the wheel itself becomes the spinner, as before; Home brings you back to this spot on the wheel */
  function classic() { pushHist(); clunk(); S.frame = 'fidget'; S.shuffle = false; fillRings(0); setFocus(0); commitView(true); }
  const oh = BAND.has, oa = BAND.act, oc = BAND.card;
  BAND.has = t => !!(t && t.kind === 'spinx') || oh(t);
  BAND.act = t => t && t.kind === 'spinx' ? (t.open(), true) : oa(t);
  BAND.card = t => t && t.kind === 'spinx' ? '' : oc(t);
  ENT.setSpin(cat);   /* before the wheel is built: it fills its rings from ROOT itself */
  return { cat, FAMS };
})();
