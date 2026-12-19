const LIST = [hoops, toss, skee, gallery, balloons, cans, ringtoss, archery, darts, derby, pens, bowl, golf, hockey, fish, maze, brick, pong, rocket, race, tour, rodeo, grid, pad, field, blaster, bubble, meteor, river, shoes, pinball, kscope, inst];   /* inst: the 18 FidgetSpin instruments (inst*.js), offWheel like kscope */   /* kscope (Kaleidoscope) lives in FidgetSpin, not on a game shelf: offWheel */   /* skate and surf: archived (off the wheel, code kept in skate.js and surf.js) */
Object.assign(P, {   // wheel icons for the games (24×24, stroked like the rest of the set)
  gcar: '<path d="M4 16v-3.5l2-4.5h12l2 4.5V16z"/><path d="M4 12.5h16"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="16.5" cy="17" r="1.8"/><path d="M8.5 9.5l1-1.5h5l1 1.5"/>',
  gbike: '<circle cx="6" cy="16" r="3.8"/><circle cx="18" cy="16" r="3.8"/><path d="M6 16l4-7h5l3 7M10 9l2 7h-6M14 5.5h2.5"/>',
  gskate: '<path d="M3 15.5h18"/><circle cx="7" cy="18.5" r="1.6"/><circle cx="17" cy="18.5" r="1.6"/><path d="M3 15.5c0-1 .5-1.8 1.5-1.8M21 15.5c0-1-.5-1.8-1.5-1.8"/><circle cx="12" cy="4" r="1.8"/><path d="M12 6v4.5l-3 3M12 10.5l3 3M9 8l3 1 3-1"/>',
  gsurf: '<path d="M2.5 18c3-1 5.5-1 8 0s5 1 8 0 3-.5 3-.5"/><path d="M4 15c1-6 6-10.5 12.5-10.5C13 7 12 10.5 13.5 14"/><path d="M8 13.5l10-3.5"/>',
  glasso: '<ellipse cx="14" cy="8" rx="6.5" ry="4"/><path d="M8 9.5c-1.5 2-2 5-1 8.5M7 18c1 1.5 3 2 4.5 1.5"/>',
  gbrick: '<rect x="3" y="4" width="5" height="3" rx=".5"/><rect x="9.5" y="4" width="5" height="3" rx=".5"/><rect x="16" y="4" width="5" height="3" rx=".5"/><rect x="6.2" y="8.5" width="5" height="3" rx=".5"/><rect x="12.8" y="8.5" width="5" height="3" rx=".5"/><circle cx="12" cy="15" r="1.5"/><path d="M7 20h10"/>',
  gpong: '<path d="M4 5v6M20 13v6"/><rect x="10.6" y="10.6" width="2.8" height="2.8"/><path d="M12 2.5v2M12 7v2M12 15v2M12 19.5v2"/>',
  grocket: '<path d="M12 2.5c2 1.5 3 4 3 7v7H9v-7c0-3 1-5.5 3-7z"/><path d="M9 13.5l-2.5 3v2.5H9M15 13.5l2.5 3v2.5H15M10.5 19.5l1.5 2 1.5-2"/>',
  ginfo: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/>', gsprout: '<path d="M12 20v-8M12 12c0-3.5-2.6-5.6-6.5-5.6 0 3.7 2.6 5.6 6.5 5.6zM12 14c0-3 2.2-4.8 5.6-4.8 0 3.2-2.2 4.8-5.6 4.8z"/>', gflame: '<path d="M12 21c3.6 0 6-2.4 6-6 0-4-3-6.2-4-9.5-1.6 2-2 3.6-1.8 5.4C10.6 10 10 8.4 10 7c-2.4 1.8-4 4.6-4 8 0 3.6 2.4 6 6 6z"/>',
  ggun: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>',
  gballoon: '<path d="M12 3c3.6 0 6 2.8 6 6.3 0 4-3.2 7.2-6 7.2s-6-3.2-6-7.2C6 5.8 8.4 3 12 3z"/><path d="M11 16.6l1 1.4 1-1.4M12 18c0 1.5 1.5 2 0 3.5"/><path d="M9.5 7.5c.6-1 1.4-1.4 2.3-1.6"/>',
  gtoss: '<path d="M6 10h12l-1.4 10.2a1.5 1.5 0 0 1-1.5 1.3H8.9a1.5 1.5 0 0 1-1.5-1.3z"/><path d="M5 10h14"/><circle cx="15.5" cy="4.5" r="2.4"/><path d="M14.4 3.6l1.6 1.2M16.4 3.4l-.8 2"/>',
  gdart: '<circle cx="11" cy="13" r="8"/><circle cx="11" cy="13" r="4.5"/><circle cx="11" cy="13" r="1.2"/><path d="M11 13l9.5-9.5M17.5 3.5h3v3"/>',
  garrow: '<circle cx="15" cy="9" r="6"/><circle cx="15" cy="9" r="2.5"/><path d="M3 21l12-12M3 21l1-4M3 21l4-1"/>',
  gcans: '<rect x="4" y="15" width="4.5" height="6" rx="1"/><rect x="9.75" y="15" width="4.5" height="6" rx="1"/><rect x="15.5" y="15" width="4.5" height="6" rx="1"/><rect x="6.9" y="8.5" width="4.5" height="6" rx="1"/><rect x="12.6" y="8.5" width="4.5" height="6" rx="1"/><circle cx="12" cy="4.5" r="2.5"/>',
  grings: '<path d="M10 3h4v4l2 3v11H8V10l2-3z"/><ellipse cx="12" cy="12" rx="7" ry="2.6"/>',
  gskee: '<path d="M3 21l6-12h6l6 12z"/><circle cx="12" cy="5.5" r="2.8"/><circle cx="12" cy="5.5" r=".9"/><circle cx="12" cy="17" r="1.6"/>',
  gfish: '<path d="M3 12c3-4.2 7.2-5.5 11.5-4.2 2.3.7 4 2.3 5 4.2-1 1.9-2.7 3.5-5 4.2C10.2 17.5 6 16.2 3 12z"/><path d="M3 12l-1.5-3M3 12l-1.5 3"/><circle cx="16" cy="11" r=".9"/>',
  ggolf: '<path d="M8 21V3l9 3.5L8 10"/><ellipse cx="11" cy="21" rx="7" ry="1.6"/><circle cx="16.5" cy="17.5" r="1.5"/>',
  gpuck: '<ellipse cx="9" cy="15" rx="6" ry="2.6"/><path d="M3 15v1.8c0 1.4 2.7 2.6 6 2.6s6-1.2 6-2.6V15"/><circle cx="17.5" cy="6.5" r="3.3"/><circle cx="17.5" cy="6.5" r="1.1"/>',
  ghoop: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5v17M6 6c3 2.8 3 9.2 0 12M18 6c-3 2.8-3 9.2 0 12"/>',
  gball: '<circle cx="12" cy="12" r="8.5"/><path d="M7.2 5c1.7 1.9 2.6 4.4 2.6 7s-.9 5.1-2.6 7M16.8 5c-1.7 1.9-2.6 4.4-2.6 7s.9 5.1 2.6 7"/><path d="M8.6 7.5l1.4-.4M9.6 10.5l1.4-.1M9.6 13.5l1.4.1M8.6 16.5l1.4.4M15.4 7.5l-1.4-.4M14.4 10.5l-1.4-.1M14.4 13.5l-1.4.1M15.4 16.5l-1.4.4"/>',
  ggoal: '<path d="M2.5 18.5V6.5h19v12"/><path d="M2.5 6.5l3 3h13l3-3M5.5 9.5v9M18.5 9.5v9M9 9.5v9M12 9.5v9M15 9.5v9M5.5 13h13M5.5 16h13"/>',
  gfield: '<circle cx="6" cy="6" r="2.6"/><circle cx="12" cy="6" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="12" cy="12" r="2.6"/><circle cx="18" cy="12" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="12" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/>',
  gbubble: '<circle cx="7" cy="7" r="3.2"/><circle cx="16" cy="7" r="3.2"/><circle cx="11.5" cy="15" r="3.2"/><circle cx="20" cy="15" r="2"/><circle cx="4" cy="15" r="2"/><path d="M6 6 l1 -1"/>',
  gpinball: '<path d="M4 20l5-3M20 20l-5-3"/><circle cx="12" cy="9" r="2.6"/><circle cx="7" cy="6" r="1.6"/><circle cx="17" cy="6" r="1.6"/><circle cx="12" cy="15" r="1.4"/>',
  gshoe: '<path d="M7 20V11a5 5 0 0 1 10 0v9"/><path d="M5 20h4M15 20h4"/><path d="M12 4v3"/>',
  griver: '<path d="M3 8c3-2 5 2 9 0s6-2 9 0"/><path d="M3 18c3-2 5 2 9 0s6-2 9 0"/><ellipse cx="12" cy="12.5" rx="3.2" ry="2.6"/><circle cx="10.6" cy="10" r="1"/><circle cx="13.4" cy="10" r="1"/>',
  gmeteor: '<path d="M5 8 L9 4 L15 5 L18 10 L15 15 L9 16 L5 13 Z"/><path d="M18 20 l2 -4 l-4 1 z"/><circle cx="4" cy="20" r="1"/><circle cx="21" cy="4" r="1"/>',
  gblast: '<path d="M12 3 L15 15 L12 17 L9 15 Z"/><path d="M12 10 L20 16 L17 18 L12 15 L7 18 L4 16 Z"/><circle cx="5" cy="5" r="1.2"/><circle cx="19" cy="7" r="1.2"/><circle cx="8" cy="21" r=".9"/><circle cx="17" cy="21" r=".9"/>',
  gpad: '<rect x="3" y="4" width="18" height="16" rx="2"/><rect x="5" y="10" width="3.5" height="3.5" rx=".6"/><rect x="9.5" y="10" width="3.5" height="3.5" rx=".6"/><rect x="14" y="10" width="3.5" height="3.5" rx=".6"/><rect x="5" y="15" width="3.5" height="3.5" rx=".6"/><rect x="9.5" y="15" width="3.5" height="3.5" rx=".6"/><rect x="14" y="15" width="3.5" height="3.5" rx=".6"/><circle cx="7" cy="7" r="1"/><circle cx="11" cy="7" r="1"/>',
  ggrid: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="9.5" y="3" width="5" height="5" rx="1"/><rect x="16" y="3" width="5" height="5" rx="1"/><rect x="3" y="9.5" width="5" height="5" rx="1"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><rect x="16" y="9.5" width="5" height="5" rx="1"/><rect x="3" y="16" width="5" height="5" rx="1"/><rect x="9.5" y="16" width="5" height="5" rx="1"/><rect x="16" y="16" width="5" height="5" rx="1"/>',
  gpin: '<path d="M12 2.6c-1.5 0-2.2 1.2-2.2 2.5 0 1.4.9 2.2.9 3.2 0 1.3-3 3.7-3 7.8 0 2.7 1.6 5.3 4.3 5.3s4.3-2.6 4.3-5.3c0-4.1-3-6.5-3-7.8 0-1 .9-1.8.9-3.2 0-1.3-.7-2.5-2.2-2.5z"/><path d="M10.6 8.6h2.8"/>',
  gkscope: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M12 7.5l3.9 2.25v4.5L12 16.5l-3.9-2.25v-4.5z"/>',
  gmaze: '<rect x="3" y="3" width="18" height="18" rx="2.5"/><path d="M7.5 3v8.5H12M16.5 7.5V17h-5M7.5 15.5V21M12 7.5h0"/><circle cx="15" cy="12.5" r="1.4"/>' });

/* ---------- the overlay: canvas, top bar, start and finish panels ---------- */
function dom() {
  if (G.el) return; const d = document.createElement('div'); d.id = 'gx';
  d.innerHTML = '<canvas id="gxc"></canvas><div class="gxbar"><button id="gxx" aria-label="Home: back to the wheel"><i></i></button><div id="gxt"></div><div id="gxmw"><button id="gxks" hidden aria-label="Slide the keyboard away or back"><svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h1M9.5 10h1M13 10h1M16.5 10h1M7 14h10"/></svg></button><button id="gxmu" hidden aria-label="Music"><svg viewBox="0 0 24 24"><path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="15.5" r="2.6"/></svg></button><button id="gxgr" hidden aria-label="Sounds and beat"><svg viewBox="0 0 24 24"><path d="M5 4v16M12 4v16M19 4v16"/><circle cx="5" cy="9" r="2.4"/><circle cx="12" cy="15" r="2.4"/><circle cx="19" cy="7" r="2.4"/></svg></button><button id="gxlp" hidden aria-label="Loop pedal"><svg viewBox="0 0 24 24"><path d="M17 3l3 3-3 3"/><path d="M20 6H8a4 4 0 0 0-4 4v1"/><path d="M7 21l-3-3 3-3"/><path d="M4 18h12a4 4 0 0 0 4-4v-1"/><circle class="dot" cx="12" cy="12" r="2.6"/></svg></button></div><div id="gxm" role="group" aria-label="How to play"><button data-in="motion">Motion</button><button data-in="touch">Touch</button><button data-in="level" aria-label="Re-level the phone">⟲</button></div></div><div id="gxp"></div>';
  document.body.appendChild(d); G.el = d; G.cv = d.querySelector('#gxc'); G.c = G.cv.getContext('2d');
  const pt = e => { const r = G.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() }; };
  G.cv.addEventListener('pointerdown', e => { e.preventDefault();
    if (barEdge(e)) { G.skipPtr = e.pointerId; return; }   /* the hidden toolbar comes back with a touch at the very top; that touch plays nothing */
    try { G.cv.setPointerCapture(e.pointerId); } catch (er) {} if (G.on && !G.panel && STAGE.down(pt(e), e.pointerId)) return;   /* Jam mode: the tiles at the edges take their own touches (the loop circles by the table row too) */
    if (nearWorldBar(e)) { G.skipPtr = e.pointerId; return; }   /* a touch on the table that just misses the table buttons must not start the game */
    if (G.ptr != null) { if (G.on && !G.panel && G.cur.multi && G.cur.down2) G.cur.down2(pt(e), e.pointerId); return; } G.ptr = e.pointerId; const p = pt(e); G.hist = [p]; if (G.on && !G.panel && G.cur.down) G.cur.down(p); });
  G.cv.addEventListener('pointermove', e => { if (STAGE.owns(e.pointerId)) { STAGE.move(pt(e), e.pointerId); return; } if (e.pointerId !== G.ptr) { if (G.on && !G.panel && G.cur.multi && G.cur.move2) G.cur.move2(pt(e), e.pointerId); return; } const p = pt(e); G.hist.push(p); if (G.hist.length > 40) G.hist.shift(); if (G.on && !G.panel && G.cur.move) G.cur.move(p); });
  const up = e => { if (e.pointerId === G.skipPtr) { G.skipPtr = null; return; } if (STAGE.owns(e.pointerId)) { STAGE.up(e.pointerId); return; } if (e.pointerId !== G.ptr) { if (G.cur && G.cur.multi && G.cur.up2) G.cur.up2(pt(e), e.pointerId); return; } G.ptr = null; const p = pt(e); G.hist.push(p); if (G.on && !G.panel && G.cur.up) G.cur.up(p, swipe()); };
  G.cv.addEventListener('pointerup', up); G.cv.addEventListener('pointercancel', up);
  { const hx = d.querySelector('#gxx'); let shut = 0;   /* home on the first touch: the game's own touch handling can swallow a plain tap on iPhone */
    hx.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (shut) return; shut = 1; hap(); close(); setTimeout(() => { shut = 0; }, 400); });
    hx.addEventListener('touchstart', e => { e.preventDefault(); }, { passive: false });   /* no ghost tap on the wheel underneath */
    hx.addEventListener('click', e => { e.stopPropagation(); if (!shut && G.el.classList.contains('on')) close(); }); }
  d.querySelector('#gxmu').onclick = e => { e.stopPropagation(); MUS.setOn(!MUS.M.on); hap(); };
  d.querySelector('#gxks').onclick = e => { e.stopPropagation(); STAGE.slide(); };
  d.querySelector('#gxgr').onclick = e => { e.stopPropagation(); MUS.sheet(); };
  { const lp = d.querySelector('#gxlp'); let hold = 0, held = false;   /* tap: record / loop / record on top; hold: the tracks */
    lp.addEventListener('pointerdown', e => { e.stopPropagation(); held = false; clearTimeout(hold); hold = setTimeout(() => { held = true; hap(); if (MUS.LP.len) MUS.lpTray(true); else { const n = G.cur && G.cur.stopHeld ? G.cur.stopHeld() : 0; MUS.lpClear(); toast(n ? 'Loop cleared · held notes let go' : 'Loop cleared', 1400); } }, 600); });   /* hold: the loop's tracks (undo, mute, erase, clear all) */
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => lp.addEventListener(ev, () => clearTimeout(hold)));
    lp.onclick = e => { e.stopPropagation(); if (held) return; MUS.loop(); hap(); }; }
  /* the Motion | Touch switch, always on screen; ⟲ re-levels the phone in motion mode */
  /* when the phone refuses motion, say plainly why and how to turn it back on, in a card that stays until it is closed */
  G.motionHelp = () => { let h = G.el.querySelector('#gxmh'); if (!h) { h = document.createElement('div'); h.id = 'gxmh'; G.el.appendChild(h); h.addEventListener('click', e => { e.stopPropagation(); if (e.target.closest('[data-mhx]')) h.classList.remove('on'); }); ['pointerdown', 'touchstart'].forEach(ev => h.addEventListener(ev, e => e.stopPropagation())); }
    const inApp = !/Safari\//.test(navigator.userAgent) || /CriOS|FxiOS|Instagram|FBAN|FBAV/.test(navigator.userAgent);
    h.innerHTML = `<div class="gxmhc"><b>Motion is switched off for this page</b><p>The phone said no to motion, so the game is on Touch.</p><ol>${inApp ? '<li>This page is open inside another app. Tap the ⋯ or share button and choose <b>Open in Safari</b>.</li>' : ''}<li>Close Safari completely (swipe it away), open the link again, and tap <b>Allow</b> when it asks about motion.</li><li>If it never asks: Settings › Apps › Safari, and turn on <b>Motion &amp; Orientation Access</b>.</li></ol><button data-mht="1">Try motion again</button><button data-mhx="1" class="sec">Keep Touch</button><p class="why">Safari's answer: ${esc(MO.why || 'none')}</p></div>`; h.classList.add('on'); };
  /* "Try motion again" asks the phone straight from the tap, which is what Safari needs to show its question */
  G.el.addEventListener('click', e => { const t = e.target.closest && e.target.closest('#gxmh [data-mht]'); if (!t) return; e.stopPropagation(); motionAsk(ok => { const h = G.el.querySelector('#gxmh'); if (ok) { h.classList.remove('on'); G.mode = 'motion'; recenter(); chip(); toast('Motion on', 1600); } else G.motionHelp(); }); }, true);
  d.querySelector('#gxm').onclick = e => { const b = e.target.closest('[data-in]'); if (!b) return; const k = b.dataset.in;
    if (k === 'level') { recenter(); toast('Level set. Hold the phone like this to aim straight.', 1800); return; }
    if (k === 'touch') { G.mode = 'touch'; chip(); toast('Touch controls', 1200); return; }
    if (G.mode === 'motion') { recenter(); return; }
    motionAsk(ok => { if (ok) { G.mode = 'motion'; recenter(); chip(); toast('Motion on. Hold the phone how you like; that’s straight ahead.', 2400); } else G.motionHelp(); }); };
  d.querySelector('#gxp').addEventListener('click', e => { const jm = e.target.closest('[data-jam]'); if (jm) { store.set('jam_' + G.cur.id, jm.dataset.jam === '1'); hap(); return redraw(); } const wv = e.target.closest('[data-world]'); if (wv) { G.cur.setWorld(+wv.dataset.world); hap(); worldBar(); return redraw(); } const gm = e.target.closest('[data-gm]'); if (gm) { G.gm = +gm.dataset.gm; store.set('gmode_' + G.cur.id, G.gm); hap(); return redraw(); }
    const lv = e.target.closest('[data-lvl]'); if (lv) { G.diff = +lv.dataset.lvl; store.set('gdiff_' + G.cur.id, G.diff); hap();
      if (mOK()) return motionAsk(ok => { G.mode = ok ? 'motion' : 'touch'; if (ok) recenter(); begin(); }); G.mode = 'touch'; return begin(); }
    const dv = e.target.closest('[data-diff]'); if (dv) { G.diff = +dv.dataset.diff; store.set('gdiff_' + G.cur.id, G.diff); hap(); G.el.querySelectorAll('#gxp [data-diff]').forEach(x => x.classList.toggle('on', x === dv)); return; }
    const b = e.target.closest('[data-go]'); if (!b) return; const go = b.dataset.go;
    if (go === 'exit') return close(); if (go === 'touch') { G.mode = 'touch'; return begin(); }
    if (go === 'motion') return motionAsk(ok => { if (ok) { G.mode = 'motion'; recenter(); begin(); } else { G.mode = 'touch'; begin(); G.motionHelp(); } });
    if (go === 'again') begin();
    if (go === 'resume') { hidePanel(); G.last = performance.now(); }
    if (go === 'ini') { const inp = G.el.querySelector('#gxini'), v = (inp.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 3) || 'YOU'; store.set('ginit', v); const t = top(G.cur); if (t[G.rank]) { t[G.rank].i = v; store.set('gt_' + skey(G.cur), t); }
      const ol = G.el.querySelector('#gxp .gxtop'); if (ol) ol.outerHTML = topHTML(G.cur, G.rank); inp.blur(); inp.value = ''; inp.remove(); const box = G.el.querySelector('#gxp .gxini'); if (box) box.innerHTML = '<b>Saved as ' + esc(v) + ' at #' + (G.rank + 1) + ' ✓</b>'; SFX.chime(); } });
  d.querySelector('#gxp').addEventListener('keydown', e => e.stopPropagation(), true);
  d.querySelector('#gxp').addEventListener('click', e => { const rd = e.target.closest('[data-rdiff]'); if (!rd) return; e.stopPropagation(); G.diff = +rd.dataset.rdiff; store.set('gdiff_' + G.cur.id, G.diff); begin(); toast(G.cur.n + ' restarted on ' + DIFFN[G.diff] + '.', 1800); }, true);
  d.querySelector('#gxt').addEventListener('click', () => { if (!G.on || G.panel) return; pausePanel(); });
  addEventListener('resize', () => { if (G.on) size(); });
  document.addEventListener('visibilitychange', () => { G.last = performance.now(); });
  addEventListener('keydown', e => { if (G.on && e.key === 'Escape') close(); }, true);
}
function swipe() { const h = G.hist, a = h[0], b = h[h.length - 1]; let k = h.length - 1; while (k > 0 && b.t - h[k - 1].t < 90) k--; const r0 = h[Math.max(0, k - 1)], dt = Math.max(16, b.t - r0.t) / 1000;
  const cx = b.x - a.x, cy = b.y - a.y, L = Math.hypot(cx, cy) || 1; let cur = 0; h.forEach(p => { const s = ((p.x - a.x) * cy - (p.y - a.y) * cx) / L; if (Math.abs(s) > Math.abs(cur)) cur = s; });
  return { dx: cx, dy: cy, len: L, vx: (b.x - r0.x) / dt, vy: (b.y - r0.y) / dt, dur: (b.t - a.t) / 1000, curve: -cur / L, a, b }; }
function size() { const vw = innerWidth, vh = innerHeight, w = G.cur && G.cur.wide ? vw : Math.min(vw, Math.round(vh * .62));   /* a game that can use a sideways phone (the Drum Pad) gets the full width */ G.W = w; G.H = vh; G.dpr = Math.min(3, devicePixelRatio || 1);
  G.cv.width = Math.round(w * G.dpr); G.cv.height = Math.round(vh * G.dpr); G.cv.style.width = w + 'px'; G.cv.style.height = vh + 'px'; G.cur.lay && G.cur.lay(); STAGE.lay(); }
const mOK = () => canMotion() && !(G.cur && G.cur.touchOnly);   /* a game can be touch-only (Pinball, founder 15 Dec) */
function chip() { const m = G.el.querySelector('#gxm'); m.style.display = G.cur && G.cur.touchOnly ? 'none' : ''; m.classList.toggle('mo', G.mode === 'motion'); m.classList.toggle('nomo', !mOK()); m.querySelectorAll('[data-in]').forEach(b => b.classList.toggle('on', b.dataset.in === G.mode)); }
const DIFFN = ['Easy', 'Normal', 'Hard'], bkey = g => 'gb_' + g.id + (g.modes && G.gm ? '_m' + G.gm : '') + (g.perWorldBest && g.world() ? '_w' + g.world() : '') + (G.diff === 1 ? '' : '_d' + G.diff), MD = g => g.modes ? Object.assign({}, g, g.modes[G.gm] || g.modes[0]) : g;   /* best scores are kept per difficulty */
const bestTxt = g => { const b = store.get(bkey(g), null); return (g.modes ? MD(g).n + ' · ' : '') + (G.diff === 1 ? '' : DIFFN[G.diff] + ' · ') + (b == null ? 'No score yet. Set the first one.' : MD(g).best.fmt(b)); };
/* games with a Jam mode get a Play | Jam switch on their start screen */
const jamRow = g => STAGE.has(g) && !KM() ? `<div class="gxdiff gxmode" role="group" aria-label="Jam"><button data-jam="0" class="${store.get('jam_' + g.id, false) ? '' : 'on'}">Play</button><button data-jam="1" class="${store.get('jam_' + g.id, false) ? 'on' : ''}">Jam</button></div>` : '';
const modeRow = g => g.modes ? `<div class="gxdiff gxmode" role="group" aria-label="Mode">${g.modes.map((m, i) => `<button data-gm="${i}" class="${i === G.gm ? 'on' : ''}">${esc(m.n)}</button>`).join('')}</div>` : '';
/* for games that come in worlds: the worlds as buttons along the bottom of the game, usable between throws */
/* a guard band round the world buttons (40px above and below, the whole width): touches there belong to the buttons, never to the game */
function nearWorldBar(e) { const w = G.el && G.el.querySelector('#gxwd'); if (!w || !G.cur || G.cur.id !== 'pinball' || w.hidden || w.classList.contains('off')) return false; const r = w.getBoundingClientRect(); return e.clientY > r.top - 40 && e.clientY < r.bottom + 40; }
function worldBar() { let w = G.el.querySelector('#gxwd'); if (!w) { w = document.createElement('div'); w.id = 'gxwd'; w.setAttribute('role', 'group'); w.setAttribute('aria-label', 'World'); G.el.appendChild(w);
    ['pointerdown', 'pointerup', 'touchstart'].forEach(ev => w.addEventListener(ev, e => e.stopPropagation()));
    let t0 = null; w.addEventListener('pointerdown', e => { t0 = { x: e.clientX, y: e.clientY, s: w.scrollLeft, t: performance.now(), moved: 0 }; });
    w.addEventListener('pointermove', e => { if (t0) t0.moved = Math.max(t0.moved, Math.hypot(e.clientX - t0.x, e.clientY - t0.y)); });
    w.addEventListener('scroll', () => { if (t0) t0.moved = 99; }, { passive: true });
    w.addEventListener('click', e => { e.stopPropagation(); const clean = !t0 || !G.cur || G.cur.id !== 'pinball' || (t0.moved < 10 && Math.abs(w.scrollLeft - t0.s) < 4 && performance.now() - t0.t < 700); t0 = null; if (!clean) return;   /* only a clean tap picks a table; a swipe just scrolls the list */
      const b = e.target.closest('[data-w]'); if (!b || !G.cur.canSwitch || !G.cur.canSwitch()) return; G.cur.setWorld(+b.dataset.w); hap(); worldBar(); }); }
  const g = G.cur; if (!g || !g.worlds) { w.hidden = true; return; } w.hidden = false; w.classList.toggle('pin', g.id === 'pinball');
  w.innerHTML = g.worlds().map((n, i) => `<button data-w="${i}" class="${i === g.world() ? 'on' : ''}">${esc(n)}</button>`).join(''); const on = w.querySelector('.on'); if (on && w.scrollWidth > w.clientWidth) w.scrollLeft = on.offsetLeft - (w.clientWidth - on.offsetWidth) / 2; }
const worldRow = g => g.worlds ? `<div class="gxdiff gxworld" role="group" aria-label="World">${g.worlds().map((n, i) => `<button data-world="${i}" class="${i === g.world() ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : '';
const diffRow = () => KM() ? '' : `<div class="gxdiff" role="group" aria-label="Difficulty">${DIFFN.map((n, i) => `<button data-diff="${i}" class="${i === G.diff ? 'on' : ''}">${n}</button>`).join('')}</div>`;
/* ---------- scores: every finished game goes into your history; good ones go on a Top 10 with initials ---------- */
const skey = (g, d = G.diff, m = G.gm) => g.id + (g.modes && m ? '_m' + m : '') + (d === 1 ? '' : '_d' + d);
const hist = (g, d, m) => store.get('gh_' + skey(g, d, m), []) || [], top = (g, d, m) => store.get('gt_' + skey(g, d, m), []) || [];
const when = ts => { const d = new Date(ts), n = new Date(), days = Math.floor((n - d) / 864e5); return days < 1 && d.getDate() === n.getDate() ? 'Today ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : days < 7 ? d.toLocaleDateString([], { weekday: 'short' }) + ' ' + d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString(); };
function record(g, r) { const k = skey(g), h = hist(g); h.unshift({ s: r.score, h: r.head, d: Date.now(), m: G.mode }); store.set('gh_' + k, h.slice(0, 60));
  if (r.score == null || (!r.score && MD(g).best.better(1, 0))) return -1;   /* a zero is a try, not a high score */
  const t = top(g), e = { s: r.score, i: store.get('ginit', '') || 'YOU', d: Date.now() }, better = MD(g).best.better;
  let at = t.findIndex(x => better(e.s, x.s)); if (at < 0) at = t.length; if (at >= 10) return -1; t.splice(at, 0, e); store.set('gt_' + k, t.slice(0, 10)); return at; }
const fmtS = (g, s) => { const f = MD(g).best.fmt(s); return f.replace(/^(Best|Best round|Best haul|High score|Most mazes cleared|Highest level beaten|Shootouts won):\s*/i, ''); };
function topHTML(g, hi) { const t = top(g); if (!t.length) return ''; return `<ol class="gxtop">${t.map((e, i) => `<li class="${i === hi ? 'me' : ''}"><b>${i + 1}</b><span>${esc(e.i)}</span><em>${esc(fmtS(g, e.s))}</em></li>`).join('')}</ol>`; }

/* ---------- the games in the wheel: select a game and its rings hold Play, How to play, difficulty, modes, your scores, the Top 10 ---------- */
const GN = {}, KM = () => typeof KIDS !== 'undefined' && KIDS.on(), gd = id => KM() ? 0 : store.get('gdiff_' + id, 1);   /* Kids Mode: every game stays on Easy */
function node(id, kind, props, nameFn) { if (NODES[id]) return NODES[id]; const o = Object.assign({ id, kind }, props); if (nameFn) Object.defineProperty(o, 'n', { get: nameFn, enumerable: true }); NODES[id] = o; return o; }
function kids(n) {
  const g = LIST.find(x => x.id === n.game); if (!g) return [];
  const d = gd(g.id), m = store.get('gmode_' + g.id, 0) || 0, base = 'ga-' + g.id + '-';
  if (n.kind === 'game') { const out = [];
    /* a game that comes in versions (Pinball's tables, Bowling's worlds): the inner ring starts with the versions; landing on one shows
       its picture and name above, Select starts that version. The ring opens on the version last played. */
    if (g.worlds && !KM()) { const W = g.worlds(), full = g.worldNames ? g.worldNames() : W; W.forEach((wn, i) => out.push(node(base + 'w' + i, 'gact', { act: 'world', val: i, game: g.id, parent: n.id, ic: 'i:' + g.ic, hue: g.hue, n: full[i] })));
      if (S.mem[n.id] == null) S.mem[n.id] = g.world ? g.world() : 0; if (g.id === 'pinball') return out; }   /* Pinball: the inner ring is the tables, nothing else */
    (g.modes || []).forEach((md, i) => out.push(node(base + 'm' + i, 'gact', { act: 'mode', val: i, game: g.id, parent: n.id, ic: 'i:' + g.ic, hue: g.hue }, () => md.n + ((store.get('gmode_' + g.id, 0) || 0) === i ? '  ✓' : ''))));
    out.push(node(base + 'play', 'gact', { act: 'play', game: g.id, parent: n.id, ic: 'i:' + g.ic, hue: g.hue, n: 'Play' }));
    return out; }
  if (n.act === 'hist') { const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const h = hist(g, d, m), out = h.map((e, i) => node('gh-' + g.id + '-' + skey(g, d, m) + '-' + e.d, 'gact', { act: 'row', game: g.id, parent: n.id, ic: 'i:clock', hue: g.hue, row: e, n: (e.s == null ? e.h : fmtS(g, e.s)) + ' · ' + when(e.d) })); G.diff = dd; G.gm = mm; return out; }
  if (n.act === 'top') { const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const t = top(g, d, m), out = t.map((e, i) => node('gt-' + g.id + '-' + skey(g, d, m) + '-' + i + '-' + e.d, 'gact', { act: 'trow', game: g.id, parent: n.id, ic: 'i:star', hue: g.hue, row: e, rank: i + 1, n: '#' + (i + 1) + ' ' + e.i + ' · ' + fmtS(g, e.s) })); G.diff = dd; G.gm = mm; return out; }
  return [];
}
function rewheel() { try { fillRings(0, RG.map(r => Math.round(r.pos))); refreshImages(); } catch (e) {} }
function act(t) { const g = LIST.find(x => x.id === t.game); if (!g) return;
  if (t.act === 'play') return open(g.id);   /* the start screen: Play or Jam, version, level, motion or touch */
  if (t.act === 'world') { if (g.worldKey) store.set(g.worldKey, t.val); else if (g.setWorld) g.setWorld(t.val); S.mem[t.parent] = t.val; return open(g.id, g.id === 'pinball' ? { level: true } : null); }   /* start that version */
  if (t.act === 'how') return open(g.id);
  if (t.act === 'diff') { store.set('gdiff_' + g.id, t.val); hap(); toast(g.n + ': ' + DIFFN[t.val] + '. Select Play to start.', 2200); return rewheel(); }
  if (t.act === 'mode') { store.set('gmode_' + g.id, t.val); hap(); return open(g.id); }   /* picking a mode starts it */
  if (t.act === 'hist' || t.act === 'top') { const k = kids(t); if (!k.length) return toast(t.act === 'hist' ? 'No games yet at this level. Select Play.' : 'The Top 10 is empty. Be the first on it.', 2600); return enter(t); }
  if (t.act === 'row' || t.act === 'trow') return toast(t.n, 2400); }
function actCard(t) { const g = LIST.find(x => x.id === t.game), d = gd(g.id), m = store.get('gmode_' + g.id, 0) || 0; const dd = G.diff, mm = G.gm; G.diff = d; G.gm = m; const M = MD(g);
  let k = 'Play · ' + g.n, h = t.n, s = '', hint = '', extra = '';
  if (t.act === 'world') { k = g.n; s = g.worldTags ? g.worldTags()[t.val] : M.tag; hint = 'Press Select to play this one.'; }
  else if (t.act === 'play') { s = M.tag; hint = 'Press Select to play.'; }
  else if (t.act === 'how') { s = M.tag; extra = '<b>With motion:</b> ' + esc(M.how.motion) + '<br><b>With touch:</b> ' + esc(M.how.touch); hint = 'Press Select to open the start screen.'; }
  else if (t.act === 'diff') { s = ['Gentler and more forgiving: made to be won.', 'The standard game.', 'For when Normal gets easy.'][t.val] + ' Best scores are kept separately for each level.'; hint = d === t.val ? 'This is the current level.' : 'Press Select to switch to ' + DIFFN[t.val] + '.'; }
  else if (t.act === 'mode') { s = g.modes[t.val].tag; hint = 'Press Select to play.'; }
  else if (t.act === 'hist') { const hh = hist(g, d, m); s = hh.length ? hh.length + ' game' + (hh.length === 1 ? '' : 's') + ' on ' + DIFFN[d] + (g.modes ? ' · ' + g.modes[m].n : '') + '. Most recent: ' + (hh[0].s == null ? hh[0].h : fmtS(g, hh[0].s)) + ', ' + when(hh[0].d) + '.' : 'No games yet on ' + DIFFN[d] + '.'; hint = hh.length ? 'Press Select to go through them one by one.' : ''; }
  else if (t.act === 'top') { s = DIFFN[d] + (g.modes ? ' · ' + g.modes[m].n : '') + ' on this device.'; extra = topHTML(g, -1) || 'No scores yet. The first game you finish puts you on it.'; hint = top(g, d, m).length ? 'Press Select to step through the board.' : ''; }
  else if (t.act === 'row') { const e = t.row; s = (e.h || '') + ' · ' + when(e.d) + (e.m ? ' · played with ' + e.m : ''); }
  else if (t.act === 'trow') { const e = t.row; s = 'Number ' + t.rank + ' on the ' + DIFFN[d] + ' board, by ' + e.i + ', ' + when(e.d) + '.'; }
  G.diff = dd; G.gm = mm;
  return `<div class="stub" style="--h:${g.hue}"><div class="glyph">${svgI(g.ic)}</div></div><div class="card"><div class="k">${esc(k)}</div><h2>${esc(h)}</h2><div class="s">${esc(s)}</div>${extra ? `<div class="src gxcardx">${extra}</div>` : ''}${hint ? hintL(hint) : ''}</div>`; }
const verb = t => ({ world: 'Play', play: 'Play', how: 'Open', diff: 'Set', mode: 'Play', hist: 'Enter', top: 'Enter', row: '—', trow: '—' })[t.act] || 'Open';

function redraw() { if (G.pk === 'end') endCard(); else intro(); }
function panel(html) { const p = G.el.querySelector('#gxp'); p.innerHTML = html; p.classList.add('on'); G.panel = true; G.el.classList.add('pnl'); }
function hidePanel() { G.el.querySelector('#gxp').classList.remove('on'); G.panel = false; G.el.classList.remove('pnl'); G.pk = null; }
const icon = g => `<div class="gxic" style="--h:${g.hue}">${svgI(g.ic)}</div>`;
const canMotion = () => typeof DeviceMotionEvent !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
/* motion became the default; anyone who last played by touch starts on motion once, after that we remember their choice again */
if (!store.get('gpm_v2', false)) { store.set('gpm', 'motion'); store.set('gpm_v2', true); }
/* the level prompt (Pinball, from its table on the wheel): the table's name and three big buttons; tapping one starts it */
function levelAsk() { const g = G.cur, wi = g.world ? g.world() : 0, wn = g.worldNames ? g.worldNames()[wi] : g.n, LV = [['Easy', 'gsprout', '#6ee7a8'], ['Normal', 'leaf', '#ffd166'], ['Hard', 'gflame', '#ff6b7d']];
  panel(`<div class="gxcard gxlv"><div class="shot" style="background-image:url('shots/${g.id}-w${wi}.jpg')"><h2>${esc(wn)}</h2></div>
    <div class="lv" role="group" aria-label="Level">${LV.map(([n, ic, c], i) => `<button data-lvl="${i}" class="${i === G.diff ? 'on' : ''}" style="--c:${c}"><span class="i">${svgI(ic)}</span><span class="n">${n}</span></button>`).join('')}</div>
    </div>`); }
/* ---------- the start screen (founder, 16 Dec 2026): no instructions, no score lists. A picture of the game, then the choices
   as big buttons a 6-year-old or a 70-year-old gets at a glance: Play or Jam, the version, the level, motion or touch.
   Everything is remembered, so playing again is one tap. Home is the mini wheel in the top-left corner, on every screen. ---------- */
const SV = { play: '<path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/>', jam: '<path d="M9 18V5.5l11-2.5v12.5"/><circle cx="6.5" cy="18" r="2.6"/><circle cx="17.5" cy="15.5" r="2.6"/>',
  motion: '<rect x="7" y="3" width="10" height="18" rx="2.4" transform="rotate(-16 12 12)"/><path d="M2.5 9.5a7 7 0 0 0 1 5M21.5 9.5a7 7 0 0 1-1 5"/>',
  touch: '<path d="M9 11V5.5a1.6 1.6 0 0 1 3.2 0V11m0-1.2a1.6 1.6 0 0 1 3.2 0V12m0-1a1.6 1.6 0 0 1 3.2 0v4.5c0 3-2.2 5.5-5.4 5.5h-1.2c-2 0-3.3-.8-4.4-2.4L4.2 14.6a1.6 1.6 0 0 1 2.6-1.8L9 15"/>' };
const sv = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${SV[k]}</svg>`;
const LVL = [['Easy', 'gsprout', '#6ee7a8'], ['Normal', 'leaf', '#ffd166'], ['Hard', 'gflame', '#ff6b7d']];
const jamOn = g => !!store.get('jam_' + g.id, false);
function choices(g) {
  const jam = STAGE.has(g) && !KM() ? `<div class="gxseg two" role="group" aria-label="Play or Jam"><button data-jam="0" class="${jamOn(g) ? '' : 'on'}">${sv('play')}Play</button><button data-jam="1" class="${jamOn(g) ? 'on' : ''}">${sv('jam')}Jam</button></div>` : '';
  const modes = g.modes ? `<div class="gxseg" role="group" aria-label="Version">${g.modes.map((m, i) => `<button data-gm="${i}" class="${i === G.gm ? 'on' : ''}">${esc(m.n)}</button>`).join('')}</div>` : '';
  const worlds = g.worlds && g.id !== 'pinball' ? `<div class="gxseg" role="group" aria-label="World">${g.worlds().map((n, i) => `<button data-world="${i}" class="${i === g.world() ? 'on' : ''}">${esc(n)}</button>`).join('')}</div>` : '';
  const lv = KM() ? '' : `<div class="gxlvl" role="group" aria-label="Level">${LVL.map(([n, ic, c], i) => `<button data-diff="${i}" class="${i === G.diff ? 'on' : ''}" style="--c:${c}">${svgI(ic)}<span>${n}</span></button>`).join('')}</div>`;
  const go = mOK() ? ['motion', 'touch'].map(k => `<button data-go="${k}" class="${k === 'motion' ? 'pri' : ''}">${sv(k)}Play with ${k}</button>`).join('') : `<button data-go="touch" class="pri">${sv('play')}Play</button>`;
  return jam + modes + worlds + lv + `<div class="gxgo">${go}</div>`;
}
const shotOf = g => g.worlds && g.world && (g.id === 'bowl' || g.id === 'blaster' || g.wshots) ? `shots/${g.id}-w${g.world()}.jpg` : `shots/${g.id}-1.jpg`;
function intro() { const g = G.cur; G.pk = 'intro';
  panel(`<div class="gxcard gxst"><div class="shot" style="--h:${g.hue}"><div class="gl">${svgI(g.ic)}</div><img src="${shotOf(g)}" alt="" onerror="this.remove()"><h2>${esc(g.n)}</h2></div><div class="ch">${choices(g)}</div></div>`); }
/* ---------- free-play sessions (a proposal being tested; off unless a length is set) ----------
   One timer for every game, not one per game. It counts only while a game is actually being played (not the intro, menus,
   the end screen or the motion question). When it runs out the game closes back to the wheel; Play is there again at once.
   Lengths to try: 60, 90, 120, 180 s (store 'sess_len'; 0 = off, the default). A game or category can have its own length
   in SESS_OVR. A paid copy ('paid') has no limit. Nothing is sent anywhere. */
const SESS_OVR = {};   /* e.g. { bubble: 180 } */
const SESS = { t: 0, warned: false, len() { if (store.get('paid', false) || !G.cur) return 0; const o = SESS_OVR[G.cur.id]; return o != null ? o : +store.get('sess_len', 0) || 0; },
  reset() { this.t = 0; this.warned = false; },
  tick(dt) { const L = this.len(); if (!L) return; this.t += dt; if (!this.warned && L - this.t <= 10) { this.warned = true; toast('10 seconds left in this free play', 2200); }
    if (this.t >= L) { this.reset(); const n = store.get('sess_n', 0) + 1; store.set('sess_n', n); close(); toast('Free play is ' + L + ' seconds a go. Play again any time.', 3000); } } };
function begin() { hidePanel(); if (!G.cur.lazyAudio) audioInit();   /* the Kaleidoscope starts sound only when there is something to hear, so music from other apps isn't stopped by just opening it */ G.t = 0; SESS.reset(); size(); G.cur.start(G); G.cur.lay && G.cur.lay(); if (STAGE.enabled(G.cur)) STAGE.start(G.cur); else STAGE.stop(); chip(); G.on = true; G.last = performance.now(); store.set('gpm', G.mode); titleBar(); }
function titleBar() { G.el.querySelector('#gxt').innerHTML = esc(G.cur.n) + ' · <u>' + DIFFN[G.diff] + '</u> ▾'; }
function pausePanel() { const g = G.cur; panel(`<div class="gxcard">${icon(g)}<h2>Paused</h2>
  ${KM() ? '' : `<div class="gxdiff" role="group" aria-label="Restart at">${DIFFN.map((n, i) => `<button data-rdiff="${i}" class="${i === G.diff ? 'on' : ''}">${n}</button>`).join('')}</div>`}
  <div class="gxbtns"><button data-go="resume" class="pri">Keep playing</button><button data-go="again">Restart</button></div></div>`); }
G.end = r => { if (STAGE.endRound(r)) return; G.lastR = r; const g = G.cur, k = bkey(g), b = store.get(k, null); let nb = false; const rank = record(g, r); G.rank = rank; if (r.score != null && !(!r.score && MD(g).best.better(1, 0)) && (b == null || MD(g).best.better(r.score, b))) { store.set(k, r.score); nb = true; }
  if (nb) SFX.chime(); G.pk = 'end'; endCard(); };
function endCard() { const g = G.cur, r = G.lastR || {};
  panel(`<div class="gxcard gxst gxend"><div class="res" style="--h:${g.hue}">${icon(g)}<h2>${esc(r.head || g.n)}</h2>${r.sub ? `<p>${esc(r.sub)}</p>` : ''}</div><div class="ch">${choices(g)}</div></div>`); }
/* ---- the toolbar of the full-screen experiences (kaleidoscopes, instruments; founder 18 Dec 2026): it hides after five
   seconds without anyone touching it, so the picture fills the whole phone (and a screen recording is a clean concert).
   It comes back with a deliberate touch along the very top edge, never from playing; using any of its controls, or having
   the music panel or loop tracks open, keeps it up. Hiding it stops nothing: music, loops and held notes carry on.
   Only experiences marked bare; games keep their bars and scores. ---- */
const BAR = { t: 0, hid: false };
const barOn = () => !!(G.on && G.cur && G.cur.bare);
function barSet(v) { if (BAR.hid === v) return; BAR.hid = v; if (G.el) G.el.classList.toggle('gxhid', v); }
function barPoke() { BAR.t = performance.now(); barSet(false); }
function barTick() { if (!barOn()) { barSet(false); return; } const busy = G.panel || (MUS.M && MUS.M.sheet) || (G.el && G.el.querySelector('#gxlt.on'));
  if (busy) BAR.t = performance.now(); barSet(performance.now() - BAR.t > 5000); }
function barEdge(e) { if (!barOn() || !BAR.hid) return false; const sat = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
  if (e.clientY > sat + 30) return false; barPoke(); return true; }
document.addEventListener('pointerdown', e => { const x = e.target; if (G.el && x && x.closest && x.closest('#gx .gxbar, #sheet, #gxlt')) BAR.t = performance.now(); }, true);
G.barPoke = barPoke; G.barHidden = () => BAR.hid;
function loop(t) { G.raf = requestAnimationFrame(loop); if (!G.el || !G.el.classList.contains('on')) return; const dt = Math.min(.034, Math.max(0, (t - G.last) / 1000)); G.last = t;
  MO.tx = lerp(MO.tx, cl((MO.g - MO.g0) / 24, -1, 1), .35); MO.ty = lerp(MO.ty, cl((MO.b - MO.b0) / 24, -1, 1), .35);
  MO.px = cl((MO.tx + (MO.yaw || 0) / 28) * 1.65, -1, 1); MO.py = cl(MO.ty * 1.65, -1, 1);   /* the pointer reaches the edges with a small turn or tilt (about 15 degrees), not a big one */   /* the pointer: where the phone points, from turning it (gyroscope) and tilting it, like a Wii remote */
  MO.hist.push([t, MO.px, MO.py]); if (MO.hist.length > 90) MO.hist.shift();
  barTick(); MUS.step(dt); if (G.on && !G.panel) { G.t += dt; G.cur.step(dt); STAGE.step(dt); SESS.tick(dt); } { const kb = G.el && G.el.querySelector('#gxks'); if (kb) { const show = !!(G.on && STAGE.active() && STAGE.isFrame()); if (kb.hidden === show) kb.hidden = !show; kb.classList.toggle('on', STAGE.away()); } } { const wd = G.el && G.el.querySelector('#gxwd'); if (wd && !wd.hidden) wd.classList.toggle('off', !!G.panel || !(G.cur && G.cur.canSwitch && G.cur.canSwitch())); } if (G.cur && G.W) { const c = G.c; c.setTransform(G.dpr, 0, 0, G.dpr, 0, 0); c.clearRect(0, 0, G.W, G.H); try { G.cur.draw(c); STAGE.draw(c); } catch (e) {} } }
function open(id, opt) { const g = LIST.find(x => x.id === id); if (!g) return; freeOffs(); dom(); G.el.classList.toggle('kids', KM()); noUndo(); G.cur = g; G.diff = gd(g.id); G.gm = store.get('gmode_' + g.id, 0) || 0; G.on = false; G.el.classList.add('on'); G.el.querySelector('#gxt').textContent = g.n; size(); g.start(G); g.lay && g.lay(); chip(); MUS.ui(); worldBar(); if (!G.raf) { G.last = performance.now(); G.raf = requestAnimationFrame(loop); }
  if (opt && opt.level) return levelAsk();
  if (!(opt && opt.direct)) return intro();
  if (mOK()) motionAsk(ok => { G.mode = ok ? 'motion' : 'touch'; if (ok) recenter(); begin(); if (!ok) G.motionHelp(); });   /* always motion first */ else { G.mode = 'touch'; begin(); } }   /* Play from the wheel: straight in, the way you last played */
/* iPhone shows "Undo Typing" when you shake the phone after typing in a box. Motion games are all shaking, so a text box is
   cleared and taken away as soon as it has done its job, and anything still focused is let go before a game starts. */
function noUndo() { const a = document.activeElement; if (a && /^(INPUT|TEXTAREA)$/.test(a.tagName)) a.blur(); document.querySelectorAll('#gx input, #sheet input').forEach(i => { i.value = ''; i.remove(); }); }
function close() { try { STAGE.stop(); MUS.quit(); if (G.cur && G.cur.stop) G.cur.stop(); const ms = G.el && G.el.querySelector('#gxms'); if (ms) ms.classList.remove('on'); MUS.M.sheet = false; } catch (e) {} G.on = false; hidePanel(); if (G.el) G.el.classList.remove('on'); cancelAnimationFrame(G.raf); G.raf = 0; freeOffs(); rewheel(); }
function card(t) { const g = LIST.find(x => x.id === t.game);
  /* the game itself, not words: two pictures of it being played, drifting slowly and fading one into the other (made by
     device/make_shots.py); the name sits over the bottom. If the pictures can't load, the old icon card shows through */
  return `<div class="stub" style="--h:${g.hue}"><div class="glyph">${svgI(g.ic)}</div></div><div class="gshot" style="--h:${g.hue};--fy:${({ race: 70, tour: 70, skate: 60, surf: 55 })[g.id] || 38}%"><img src="shots/${g.id}-1.jpg" alt="" onerror="this.remove()"><img src="shots/${g.id}-2.jpg" alt="" onerror="this.remove()"></div><div class="card gcard"><div class="k">Play · game</div><h2>${esc(g.n)}</h2><div class="s">${esc(g.line)}</div></div>`; }
(function mount() { const sh = NODES['sh-play']; if (!sh) return; const ns = LIST.filter(g => !g.offWheel).map(g => ({ id: 'gm-' + g.id, kind: 'game', game: g.id, n: g.n, ic: 'i:' + g.ic, hue: g.hue, line: g.line, parent: sh.id }));
  ns.forEach(n => { NODES[n.id] = n; }); const at = Math.max(0, sh.c.findIndex(x => x.id === 'fidget')) + 1; sh.c.splice(at, 0, ...ns); sh.c = sh.c.filter(x => !/^cart-(quiz|story)$/.test(x.id)); sh.line = LIST.length + ' games you play by moving the phone, carnival booths included, and FidgetSpin, the wheel as an instrument.'; })();
return { has: id => LIST.some(g => g.id === id), kscope: () => kscope, XP, open, close, card, kids, act, actCard, verb, list: LIST.filter(g => !g.offWheel), G, MO, MUS, STAGE, SESS, session: n => store.set('sess_len', n | 0) };
})();
window.__gx = GAMES;   /* for the test scripts */
/* a link can open one game straight away, e.g. …/preview/?play=grid (it opens on the game's start screen, whose tap lets the phone's motion in) */
try { const pid = new URLSearchParams(location.search).get('play'); if (pid && GAMES.list.some(g => g.id === pid)) { const pm = new URLSearchParams(location.search).get('mode'); if (pm != null && /^\d$/.test(pm)) store.set('gmode_' + pid, +pm);   /* …&mode=0 picks the game's first mode */
    setTimeout(() => { try { GAMES.open(pid); } catch (e) {} }, 900); } } catch (e) {}
