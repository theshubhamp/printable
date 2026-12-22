// Optional rebuild: npm install --no-save three@0.180.0 esbuild@0.25.10
// Then run node build-viewer.mjs to regenerate the Three.js bundle.
import {build} from 'esbuild';
import {copyFileSync} from 'node:fs';
await build({entryPoints:['vendor/exports.js'],bundle:true,minify:true,globalName:'Three',outfile:'vendor/three.min.js'});
copyFileSync('node_modules/three/LICENSE','vendor/three.LICENSE.txt');
