# three.js for Pinball 3D

`docs/preview/lib/three.module.min.js` is three.js r187 (MIT, licence beside it) plus the add-ons Pinball uses
(EffectComposer, RenderPass, UnrealBloomPass, OutputPass, RoomEnvironment, RoundedBoxGeometry, mergeGeometries),
bundled into one ES module so the page needs no import map. It loads only when Pinball opens.

Rebuild:
```bash
cd /tmp && mkdir tb && cd tb && npm init -y && npm i three@0.187.0 esbuild
cp <repo>/tools/three/entry.js . && npx esbuild entry.js --bundle --format=esm --minify --target=safari15 --outfile=three.module.min.js
```
