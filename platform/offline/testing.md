# Acceptance testing

```bash
python3 device/build.py --web --preview
python3 tests/offline/acceptance.py chromium      # ~4 minutes
python3 tests/offline/acceptance.py webkit        # Safari's engine; ~5 minutes
```

The test stages a copy of the preview on its own web server (port 8791), uses a real browser profile on disk, and:
- makes "airplane mode" by switching the browser offline **and** shutting the server down (WebKit: server down only, since
  Playwright's WebKit can't navigate under its offline switch even when the worker answers);
- "closes the app" by shutting the whole browser and starting it again on the same profile;
- "publishes updates" by changing the console page and one instrument file in the staged site and re-running `make.py`;
- interrupts downloads by having the server cut files off half way;
- logs every request the server answers, to prove what was and wasn't downloaded.

Steps: the 22 in the initiative (install; download; airplane; close; reopen offline; navigate; play four games incl. Pinball's
3D table; motion; instruments decoded from storage; save music; close/reopen; recording found; scores and settings; offline
features graceful; reconnect; update; nothing unrelated downloaded; data intact; interrupted update; recovery; remove/reinstall;
subscription pass) plus: backup/restore round trip, automatic rollback of a version that never starts, dev channel follows a
new deploy on the next launch. Results are written to `tests/offline/last-<engine>.json`.

The existing smoke tests (`tests/preview/*.py`) all pass with the worker active.

What automation cannot prove: real airplane mode on a phone, iOS's Home Screen storage, how motion and sound feel, battery,
audio latency. See founder-checklist.md.
