// Browser Rosenbrock 2(3) solver against SciPy Radau references (tests/stiff-reference.json).
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';import fs from 'node:fs';
const require=createRequire(import.meta.url);const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const C=require(path.join(root,'site/src/core/ode.js'));const ref=JSON.parse(fs.readFileSync(path.join(root,'tests/stiff-reference.json'),'utf8'));
const F={robertson:(t,[a,b,c])=>[-0.04*a+1e4*b*c,0.04*a-1e4*b*c-3e7*b*b,3e7*b*b],
 vdp1000:(t,[x,v])=>[v,1000*(1-x*x)*v-x],
 oregonator:(t,[a,b,c])=>[77.27*(b+a*(1-8.375e-6*a-b)),(c-(1+a)*b)/77.27,0.161*(a-c)]};
let fail=0;const rows=[];
for(const [name,r] of Object.entries(ref)){
  for(const method of ['auto','rosenbrock']){
    const t=Date.now();const res=C.solveWithRhs({t0:0,t1:r.t1,y0:r.y0,outputTimes:r.times,method,rtol:1e-6,atol:1e-10,maxStep:r.t1},F[name]);
    let worst=0;r.Y.forEach((row,j)=>row.forEach((v,i)=>{const e=Math.abs(res.Y[j][i]-v)/(1e-6+Math.abs(v));worst=Math.max(worst,e);}));
    const ok=res.ok&&res.diagnostics.method==='rosenbrock'&&worst<2e-3;if(!ok)fail++;
    rows.push(`${ok?'PASS':'FAIL'} ${name} ${method}->${res.diagnostics.method} worst rel err ${worst.toExponential(2)} steps ${res.diagnostics.accepted}+${res.diagnostics.rejected} nfev ${res.diagnostics.functionEvaluations} ${Date.now()-t} ms`);
  }
}
// auto must keep a non-stiff problem on RK45
const h=C.solveWithRhs({t0:0,t1:10,y0:[1,0],method:'auto'},(t,[x,v])=>[v,-x]);
const okH=h.diagnostics.method==='rk45'&&Math.abs(h.Y[0].at(-1)-Math.cos(10))<1e-5;if(!okH)fail++;
rows.push(`${okH?'PASS':'FAIL'} harmonic auto->${h.diagnostics.method} err ${Math.abs(h.Y[0].at(-1)-Math.cos(10)).toExponential(2)}`);
// mass conservation on Robertson (a+b+c = 1)
const rb=C.solveWithRhs({t0:0,t1:40,y0:[1,0,0],method:'rosenbrock',rtol:1e-6,atol:1e-10},F.robertson);const drift=C.conservationDrift(rb).absolute;
const okC=drift<1e-8;if(!okC)fail++;rows.push(`${okC?'PASS':'FAIL'} robertson mass drift ${drift.toExponential(2)}`);
console.log(rows.join('\n'));console.log('TOTAL',rows.length,'FAILED',fail);process.exit(fail?1:0);
