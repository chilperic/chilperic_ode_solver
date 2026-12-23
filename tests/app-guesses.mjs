// The guessing questions: each curve against theory, and each "why" against the claim it makes.
import {createRequire} from 'node:module';import path from 'node:path';import fs from 'node:fs';import {fileURLToPath} from 'node:url';import {build} from '../tools/guesses.mjs';
const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),G=build(),g=(id)=>G.find(q=>q.id===id),O=require(path.join(root,'app/ops.js')),S=require(path.join(root,'app/special.js')),card=(id)=>globalThis.FokoModelCards.byId(id);let n=0,fail=0;
const ok=(c,m)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+m);},near=(q,v)=>q.y[q.x.reduce((b,x,i)=>Math.abs(x-v)<Math.abs(q.x[b]-v)?i:b,0)];
ok(JSON.stringify(G)===fs.readFileSync(path.join(root,'app/guesses.json'),'utf8'),'published curves equal a fresh run of the models');
ok(G.every(q=>q.y.every(v=>Number.isFinite(v)&&v>=q.min&&v<=q.max)&&q.x.length===q.y.length&&q.why.length>40),'every curve is finite and fits on its sheet');
{const q=g('epidemic'),worst=Math.max(...q.x.map((R,i)=>{let s=.5;for(let k=0;k<4000;k++)s=.99*Math.exp(-R*(1-s));return Math.abs(1000*(1-s)-q.y[i]);}));ok(worst<1,`epidemic: final-size equation, largest difference ${worst.toFixed(3)} people`);}
{const q=g('leaf');let x;for(let i=1;i<q.x.length;i++)if(q.y[i-1]<q.ref[i-1]&&q.y[i]>=q.ref[i])x=q.x[i];ok(x>14&&x<16&&near(q,40)>q.ref[70],`leaf: C4 overtakes C3 near 15 °C (${x})`);}
{const p=near(g('drift'),10)/100,r=S.drift(400,.1,1500,4);ok(Math.abs(r.won-p)<4*Math.sqrt(p*(1-p)/1500)+.01&&p<.2,`gene: formula ${p.toFixed(3)}, 1500 simulated populations ${r.won.toFixed(3)}`);}
{const q=g('predator-prey'),top=(y)=>y.slice(0,60).indexOf(Math.max(...y.slice(0,60))),a=top(q.ref),b=top(q.y);ok(b>a&&q.ref[b]<.7*q.ref[a],`hunters peak ${(q.x[b]-q.x[a]).toFixed(1)} years after the prey, when the prey has fallen`);}
{const q=g('schlogl'),d=q.y.slice(1).map((v,i)=>q.y[i]-v),j=d.indexOf(Math.max(...d)),k4=q.x[j],disc=(k)=>{const [a,b,c,e]=[-1,3.5,-k,1];return 18*a*b*c*e-4*b**3*e+b*b*c*c-4*a*c**3-27*a*a*e*e;};ok(d[j]>1&&disc(k4)>=0&&disc(q.x[j+1]+.0125)<0,`switch: collapse at ${k4.toFixed(3)}, where the high state disappears`);}
{const q=g('integral-feedback');ok(Math.abs(q.y.at(-1)-1)<1e-3&&Math.min(...q.y)<.9,'feedback: dips and returns to 1');const r=O.run('time',card('integral-feedback'),{params:{ki:0}});ok(r.series[0].y.at(-1)<.98||r.series[0].y.at(-1)>1.02,'without the memory of errors it does not return');}
{const q=g('tcell-generations');ok(Math.max(...q.y)<300&&Math.max(...q.y)>250,`T cells: peak ${Math.max(...q.y).toFixed(0)} of 800 possible`);}
{const q=g('liver-lipids');ok(q.y.every((v,i)=>!i||v<q.y[i-1]),'liver: a faster enzyme always leaves less fatty acid');const f=(V2)=>O.run('time',card('liver-lipids'),{params:{V2,q4:0},t1:900}).all.Y[2].at(-1);ok(f(6)>=f(1)-1e-3,'liver: without the malonyl-CoA brake on burning the effect is gone');}
console.log('TOTAL',n,'FAILED',fail);process.exit(fail?1:0);
