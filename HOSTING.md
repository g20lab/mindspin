# Hosting and repository privacy

## Today (16 Dec 2026)

- `g20lab/mindspin` is **public**. GitHub Pages serves its `main` branch `/docs` folder ("Deploy from a branch",
  GitHub's built-in `pages-build-deployment` workflow) at **themindspin.com** (custom domain, DNS A records → GitHub,
  185.199.108–111.153). That covers the live site `/`, `/preview/`, `/preview/next/` (trial 137, offline-first), the trial
  archive `/preview/archive/`, `/deck/`. Cost: $0.
- On GitHub Free, Pages only works from public repositories. Making `g20lab/mindspin` private as it is would take
  themindspin.com offline. That is why it hasn't been switched.

## The plan: private source, public website, same address, $0

| Repository | Visibility | Holds |
| --- | --- | --- |
| `g20lab/mindspin` | **private** | everything: all branches, full history, checkpoints, internal docs, specs, tests, tools, unpublished assets |
| `g20lab/themindspin-site` (new) | public | only the published website, a copy of `docs/` with its own history; serves themindspin.com through GitHub Pages |

Nothing about the website changes: same domain, same paths, same files byte for byte. Service workers, the offline file
store, localStorage and IndexedDB are tied to the address (origin), so installed Home Screen apps, downloads, saved music and
scores all carry on. DNS doesn't change (same GitHub account).

Publishing becomes one step: `python3 tools/publish_site.py --site ../themindspin-site --push` after committing `docs/`
here. Validated 16 Dec 2026: a fresh site repository built by the script is identical to `docs/` (919 files); served from it,
`/`, `/preview/`, `/preview/next/`, the archive and `/deck/` load, and trial 137 installs and plays offline (Chromium, WebKit).

## Cutover (founder, about 5 minutes in the GitHub website; Claude does the rest)

1. github.com › **New repository** › name `themindspin-site`, **Public**, no README › Create. Tell Claude.
2. Claude pushes the site into it.
3. `themindspin-site` › Settings › Pages › Source: Deploy from a branch, `main`, `/ (root)` › Save.
4. `mindspin` › Settings › Pages › Custom domain: **Remove** (GitHub allows a domain on one repository at a time).
5. `themindspin-site` › Settings › Pages › Custom domain: `themindspin.com` › Save. When the certificate is ready
   (usually minutes), tick **Enforce HTTPS**.
6. Claude checks the site, the preview, trial 137 and offline play.
7. `mindspin` › Settings › General › Danger Zone › **Change visibility › Private**.

Between steps 4 and 5 the site is briefly unavailable, and HTTPS can show a warning until GitHub issues the certificate
(normally minutes, occasionally up to an hour). Phones with MindSpin installed keep playing from storage meanwhile.
Choose a quiet moment.

## What stays public no matter where it's hosted

Whatever a browser downloads can be read by anyone: the built pages contain the full app code (not minified, with
comments), plus pictures and sounds. Making the repository private protects history, branches, docs, specs and unreleased work,
not the shipped page. A production build that minifies and strips comments would make the shipped code much harder to read
(proposal, not done).

## Terms to know before launch

- **GitHub Pages:** its terms say Pages is not meant as free hosting for an online business or SaaS. Fine for previews; a paid
  MindSpin launch should move hosting.
- **Vercel Hobby (free):** personal, non-commercial use only; commercial use needs Pro (paid). Not suitable.
- **Cloudflare Pages (free):** deploys straight from a private repository (no second repository), commercial use allowed,
  limits far above ours (20,000 files, 25 MiB per file; the site is 919 files, 457 MB, largest 3.7 MB). Needs DNS moved to
  Cloudflare or a record change at the registrar: a planned migration for later, with the founder's approval.

## Security audit (16 Dec 2026)

Full history of all 23 branches and 430 commits (2,396 files) scanned for keys, tokens, passwords, private keys and credentials
in URLs: **nothing found; nothing needs rotating.** Only public photographer credit e-mails in DogSpin's Wikimedia photo
credits (public attribution data). All commits are authored as Claude / G20 Lab with a no-reply address. The subscription
pass design keeps the server's private key out of the repository by rule (`platform/offline/entitlement.md`).
