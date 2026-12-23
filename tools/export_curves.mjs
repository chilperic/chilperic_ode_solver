// Curves for the project drawings on the personal site: node tools/export_curves.mjs ../chilperic.github.io/tools/curves.json
import {createRequire} from 'node:module';import fs from 'node:fs';const require=createRequire(import.meta.url),root=new URL('..',import.meta.url).pathname.slice(0,-1);
globalThis.math=require(root+'/site/assets/vendor/mathjs/math-15.2.0.js');for(const f of ['core/ode.js','core/steady.js','core/sensitivity.js','core/studio-compute.js','models/model-cards.js','core/ask.js'])require(root+'/site/src/'+f);
const O=require(root+'/app/ops.js'),L=require(root+'/site/src/core/leaf-c3c4.js'),b=globalThis.FokoModelCards.byId,o={};
const T=O.range(5,45,41);o.leaf={x:T,y:Object.fromEntries(['c3','mid','c4'].map(k=>[k,L.sweep(L.DEFAULTS,'tair',T,k).map(r=>+r.A.toFixed(3))]))};
let r=O.run('time',b('fatty-acid-synthesis'),{outputs:['FA14','FA16','FA18']}),k=r.x.map((_,i)=>i).filter(i=>i%10===0);o.fa={x:k.map(i=>r.x[i]),y:Object.fromEntries(r.series.map(s=>[s.id,k.map(i=>+s.y[i].toFixed(4))]))};
r=O.run('time',b('predator-prey'),{});k=r.x.map((_,i)=>i).filter(i=>i%4===0);o.pp={x:k.map(i=>r.x[i]),y:{x:k.map(i=>+r.series[0].y[i].toFixed(3)),y:k.map(i=>+r.series[1].y[i].toFixed(3))}};
fs.writeFileSync(process.argv[2],JSON.stringify({made:'node tools/export_curves.mjs in the Fokosome repository, default model values',...o}));
