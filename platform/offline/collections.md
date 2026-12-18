# FidgetSpin collections: assets, credits and downloads

Phase one (18 Dec 2026) prepared the five new collections (Instruments, Nature, Architecture, Sports, Cosmos) for pictures and
sounds of their own, on the existing offline platform. Nothing here downloads by itself.

## Where the files go

```
docs/preview/xp/<collection>/        a collection's own files (pictures, layered photographs, sounds), any sub-folders
docs/preview/xp/<collection>/credits.json
docs/preview/xp/shared/              files that more than one collection uses (stored once on the phone)
```

`device/offline/make.py` turns each folder that holds files into a package `col:<collection>` (kind `collection`) in
`assets.json`; every collection package depends on `col:shared` when that has files. Packages are never in the starter
library: the player gets them in Settings › Storage & downloads (they show there under the collection's own name), and a
collection can ask for its package when it is opened (`MSOFF.install(['col:nature'])`). Experiences load files by URL; the
service worker serves them once stored. Never write cache code in an experience.

## credits.json: every file, where it came from, and whether we may use it

```json
{
  "collection": "cosmos",
  "assets": [
    { "file": "pillars/webb-pillars-4k.jpg",
      "source": "https://webbtelescope.org/contents/media/images/2022/052/...",
      "author": "NASA, ESA, CSA, STScI",
      "licence": "Public domain (NASA) / CC BY 4.0 (ESA): credit required",
      "credit": "NASA, ESA, CSA, STScI",
      "use": "review",
      "note": "check ESA/Webb terms for commercial use before release" }
  ]
}
```

- `file`, `source`, `licence` and `use` are required for every file in the folder. The build stops on a file that isn't listed.
- `use` is `"ok"` only once the right to use the file in a paid app has been checked. Anything else (`"review"`) may be used
  while developing and in preview/beta builds; a production build (`--prod`) refuses it.
- Not every public astronomical image is cleared for commercial use: NASA imagery is generally public domain, but ESA, STScI,
  ESO, observatories and individual photographers have their own terms, and some images include third-party material. Record
  what the source page actually says.
- `credit` is the line the app shows (a credits screen will read these files).

## Sizes

Keep each collection's download sensible on cellular data: photographs at the size the phone shows (about 2400 px on the long
side for a full-screen layer, JPEG or WebP quality ~82), tiles or layers instead of one huge image, and shared textures in
`xp/shared/`. `assets.json` shows each package's size; the Storage screen shows it to the player before downloading.
