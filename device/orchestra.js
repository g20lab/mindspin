/* ===== Orchestral sounds for FidgetSpin (14 Dec 2026): five new sound packs played by the real recorded instruments
   (samples.js). Each ring is its own section, low ring = low instruments, and the notes walk a minor pentatonic in D across two
   octaves, so whatever you spin stays in tune with itself and with the other rings. Added at the end of the list, so every
   saved choice and every saved loop still points at the same sound as before. ===== */
(function orchestra() {
  const ST = [0, 3, 5, 7, 10, 12, 15, 17, 19, 22], nt = (base, d) => base + ST[mod(d, ST.length)];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12), say = (name, m, a) => realNote(name, hz(m), a);
  PACKS.push(
    { id: 'orch', n: 'Orchestra', c: '#e8c07d', gap: .11, play(r, d, a) {
        if (r === 0) { say('cello', nt(38, d), a); if (mod(d, 4) === 0) say('cbass', nt(26, d), a * .8); }
        else if (r === 1) say('brass', nt(50, d), a * .9);
        else if (r === 2) say('strings', nt(62, d), a * .9);
        else say('harp', nt(62, d), a); } },
    { id: 'grand', n: 'Concert grand', c: '#fafafa', gap: .055, play(r, d, a) { const m = nt([38, 50, 62, 74][r] || 62, d);
        say('piano', m, a); if (mod(d, 8) === 0) say('piano', m + 7, a * .55); } },
    { id: 'quartet', n: 'String quartet', c: '#c9906b', gap: .1, play(r, d, a) {
        say(['cello', 'viola', 'violin', 'violin'][r] || 'violin', nt([38, 50, 62, 74][r] || 62, d), a * .95); } },
    { id: 'winds', n: 'Woodwinds', c: '#9bd4a4', gap: .1, play(r, d, a) {
        say(['bassoon', 'clarinet', 'flute', 'oboe'][r] || 'flute', nt([38, 50, 62, 62][r] || 62, d), a * .95); } },
    { id: 'harp2', n: 'Concert harp', c: '#f5d6a0', gap: .07, play(r, d, a) { const m = nt([38, 50, 62, 74][r] || 62, d);
        say('harp', m, a); if (mod(d, 3) === 0) setTimeout(() => say('harp', m + 12, a * .5), 45); } });
})();
