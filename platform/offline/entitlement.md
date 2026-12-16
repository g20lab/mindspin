# Subscription entitlement (planned $8.99 a year)

Paying subscribers must never need a connection to play what they paid for, and the phone must not be able to fake a
subscription. The phone's half is built (`device/offline/entitle.js`, `MSENT`); billing is not, and nothing here invents it.

## How it works

- After a purchase (or a periodic renewal check) the **server** issues a pass:
  `base64url(JSON payload) + "." + base64url(signature)`, signature = ECDSA P-256 / SHA-256 over the payload bytes, raw r‖s
  (64 bytes; what WebCrypto produces and verifies).
- Payload: `{ "v": 1, "sub": "<install id>", "plan": "annual" | "free", "iat": <issued ms>, "exp": <paid until ms>, "chk": <re-check after ms> }`.
- The phone holds only the server's **public** key (`device/offline/entitlement.json` → `window.MS_ENT_KEY`), so it can verify
  passes but never make one. Editing storage can't turn a free phone into a paid one (tested: a forged payload with a reused
  signature is refused).

## Offline policy

| Situation | Result |
| --- | --- |
| No public key configured (today) | `open`: everything plays, exactly as now |
| Valid pass, before `exp` | `active`, online or not |
| `chk` has passed and online | quiet renewal request (`MS_ENT_URL`); failure changes nothing |
| After `exp`, within 14 days | `grace`: full access, "connect to confirm renewal" |
| More than 14 days after `exp` | `expired` → free tier |
| Phone's clock set back | ignored: the latest time ever seen is used |

No daily sign-in, no constant server checks: one renewal check about weekly when a connection happens to exist.

Free-tier allowances: `MSENT.allow(feature)` counts uses per day on the phone against `limits` in `entitlement.json`
(empty now, so always allowed). The counts only ever limit the free tier; they are a convenience, not security.

## Still needed before launch (founder decisions and a small server)

1. Billing provider and flow (Stripe Checkout, or app-store billing if packaged natively). Founder's call.
2. A tiny HTTPS endpoint that (a) after a verified payment issues a pass, (b) on renewal checks re-issues one with a later
   `chk`/`exp`, or `plan: "free"` after a cancellation or refund.
3. A key pair: the private key stays on the server (never in this repository); the public JWK goes in `entitlement.json`.
4. Free-tier rules (e.g. the 90-second session idea) as `limits`, then the games call `MSENT.allow()`.
5. Restore on a new phone: sign-in or a receipt code to re-issue the pass for a new install id.

Automated test (step 22) generates a test key pair inside the browser, signs passes, and checks every row of the table above.
The test key hook works only on dev-channel builds (decided by the signed manifest, not by any address trick).
