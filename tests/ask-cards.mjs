// Model cards and Ask operations: scientific checks, plus agreement of the Python export with the browser run.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.math=require(path.join(root,'site/assets/vendor/mathjs/math-15.2.0.js'));
for(const f of ['core/ode.js','core/steady.js','core/sensitivity.js','core/studio-compute.js','models/model-cards.js','core/ask.js'])require(path.join(root,'site/src',f));
const {CARDS}=globalThis.FokoModelCards;const A=globalThis.FokoAsk;let fail=0;const out=[];
const ok=(c,msg)=>{if(!c)fail++;out.push((c?'PASS ':'FAIL ')+msg);};
const py=process.env.PYTHON||'python3';let havePy=true;try{execFileSync(py,['-c','import scipy'],{stdio:'ignore'});}catch{havePy=false;}
for(const card of CARDS){
  const sim=A.simulate(card);ok(sim.result.ok&&sim.checks.every(c=>c.pass),`${card.id} simulate (${sim.record.settings.solverUsed}, ${sim.result.diagnostics.accepted} steps) checks: ${sim.checks.map(c=>c.text).join('; ')}`);
  if(havePy){const f=`/tmp/askpy/${card.id}.py`;fs.writeFileSync(f,A.pythonScript(card,sim.record));const r=JSON.parse(execFileSync(py,[f]).toString());
    let worst=0;card.states.forEach((s,j)=>{const b=sim.result.Y[j].at(-1),p=r[s.id+'_end'];worst=Math.max(worst,Math.abs(b-p)/(1e-6+Math.abs(p)));});
    ok(worst<1e-3,`${card.id} Python export agrees with browser, worst rel diff ${worst.toExponential(2)}`);}
}
const by=id=>CARDS.find(c=>c.id===id);
const sch=A.steady(by('schlogl'));const xs=sch.solutions.map(s=>s.x[0]);
ok(xs.length===3&&[0.5,1,2].every((v,i)=>Math.abs(xs[i]-v)<1e-8)&&sch.solutions.map(s=>s.stability.label).join()==='stable,unstable,stable',`schlogl steady states ${xs.map(v=>v.toFixed(6)).join(', ')} ${sch.solutions.map(s=>s.stability.label).join('/')}`);
const ifb=A.simulate(by('integral-feedback'));ok(Math.abs(ifb.result.Y[0].at(-1)-1)<1e-3,`integral feedback returns to set point: x(end)=${ifb.result.Y[0].at(-1).toFixed(5)}`);
const pf=A.simulate(by('integral-feedback'),{params:{ki:0}});ok(Math.abs(pf.result.Y[0].at(-1)-1)>0.05,`proportional only leaves an offset: x(end)=${pf.result.Y[0].at(-1).toFixed(4)}`);
const le=by('leaf-energy');const st=A.steady(le);const p=A.values(le);const T=st.solutions[0].x[0];
const res=p.R-p.hc*(T-p.Ta)-p.eps*p.sigma*((T+273.15)**4-(p.Ta+273.15)**4)-p.lam*p.E;ok(st.solutions.length>=1&&Math.abs(res)<1e-6&&st.solutions[0].stability.label==='stable',`leaf energy steady T=${T.toFixed(3)} °C, energy residual ${res.toExponential(1)} W m-2`);
const dry=A.steady(le,{params:{E:0}}).solutions[0].x[0];ok(dry>T,`no transpiration makes the leaf warmer: ${dry.toFixed(2)} > ${T.toFixed(2)} °C`);
const se=A.sensitivity(by('mm-product'),{output:'Pr'});ok(se.morris.rows.length===3&&se.morris.rows[0].muStar>0,`mm-product Morris ranking for Pr(end): ${se.morris.rows.map(r=>r.name+' '+r.muStar.toFixed(3)).join(', ')}`);
console.log(out.join('\n'));console.log(havePy?'':'(Python agreement skipped: SciPy not found)');console.log('TOTAL',out.length,'FAILED',fail);process.exit(fail?1:0);
