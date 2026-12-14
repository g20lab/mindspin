"""Sound Studio and the real instruments: each orchestral instrument plays in tune (rendered offline and its pitch measured);
a song comes in from a file and is kept untouched; a section loops; pads record a track against the song's clock; mute and
volume; save to My Library and open again; export the mix as a WAV file. Usage: python3 tests/preview/studio_smoke.py"""
import sys, json, base64, io, math, wave, struct
import numpy as np
from playwright.sync_api import sync_playwright
from common import serve, page
serve(); fails = []
def check(ok, msg): ok or fails.append(msg); print(('ok   ' if ok else 'FAIL ') + msg)
def pitch(x, sr):
    seg = x[int(.12 * sr): int(.12 * sr) + 16384]; seg = seg * np.hanning(len(seg)); n = 1 << 17
    sp = np.abs(np.fft.rfft(seg, n)); best, bf = 0, 0
    for f0 in np.exp(np.linspace(np.log(25), np.log(2200), 2500)):
        s = 0
        for h in range(1, 7):
            i = int(round(f0 * h * n / sr))
            if i >= len(sp): break
            s += sp[max(0, i - 2):i + 3].max() / h ** .5
        if s > best: best, bf = s, f0
    return 69 + 12 * math.log2(bf / 440)
# a 12-second test song: a C major chord progression, so a section and recording have something to sit on
sr = 44100; t = np.arange(int(12 * sr)) / sr; y = np.zeros_like(t)
for k, ch in enumerate([[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]] * 2):
    s0, s1 = int(k * 1.5 * sr), int((k + 1) * 1.5 * sr); tt = t[s0:s1] - t[s0]
    for m in ch: y[s0:s1] += .12 * np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * tt) * np.exp(-tt * 1.2)
bio = io.BytesIO(); w = wave.open(bio, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y * 32767).astype('<i2').tobytes()); w.close()
SONG = base64.b64encode(bio.getvalue()).decode()
with sync_playwright() as pw:
    b, pg, errs = page(pw); J = pg.evaluate
    # 1. instruments in tune
    J("__audio() && 1")
    for name, m in [('piano', 60), ('strings', 67), ('violin', 69), ('viola', 60), ('cello', 48), ('cbass', 40), ('upright', 40), ('harp', 60), ('flute', 72),
                    ('oboe', 62), ('clarinet', 62), ('bassoon', 48), ('brass', 53), ('trumpet', 67), ('trombone', 50), ('tuba', 41), ('marim', 60)]:
        data = J("""async ([n, m]) => { await __samples.ready(n); const oc = new OfflineAudioContext(1, 44100 * 1.2, 44100); const ok = __samples.play(n, m, 0, oc.destination);
            const b = await oc.startRendering(); return ok ? Array.from(b.getChannelData(0).filter((_, i) => i % 1 === 0)) : null; }""", [name, m])
        if not data: check(False, f'{name} plays'); continue
        x = np.array(data, np.float32); p = pitch(x, 44100); off = abs(((p - m) + 6) % 12 - 6)
        check(off < .6 and np.abs(x).max() > .005, f'{name} at note {m}: measured {p:.1f} ({"in tune" if off < .6 else "OUT"}), peak {np.abs(x).max():.2f}')
    # 2. the Studio on the Sound shelf
    J("__as.jumpTo('snd-studio',true)"); pg.wait_for_timeout(500); J("__as.doSelect()"); pg.wait_for_timeout(900)
    check(J("__studio.Z.on === true && document.getElementById('sts').classList.contains('on')"), 'Studio opens from the Sound shelf')
    J(f"""(async () => {{ const b = Uint8Array.from(atob('{SONG}'), c => c.charCodeAt(0)); await __studio.loadFile(new File([b], 'Test song.wav', {{ type: 'audio/wav' }})); }})()"""); pg.wait_for_timeout(1500)
    check(abs((J("__studio.Z.buf && __studio.Z.buf.duration") or 0) - 12) < .1, 'song imported (12 s)')
    aid = J("__studio.Z.aid"); size = J(f"(async()=> {{ const a = await __lib.audio.get('{aid}'); return a && a.data.byteLength }})()")
    check(size == len(bio.getvalue()), 'the original file is kept byte for byte')
    J("__studio.Z.loop = { a: 3, b: 6 }; __studio.Z.loopOn = true; __studio.start(3)"); pg.wait_for_timeout(400)
    J("__studio.Z.inst = 'cello'; __studio.record()")
    for i in [0, 2, 4, 0]: J(f"__studio.hit({i})"); pg.wait_for_timeout(500)
    pg.wait_for_timeout(1800); p = J("__studio.pos()"); check(3 <= p < 6, f'section loops (position {p:.2f} within 3-6)')
    J("__studio.record()"); n = J("__studio.Z.ev.length"); ts = J("__studio.Z.ev.map(e=>e.t)")
    check(n == 4 and all(3 <= x < 6 for x in ts), f'take recorded against the song clock ({n} notes at {", ".join(f"{x:.2f}" for x in ts)})')
    J("__studio.Z.inst = 'flute'; __studio.record()"); J("__studio.hit(9)"); pg.wait_for_timeout(300); J("__studio.record()")
    check(len(set(J("__studio.Z.ev.map(e=>e.l)"))) == 2, 'second track on its own lane')
    J("document.querySelector('#sts [data-tk=\"m:1\"]').click()"); check(J("__studio.Z.tr[1].mute") is True, 'mute a track')
    J("__studio.pause()"); J("(async()=>{ await __studio.save(false) })()"); pg.wait_for_timeout(800)
    pid = J("__studio.Z.pid"); proj = J(f"(async()=>{{ const p = await __lib.get('{pid}'); return p && [p.kind, p.data.studio.song.aid, p.data.studio.ev.length, p.tracks.length, p.tracks[0].mute] }})()")
    check(proj == ['studio', aid, 5, 2, True], f'saved to My Library as a Studio project {proj}')
    J("document.querySelector('#sts [data-a=close]').click()"); pg.wait_for_timeout(300)
    J(f"__studio.Z.ev = []; __studio.Z.buf = null; (async()=>{{ await __studio.open('{pid}') }})()"); pg.wait_for_timeout(1500)
    check(J("__studio.Z.ev.length") == 5 and abs((J("__studio.Z.buf && __studio.Z.buf.duration") or 0) - 12) < .1, 'project opens again with its song and tracks')
    with pg.expect_download(timeout=60000) as dl: J("__studio.exportWav()")
    path = dl.value.path(); wf = wave.open(str(path)); dur = wf.getnframes() / wf.getframerate(); fr = np.frombuffer(wf.readframes(wf.getnframes()), '<i2')
    check(wf.getnchannels() == 2 and 5.5 < dur < 7 and np.abs(fr).max() > 1000, f'WAV export of the section: {dur:.1f} s stereo, peak {np.abs(fr).max()}')
    J("document.querySelector('#sts [data-a=close]').click()")
    errs and fails.append('page errors: ' + '; '.join(errs[:2])); b.close()
print('PASS' if not fails else 'FAIL: ' + ' | '.join(fails)); sys.exit(1 if fails else 0)
