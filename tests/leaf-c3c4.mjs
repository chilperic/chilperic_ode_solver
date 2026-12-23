// Coupled leaf: balances, limiting cases and agreement with the independent SciPy solution
// (site/downloads/leaf_c3c4.py; reference values in leaf-c3c4-reference.json).
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';
const require=createRequire(import.meta.url);const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const L=require(path.join(root,'site/src/core/leaf-c3c4.js'));const ref=JSON.parse(fs.readFileSync(path.join(root,'tests/leaf-c3c4-reference.json')));
let fail=0;const out=[];const ok=(c,m)=>{if(!c)fail++;out.push((c?'PASS ':'FAIL ')+m);};
let worst={};for(const r of ref){const s=L.solve(r.env,r.type);const mine={A:s.A,E:s.E,gs:s.gs,TmC:s.TmC,TbC:s.TbC,Cm:s.carbon.Cm,Cs:s.carbon.Cs};
  for(const k in mine){const d=Math.abs(mine[k]-r.out[k])/(1e-3+Math.abs(r.out[k]));worst[k]=Math.max(worst[k]||0,d);}ok(s.checks.every(c=>c.pass),`${r.type} at ${r.env.tair} °C: balances close (A ${s.A.toFixed(2)}, leaf ${s.TmC.toFixed(1)} °C)`);}
ok(Object.values(worst).every(v=>v<1e-6),'agrees with SciPy, worst relative difference '+Object.entries(worst).map(([k,v])=>k+' '+v.toExponential(1)).join(', '));
const open=L.solve({supply:100},'c3'),dry=L.solve({supply:0.5},'c3');ok(open.gs===L.DEFAULTS.gsMax&&dry.TmC>open.TmC,`less water gives a warmer leaf: ${dry.TmC.toFixed(1)} > ${open.TmC.toFixed(1)} °C`);
const shut=L.solve({supply:0},'c3');ok(Math.abs(shut.A)<1e-6,`closed stomata: net uptake is zero (${shut.A.toExponential(1)})`);
const ci=[200,420,800].map(c=>L.solve({co2:c,supply:100},'c3').A);ok(ci[0]<ci[1]&&ci[1]<ci[2],'C3 fixation rises with CO2: '+ci.map(v=>v.toFixed(1)).join(' < '));
const adv=t=>L.solve({tair:t},'c4').A-L.solve({tair:t},'c3').A;ok(adv(35)>adv(10),`C4 advantage grows with temperature: ${adv(10).toFixed(1)} at 10 °C, ${adv(35).toFixed(1)} at 35 °C`);
const al=L.allocation({},'c3');ok(al.points.length===861&&al.points.every(p=>p.A<=al.best.A),`allocation map: best split PEPC ${al.best.fp}, mesophyll ${al.best.fm}, sheath ${al.best.fb}, A ${al.best.A.toFixed(1)}`);
console.log(out.join('\n'));console.log('TOTAL',out.length,'FAILED',fail);process.exit(fail?1:0);
