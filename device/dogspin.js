/* ===== DogSpin (preview): the benchmark cartridge. Plan: https://claude.ai/artifact/JyQi5L1KqXjPJdy93QoYHM
   The wheel skeleton (13 realms > sections > items) is baked into the page as window.DOG_SKEL; the breed fact sheets load from
   dogs/breeds.json the first time DogSpin opens. Breeds are 'breed' nodes; realm articles are live Wikipedia nodes. ===== */
const DOG = { ready: false, data: null, busy: null };
const DOGIC = { breeds: 'dog', origins: 'globe', wild: 'paw', work: 'user', body: 'vitruvian', mind: 'burst', health: 'leaf', sport: 'star', famous: 'star8', history: 'column', art: 'palette', stories: 'film', world: 'pin' };
function dogLoad() {
  if (DOG.data) return Promise.resolve(DOG.data); if (DOG.busy) return DOG.busy;
  DOG.busy = fetch('dogs/breeds.json').then(r => r.json()).then(d => { DOG.data = d; DOG.ready = true;
      Object.keys(d).forEach(id => { const n = NODES[id]; if (n) { n.b = d[id]; if (d[id].ph && d[id].ph[0]) IMG[id] = d[id].ph[0].t; } });
      Object.values(NODES).forEach(n => { if (n.kind === 'breed' || n.kind === 'dg-sec' || n.kind === 'dg-realm') refreshLive(n.id); }); return d; })
    .catch(() => { DOG.busy = null; toast('Couldn’t load the breed sheets yet. Check your connection and try again.'); });
  return DOG.busy;
}
(function dogMount() {
  const K = window.DOG_SKEL, cart = NODES['cart-dogs']; if (!K || !cart) return;
  const P = Object.assign(cart, { kind: 'portal', dog: true, soon: false, n: 'DogSpin', ic: 'i:dog', hue: cart.hue || '#c9884a',
    line: 'Every breed from the four great registries, and the whole world of dogs around them.', c: [] });
  P.pt = P;
  const nm = K.names; let ak = 0;
  K.realms.forEach(R => {
    const rn = { id: 'dgr-' + R.id, kind: 'dg-realm', n: R.n, ic: 'i:' + (DOGIC[R.id] || 'dog'), line: R.line, c: [] }; P.c.push(rn); NODES[rn.id] = rn; rn.parent = P.id; rn.pt = P;
    R.secs.forEach((S_, si) => {
      const sn = { id: rn.id + '.' + si, kind: 'dg-sec', n: S_.n, line: S_.line || '', ic: rn.ic, c: [], realm: rn.id }; rn.c.push(sn); NODES[sn.id] = sn; sn.parent = rn.id; sn.pt = P;
      S_.items.forEach(it => {
        if (typeof it === 'string') {   // a breed
          if (R.id === 'breeds') { const b = NODES[it] || { id: it, kind: 'breed', n: (nm[it] || [it])[0], ic: 'i:dog', g: (nm[it] || [])[1] };
            NODES[it] = b; b.parent = sn.id; b.pt = P; sn.c.push(b); if (nm[it] && nm[it][2]) IMG[it] = nm[it][2]; }
          else sn.c.push(portal(sn.id, it));   // the same breed seen from another realm: a synapse back to it
        } else { const w = { id: 'dga' + (++ak), kind: 'wiki', title: it.t, n: it.t.replace(/ \((dog|film|novel|dog breed)\)$/, ''), parent: sn.id, pt: P, ic: 'i:link', wdq: it.q }; NODES[w.id] = w; sn.c.push(w); applyMeta(w); }
      });
    });
  });
  if (!PORTALS.includes(P)) PORTALS.push(P);   // so it can sit on My Wheels and in the wheel's portal list
  if (!ALLP.includes(P.id)) ALLP.push(P.id);
})();
/* What a breed opens onto when you Select it: its threads. Each is a small group of real connections. */
function breedKids(n) {
  if (!DOG.data) { dogLoad(); return fallbackKids(n); }
  if (n.kidsD) return n.kidsD; const b = DOG.data[n.id] || {}, out = [];
  const grp = (k, nm_, ic, ids) => { ids = ids.filter((x, i, a) => x !== n.id && NODES[x] && a.indexOf(x) === i); if (!ids.length) return;
    const g = { id: n.id + '~' + k, kind: 'dg-thread', n: nm_, ic, parent: n.id, pt: n.pt, c: ids.slice(0, 24).map(x => portal(n.id + k, x)).concat([portal(n.id + k + 'b', n.id), portal(n.id + k + 'r', 'dgr-breeds'), portal(n.id + k + 'd', 'cart-dogs')]) }; NODES[g.id] = g; out.push(g); };
  grp('rel', 'Related breeds', 'i:dog', b.rel || []);
  if (b.fci) grp('grp', 'Same FCI section · ' + (b.fci.sn || b.fci.gn), 'i:grid', Object.keys(DOG.data).filter(k => { const f = DOG.data[k].fci; return f && f.g === b.fci.g && f.s === b.fci.s; }));
  (b.origin || []).slice(0, 2).forEach((c, i) => grp('o' + i, 'Also from ' + c, 'i:pin', Object.keys(DOG.data).filter(k => (DOG.data[k].origin || []).includes(c))));
  if (b.akc && b.akc.g && !/Foundation|Miscellaneous/.test(b.akc.g)) grp('akc', 'AKC ' + b.akc.g + ' Group', 'i:star', Object.keys(DOG.data).filter(k => (DOG.data[k].akc || {}).g === b.akc.g));
  (b.in || []).forEach(([r, s], i) => { const R = NODES['dgr-' + r], S_ = R && R.c.find(x => x.n === s); if (S_) out.push(portal(n.id + 'in' + i, S_.id)); });
  if (b.wp) { const w = wNode(n, b.wp, { lab: 'The story', n: 'The story · from Wikipedia', ic: 'i:link' }); out.push(w); }
  /* Wider: one well-known breed from every other FCI group, so a thread never traps you in one kind of dog */
  const pop = k => ((DOG.data[k].akc || {}).pop || 999), myG = (b.fci || {}).g;
  const wide = []; for (let g = 1; g <= 10; g++) { if (g === myG) continue; const best = Object.keys(DOG.data).filter(k => (DOG.data[k].fci || {}).g === g && NODES[k]).sort((x, y) => pop(x) - pop(y))[0]; if (best) wide.push(best); }
  grp('wide', 'Other kinds of dog', 'i:grid', wide);
  /* Fixed exits, always last and always in this order: up a level, all groups, the whole of DogSpin, the country, dogs in art */
  const up = NODES[n.parent]; if (up && up.kind === 'dg-sec') out.push(portal(n.id + 'x1', up.id));
  out.push(portal(n.id + 'x2', 'dgr-breeds'), portal(n.id + 'x3', 'cart-dogs'));
  (b.origin || []).slice(0, 1).forEach(c => c.split('/').forEach((cc, i) => { cc = cc.trim(); if (cc && !/region|state of|central|the /i.test(cc)) out.push(wNode(n, cc, { lab: 'The place', n: 'The place · ' + cc, ic: 'i:pin' })); }));
  if (NODES['dgr-art']) out.push(portal(n.id + 'x4', 'dgr-art'));
  return (n.kidsD = out.length ? out : fallbackKids(n));
}
const DOGT = { energy_level: 'Energy', playfulness_level: 'Playfulness', trainability_level: 'Trainability', affectionate_with_family: 'Affection with family', good_with_young_children: 'Good with young children',
  good_with_other_dogs: 'Good with other dogs', openness_to_strangers: 'Openness to strangers', watchdogprotective_nature: 'Watchdog instinct', adaptability_level: 'Adaptability',
  mental_stimulation_needs: 'Needs mental work', barking_level: 'Barking', shedding_level: 'Shedding', coat_grooming_frequency: 'Grooming', drooling_level: 'Drooling' };
const dRange = (r, u) => !r ? null : (r[0] === r[1] ? r[0] : r[0] + '–' + r[1]) + ' ' + u;
const short = s => s && s.replace(/ \((male|female)\)/g, '').split(', ')[0];   /* the card shows the first (male) figure; the sheet shows all */
function breedLine(b) { return [(b.origin || []).slice(0, 2).join(' / '), short(b.hm) || (b.hcm && dRange(b.hcm, 'cm')), short(b.wm) || (b.wkg && dRange(b.wkg, 'kg')), b.life && dRange(b.life, 'years')].filter(Boolean).join(' · '); }
function dogScreen(t) {
  if (t.kind === 'breed') {
    const b = (DOG.data || {})[t.id]; if (!DOG.data) dogLoad(); const pic = IMG[t.id];
    const regs = b ? [b.fci && 'FCI ' + b.fci.n + (b.fci.st === 'provisional' ? ' (provisional)' : ''), b.akc && (b.akc.pop ? 'AKC #' + b.akc.pop : 'AKC ' + b.akc.g), b.kc && 'Kennel Club', b.ukc && 'UKC'].filter(Boolean) : [];
    return (pic ? `<img class="bgart kb" src="${esc(pic)}" alt="">` : `<div class="stub" style="--h:#c9884a"><div class="glyph">${svgI('dog')}</div></div>`) +
      `<div class="shadeL"></div><div class="card"><div class="k">DogSpin · ${esc(b && b.fci ? 'FCI group ' + b.fci.g : (NODES[t.parent] || {}).n || 'Breeds')}</div><h2>${esc(t.n)}</h2>
      <div class="s">${b ? esc(breedLine(b)) : 'Loading the fact sheet…'}</div>${b && b.doc ? `<div class="s hookl">${esc(b.doc.hook)}</div>` : b && b.akc && b.akc.temp ? `<div class="s" style="opacity:.8">${esc(b.akc.temp.replace(/ \/ /g, ' · '))}</div>` : ''}
      <div class="m">${regs.map(x => `<span class="pill">${esc(x)}</span>`).join('')}</div>${hintL('Select to follow its threads. Open (▼) for the full fact sheet.')}</div>`;
  }
  const kids = t.c || [], nb = kids.filter(x => x.kind === 'breed').length, hero = kids.map(x => IMG[x.id] || IMG[(x.ref || '')]).find(Boolean);
  const what = t.kind === 'dg-thread' ? `${kids.length} breeds` : t.kind === 'dg-sec' ? (nb ? `${nb} breeds` : `${kids.length} to explore`) : `${kids.length} sections`;
  return (hero ? `<img class="bgart kb" src="${esc(hero)}" alt="">` : `<div class="stub" style="--h:#c9884a"><div class="glyph">${svgI((t.ic || 'i:dog').slice(2))}</div></div>`) +
    `<div class="shadeL"></div><div class="card"><div class="k">DogSpin${t.kind === 'dg-sec' ? ' · ' + esc((NODES[t.realm] || {}).n || '') : ''}</div><h2>${esc(t.n)}</h2>${t.line ? `<div class="s">${esc(t.line)}</div>` : ''}
    <div class="m"><span class="pill ready">${what} · Select</span></div></div>`;
}
function dogSheet(t) {   // the full fact sheet (Open)
  const b = (DOG.data || {})[t.id]; if (!b) { dogLoad().then(() => { if (DOG.data) showArticle(t.id); }); toast('Loading the fact sheet…'); return null; }
  const ph = b.ph || [], row = (k, v) => v ? `<tr><th>${esc(k)}</th><td>${v}</td></tr>` : '', a = b.akc || {}, f = b.fci, link = (u, x) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(x)}</a>`;
  const pop = a.popH ? Object.entries(a.popH).sort() : [];
  const spark = pop.length > 2 ? (() => { const W = 220, H = 40, ys = pop.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys) || 1, X = i => 4 + i * (W - 8) / (pop.length - 1), Y = v => 6 + (hi === lo ? .5 : (v - lo) / (hi - lo)) * (H - 12);
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="AKC popularity rank ${pop[0][0]} to ${pop[pop.length - 1][0]}"><polyline fill="none" stroke="#ffb35c" stroke-width="2" points="${pop.map((p, i) => X(i) + ',' + Y(p[1])).join(' ')}"/>${pop.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p[1])}" r="2.2" fill="#ffb35c"/>`).join('')}</svg><div class="meta">Rank ${pop[0][1]} in ${pop[0][0]} → ${pop[pop.length - 1][1]} in ${pop[pop.length - 1][0]} (1 = most registered)</div>`; })() : '';
  const traits = Object.entries(a.traits || {}).filter(([k]) => DOGT[k]).map(([k, v]) => `<div class="trait"><span>${DOGT[k]}</span><i>${[1, 2, 3, 4, 5].map(j => `<b class="${j <= v ? 'on' : ''}"></b>`).join('')}</i></div>`).join('');
  const src = [f && link(f.u, 'FCI breed ' + f.n + ' · ' + f.name), f && f.std && link(f.std, 'FCI breed standard (PDF)'), b.akc && link(a.u, 'AKC breed page'), a.std && link(a.std, 'AKC breed standard (PDF)'),
    b.kc && link(b.kc.u, 'The Royal Kennel Club'), b.ukc && link(b.ukc.u, 'United Kennel Club'), b.q && link('https://www.wikidata.org/wiki/' + b.q, 'Wikidata ' + b.q), b.wp && link(wURL(b.wp), 'Wikipedia: ' + b.wp)].filter(Boolean);
  return `${ph[0] ? `<div class="hero"><img class="bg" src="${esc(ph[0].t)}" alt=""><img class="full" src="${esc(ph[0].t)}" alt="${esc(t.n)}" data-dgz="0"></div>` : '<div style="height:64px"></div>'}
    <div class="body"><div class="k">DogSpin · ${esc(f ? 'FCI group ' + f.g + ' · ' + f.gn : (b.akc ? 'AKC ' + a.g : 'Breeds'))}</div><h1>${esc(b.n)}</h1>${b.aka && b.aka.length ? `<p class="meta">Also called ${esc(b.aka.join(', '))}</p>` : ''}
    ${ph.length > 1 ? `<div class="gal">${ph.map((p, i) => `<img src="${esc(p.t)}" alt="" loading="lazy" data-dgz="${i}">`).join('')}</div>` : ''}
    ${b.doc ? docHTML(b.doc) : ''}
    <h4>Fact sheet</h4><table class="facts">${row('Origin', esc((b.origin || []).join(', ')))}${row('Height', b.hm ? esc(b.hm) + ' <span class="meta">(' + esc(a.hd) + ')</span>' : b.hcm ? esc(dRange(b.hcm, 'cm')) : '')}${row('Weight', b.wm ? esc(b.wm) + ' <span class="meta">(' + esc(a.wd) + ')</span>' : b.wkg ? esc(dRange(b.wkg, 'kg')) : '')}
      ${row('Life expectancy', b.life ? esc(dRange(b.life, 'years')) : '')}${row('Temperament', a.temp ? esc(a.temp.replace(/ \/ /g, ', ')) : '')}${row('Varieties', b.var && b.var.length ? esc(b.var.join(', ')) : '')}
      ${row('FCI', f ? esc(`No. ${f.n} · Group ${f.g}, ${f.gn}${f.s ? ' · Section ' + f.s + ', ' + f.sn : ''}${f.c ? ' · country of patronage: ' + f.c : ''}${f.st === 'provisional' ? ' · provisionally accepted' : ''}`) : '<span class="meta">Not recognised by the FCI</span>')}
      ${row('AKC', b.akc ? esc(`${a.g}${/Foundation|Miscellaneous/.test(a.g) ? '' : ' Group'}${a.y ? ' · recognised ' + a.y : ''}${a.pop ? ' · popularity #' + a.pop + ' (2025)' : ''}`) : '')}
      ${row('Kennel Club (UK)', b.kc ? esc(b.kc.g + ' group' + (b.kc.imp ? ' · imported breed register' : '')) : '')}${row('UKC', b.ukc ? esc(b.ukc.g) : '')}
      ${row('Health screenings', a.tests && a.tests.length ? esc(a.tests.join(', ')) + ' <span class="meta">(recommended by the national breed club, via the AKC)</span>' : '')}
      ${row('National breed club', a.club ? (a.clubU ? link('https://' + a.clubU.replace(/^https?:\/\//, ''), a.club) : esc(a.club)) : '')}</table>
    ${spark ? '<h4>Popularity in the US</h4>' + spark : ''}${traits ? `<h4>Traits</h4><div class="traits">${traits}</div><p class="meta">Scores 1–5 from the AKC breed profile.</p>` : ''}
    ${b.doc ? chaptersHTML(b.doc) : b.wp ? '<div id="chapters"><h2 class="chh">The story</h2><p class="meta" id="chLoad">Gathering the chapter…</p></div>' : ''}
    <h4>Threads</h4><div class="chips">${breedKids(t).filter(x => x.c || x.ref).slice(0, 10).map(x => `<button class="chip" data-go="${x.ref || x.id}">${esc(x.ref ? (NODES[x.ref] || {}).n || '' : x.n)}</button>`).join('')}</div>
    ${b.doc ? `<h4>Sources for the story and chapters</h4><ol class="srcs" id="dsrc">${b.doc.src.map((s, i) => `<li id="dsrc${i + 1}">${link(s.u, s.t)} <span class="meta">${esc(s.by)}</span></li>`).join('')}</ol>` : ''}
    <h4>${b.doc ? 'Sources for the fact sheet' : 'Sources'}</h4><ul class="srcs">${src.map(s => `<li>${s}</li>`).join('')}</ul>
    <p class="credit">${ph.length ? 'Photos from Wikimedia Commons: ' + ph.map(p => `${p.a ? esc(p.a) : 'unknown author'}, ${p.lu ? `<a href="${esc(p.lu)}" target="_blank" rel="noopener">${esc(p.l)}</a>` : esc(p.l)} (<a href="${esc(p.p)}" target="_blank" rel="noopener">file</a>)`).join('; ') + '. ' : ''}Facts from the registries listed above. ${b.doc ? 'Story and chapters written for DogSpin; every cited sentence was checked against its source.' : 'DogSpin\'s own story for this breed is being written; until then the story chapter comes from Wikipedia, CC BY-SA 4.0.'}</p></div>`;
}
/* Full-screen photos: the breed's own gallery (hero, strip, or the picture on the wheel screen). */
function dogZoom(id, i) {
  const b = (DOG.data || {})[id], p = b && b.ph && b.ph[i]; if (!p) return;
  const z = { id: 'dgz-' + id + '-' + i, kind: 'wiki', n: b.n, by: [p.a, p.l].filter(Boolean).join(' · '), big: p.t }; NODES[z.id] = z; IMG[z.id] = p.t; zoomOpen(z);
}
document.addEventListener('click', e => {
  const el = e.target.closest && e.target.closest('#article .gal img[data-dgz], #article .hero img.full, #screen img.bgart'); if (!el || S.zoom) return;
  const id = el.closest('#article') ? S.art : (tgt(focusItem()) || {}).id; if (!id || !NODES[id] || NODES[id].kind !== 'breed') return;
  e.stopPropagation(); e.preventDefault(); dogZoom(id, +(el.dataset.dgz || 0));
}, true);

/* New-version check (preview): an open tab keeps running the page it loaded. When a newer build is published, say so, one tap reloads. */
(function updateCheck() {
  const mine = window.BUILD_ID; if (!mine) return; let shown = false;
  const look = () => (window.MSOFF && MSOFF.handlesUpdates()) ? null : fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(v => {
    v = v.trim(); if (!v || v === mine || shown) return; shown = true;
    const b = document.createElement('button'); b.id = 'updBar'; b.textContent = 'Update'; b.setAttribute('aria-label', 'A new version is ready. Tap to update.'); b.onclick = e => { e.stopPropagation(); location.reload(); };
    const g = document.getElementById('setBtn'); if (g) g.parentNode.insertBefore(b, document.getElementById('bKids') || g); else document.body.appendChild(b); }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) look(); }); setInterval(look, 120000); setTimeout(look, 8000);
})();

/* DogSpin's own writing: the story up front, chapters as folding sections, numbered citations that jump to the source list. */
const citeHTML = c => c && c.length ? ' <span class="cites">' + c.map(n => `<a href="#dsrc${n}" data-cite="${n}">${n}</a>`).join('') + '</span>' : '';
function docHTML(doc) {
  return `<p class="hook">${esc(doc.hook)}</p><h2 class="chh">The story</h2>${doc.story.map(x => `<p>${esc(x.p)}${citeHTML(x.c)}</p>`).join('')}
    <p class="meta">${Math.max(1, Math.round(doc.words / 230))} min read in all · ${doc.ch.length} chapters below · ${doc.src.length} sources</p>`;
}
function chaptersHTML(doc) {
  return `<h2 class="chh">Chapters</h2>` + doc.ch.map((ch, i) => { const w = ch.ps.reduce((a, x) => a + x.p.split(' ').length, 0);
    return `<details class="dch"${i ? '' : ' open'}><summary><b>${esc(ch.t)}</b><span>${Math.max(1, Math.round(w / 230))} min</span></summary>${ch.ps.map(x => `<p>${esc(x.p)}${citeHTML(x.c)}</p>`).join('')}</details>`; }).join('');
}
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('#article [data-cite]'); if (!a) return; e.preventDefault(); e.stopPropagation();
  const li = document.getElementById('dsrc' + a.dataset.cite); if (li) { li.scrollIntoView({ behavior: 'smooth', block: 'center' }); li.classList.remove('flash'); void li.offsetWidth; li.classList.add('flash'); } }, true);
