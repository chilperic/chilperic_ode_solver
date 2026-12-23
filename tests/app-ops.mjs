// New Fokosome (app/): every question on every model, plus checks against known answers.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
globalThis.math=require(path.join(root,'site/assets/vendor/mathjs/math-15.2.0.js'));
for(const f of ['core/ode.js','core/steady.js','core/sensitivity.js','core/studio-compute.js','models/model-cards.js','core/ask.js'])require(path.join(root,'site/src',f));
const O=require(path.join(root,'app/ops.js')),{CARDS,byId}=globalThis.FokoModelCards;let fail=0,n=0;
const ok=(c,m)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+m);};
for(const c of CARDS){const t=Date.now();const a=O.run('time',c,{});let s='';
  if(!c.steadyOff)s=O.run('settle',c,{}).answer;const ti=Date.now(),k=O.run('scan',c,{});const sc=Date.now()-ti;
  ok(a.answer.length>10&&a.checks.every(q=>q.pass)&&k.answer.length>10,`${c.id} (${Date.now()-t} ms, scan ${sc} ms)\n      time:   ${a.answer}\n      settle: ${s}\n      scan:   ${k.answer}`);}
// bistable range of the Schlögl model, against the discriminant of its cubic
{const c=byId('schlogl'),v=O.run('scan',c,{key:'k4'});ok(v.dots.length>33,'schlogl scan of k4 finds coexisting steady states');}
// extinction of a birth–death process: (d/b)^n0 for a large K, long time
{const c=byId('birth-death'),r=O.run('chance',c,{params:{b:1,d:.6,K:4e3},y0:{n:2},t1:14,runs:400});const p=(.6/1)**2,q=r.zero/400;ok(Math.abs(q-p)<4*Math.sqrt(p*(1-p)/400)+.01,`extinction by chance ${q.toFixed(3)}, theory ${p.toFixed(3)}`);}
{const c=byId('epidemic'),r=O.run('time',c,{t1:400}),y=r.all.Y,s=y[0].at(-1)/1000,s0=.99,R0=.4/.15;ok(Math.abs(s-s0*Math.exp(-R0*(1-s)))<1e-4,`epidemic final size solves s = s0·exp(-R0(1-s)): s = ${s.toFixed(4)}`);}
// recovery of known values from synthetic data
{const c=byId('mm-product'),truth={Vmax:1.3,Km:3,Ki:1},d=globalThis.FokoAsk.simulate(c,{params:truth,points:400}).result,idx=[10,30,60,100,150,200,260,320,399],data={state:'Pr',t:idx.map(i=>d.T[i]),y:idx.map(i=>d.Y[1][i])};
 const f=O.run('fit',c,{keys:['Vmax'],params:{Km:3},data});ok(Math.abs(f.params.Vmax-1.3)<1e-3,`fit recovers Vmax: ${f.params.Vmax.toFixed(5)} (true 1.3)`);
 const R=O.rng(1),y=data.y.map(v=>v+.05*(R()-.5)),g=O.run('fit',c,{keys:['Vmax','Km','Ki'],data:{...data,y}});ok(!g.checks[1].pass||Math.abs(g.corr)>.95,`three values from one curve are reported as poorly determined: ${g.answer}`);}
// own models
{const m=O.parse('# decay\ndx/dt = -k*x\nk = 0.5\nx(0) = 2\ntime = 4 h'),r=O.run('time',m,{});ok(Math.abs(r.all.Y[0].at(-1)-2*Math.exp(-2))<1e-6&&m.title==='decay'&&m.timeUnit==='h','own model: exponential decay matches exp(-kt)');}
for(const [t,re] of [['dx/dt = -k*x',/k has no value/],['hello',/not understood/],['dx/dt = (',/cannot be read/],['k = 1',/at least one line/],['dx/dt = 1\ndx/dt = 2',/two equations/],['dx/dt = constructor("x")',/no value|only formulas|cannot/],['dx/dt = x\ne = 1',/already has a meaning/]]){let m='';try{O.parse(t);}catch(e){m=e.message;}ok(re.test(m),`own model error "${t.replace(/\n/g,' ⏎ ')}" → ${m}`);}
console.log('TOTAL',n,'FAILED',fail);process.exit(fail?1:0);
