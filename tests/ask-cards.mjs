// Model cards and Ask operations: scientific checks, plus agreement of the Python export with the browser run.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';import {execFileSync} from 'node:child_process';
const require=createRequire(import.meta.url);const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.math=require(path.join(root,'site/assets/vendor/mathjs/math-15.2.0.js'));
for(const f of ['core/ode.js','core/steady.js','core/sensitivity.js','core/studio-compute.js','models/model-cards.js','core/ask.js'])require(path.join(root,'site/src',f));
const {CARDS}=globalThis.FokoModelCards;const A=globalThis.FokoAsk;let fail=0;const out=[];
const ok=(c,msg)=>{if(!c)fail++;out.push((c?'PASS ':'FAIL ')+msg);};
const py=process.env.PYTHON||'python3';let havePy=true;try{execFileSync(py,['-c','import scipy'],{stdio:'ignore'});}catch{havePy=false;}
fs.mkdirSync('/tmp/askpy',{recursive:true});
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
const res=p.R-p.hc*(T-p.Ta)-2*p.eps*p.sigma*((T+273.15)**4-(p.Ta+273.15)**4)-p.lam*p.E;ok(st.solutions.length>=1&&Math.abs(res)<1e-6&&st.solutions[0].stability.label==='stable',`leaf energy steady T=${T.toFixed(3)} °C, energy residual ${res.toExponential(1)} W m-2`);
const dry=A.steady(le,{params:{E:0}}).solutions[0].x[0];ok(dry>T,`no transpiration makes the leaf warmer: ${dry.toFixed(2)} > ${T.toFixed(2)} °C`);
for(const rho of [6,14,23]){const q=A.steady(by('lorenz'),{params:{rho},starts:10}).solutions,c=Math.sqrt(8/3*(rho-1));ok(q.length===3&&Math.abs(q[2].x[0]-c)<1e-6&&Math.abs(q[0].x[0]+c)<1e-6&&q[1].stability.label==='unstable'&&q[0].stability.label==='stable',`lorenz at rho ${rho}: both mirrored resting points found at x = ±${c.toFixed(3)}`);}
const se=A.sensitivity(by('mm-product'),{output:'Pr'});ok(se.morris.rows.length===3&&se.morris.rows[0].muStar>0,`mm-product Morris ranking for Pr(end): ${se.morris.rows.map(r=>r.name+' '+r.muStar.toFixed(3)).join(', ')}`);
// research cards against the thesis engines used by the older laboratories
const lip=require(path.join(root,'site/lipids/lipid-engine.js')),tc=require(path.join(root,'site/tcells/tcell-engine.js'));
const near=(a,b,tol=1e-9)=>a.every((v,i)=>Math.abs(v-b[i])<=tol*(1+Math.abs(b[i])));
{const c=by('liver-lipids'),f=A.rhsOf(c),x=[2.3,.7,1.9,3.1];ok(near(f(0,x,A.values(c)),lip.metaDerivative(x,lip.defaults.metabolism)),'liver-lipids equations equal the thesis chapter 4 engine');
 const s=A.steady(c),e=lip.equilibrium(lip.defaults.metabolism);const p=e.point&&(e.point.x||e.point);ok(s.solutions.some(q=>q.nonNegative&&near(q.x,p,1e-5)),`liver-lipids steady state equals the engine: ${p.map(v=>v.toFixed(3)).join(', ')}`);}
{const c=by('fatty-acid-synthesis'),f=A.rhsOf(c),x=c.states.map((s,i)=>s.y0*.6+.01*(i+1));ok(near(f(0,x,A.values(c)),lip.synthesisDerivative(x,lip.defaults.synthesis)),'fatty-acid-synthesis equations equal the thesis chapter 5 engine');}
{const c=by('tcell-generations'),p=A.values(c),g=3,cfg={model:'activation',initial:50,generations:g,repetitions:2,hours:120,seed:1,activation:Array(4).fill(p.a),division:[p.d,p.d,p.d,0],death:Array(4).fill(p.m)};
 const net=tc.network({...cfg}),f=A.rhsOf(c),x=c.states.map((_,i)=>3+i*1.7),y=[0,1,2,3].map(i=>x[2*i]).concat([0,1,2,3].map(i=>x[2*i+1])),d=Array(8).fill(0);
 for(const r of net.reactions)for(const [k,n] of r.changes)d[k]+=n*r.rate*y[r.source];const m=f(0,x,p),mine=[0,1,2,3].map(i=>m[2*i]).concat([0,1,2,3].map(i=>m[2*i+1]));ok(near(mine,d),'tcell-generations equations equal the thesis reaction network');
 const all=A.simulate(c,{params:{m:0,a:.3,d:.3},t1:400}).result.Y.map(r=>r.at(-1)).reduce((a,b)=>a+b,0);ok(Math.abs(all-800)<1e-3,`no death: 100 founders leave ${all.toFixed(3)} cells`);}
console.log(out.join('\n'));console.log(havePy?'':'(Python agreement skipped: SciPy not found)');console.log('TOTAL',out.length,'FAILED',fail);process.exit(fail?1:0);
