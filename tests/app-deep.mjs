// The Soil lab and Cantor's paradise against independent calculations: stepping, finite differences, theory.
import {createRequire} from 'node:module';const require=createRequire(import.meta.url),S=require('../app/deep.js');
let n=0,fail=0;const ok=(c,m)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+m);};
// water: step dF/dt = min(rain, K(1 + m/F)) in small steps
for(const [k,rain,h,wet] of [['sand',150,3,.2],['sand',30,2,.2],['loam',30,2,.2],['loam',8,6,.6],['clay',30,2,.2],['clay',2,12,0]]){
  const s=S.SOILS[k],m=s.pull*s.pores*(1-wet),N=400000,dt=h/N;let F=0;for(let i=0;i<N;i++){const f=x=>x>0?Math.min(rain,s.K*(1+m/x)):rain,a=f(F);F+=dt*(a+f(F+dt*a))/2;}
  const r=S.soak(k,rain,h,wet);ok(Math.abs(r.in/F-1)<2e-4,`soak: ${k}, ${rain} mm/h: ${r.in.toFixed(2)} mm, stepping ${F.toFixed(2)}`);
}
// heat: explicit finite differences over eight years, wet clay
{const D=.51e-6,P=365.25*86400,dz=.1,Z=300,dt=.4*dz*dz/D,N=Math.round(12*P/dt);let T=new Float64Array(Z);const M=S.warmth('wet clay','year');let worst=0;
 for(let i=0;i<N;i++){const U=new Float64Array(Z);U[0]=10*Math.sin(2*Math.PI*(i+1)*dt/P);for(let z=1;z<Z-1;z++)U[z]=T[z]+.4*(T[z+1]-2*T[z]+T[z-1]);T=U;if((i+1)*dt>11*P)for(const z of [10,20,50])worst=Math.max(worst,Math.abs(T[z]-M.at(z*dz,(i+1)*dt/P,10,0)));}
 ok(worst<.08,`warmth: formula and finite differences differ by at most ${worst.toFixed(3)} °C of 10`);}
// pipes: Simpson against a fine sum; half the conductance is lost at the stated pull; no flow beyond the maximum
{let s=0;const N=200000;for(let i=0;i<N;i++)s+=S.pipe(.5+(i+.5)*4/N,3)*4/N;ok(Math.abs(S.flow(.5,4.5,3)/s-1)<1e-8,'pull: flow integral');ok(Math.abs(S.pipe(3,3)/S.PIPES.kmax-.5)<1e-12,'pull: half is lost at the half-loss pull');
 // whole supply from wet soil: kmax·half·Γ(4/3)/ln2^(1/3)
 ok(Math.abs(S.pull(0,3,1).most/(5*3*.892979511569249/Math.cbrt(Math.LN2))-1)<1e-6,'pull: greatest flow equals the gamma-function value');const r=S.pull(1,3,6);ok(Math.abs(S.flow(1,r.leaf,3)-6)<1e-8&&S.pull(2.5,3,6).leaf===null,'pull: leaf found, and none when the pipes cannot follow');}
{const P=S.cantor(8,1/3);ok(P.length===256&&Math.abs(P.reduce((s,[a,b])=>s+b-a,0)-(2/3)**8)<1e-12,'cantor: pieces and length');ok(Math.abs(S.dimension(1/3)-Math.log(2)/Math.log(3))<1e-12,'cantor: dimension ln 2 / ln 3');ok(P.every(([a])=>{let x=Math.round(a*3**8);for(let i=0;i<8;i++){if(x%3===1)return false;x=Math.floor(x/3);}return true;}),'cantor: every left end is written with the digits 0 and 2 in base three');}
{let good=true;for(let k=1;k<200;k++){let L=S.list(4+k%13,k);for(let i=0;i<5;i++){const m=S.missing(L);good=good&&L.every(r=>r.join('')!==m.join(''))&&L.every(r=>r.every(d=>d>=0&&d<=9));L=[m,...L.slice(0,-1)];}}ok(good,'diagonal: the new number is on none of 995 lists');}
// loops: words of known loops; pulling tight never changes the word; a loop shrinks to a point exactly when its word is empty
{const P=[[430,450],[930,450]],ring=(o,s)=>Array.from({length:41},(_,i)=>{const a=Math.PI/2+s*Math.PI*i/20;return [o[0]+170*Math.cos(a),o[1]+170*Math.sin(a)];}),mk=w=>[...w].flatMap(c=>[[680,780],...ring(P['ab'.indexOf(c.toLowerCase())],c<'a'?-1:1)]);
 for(const [w,want] of [['a','a'],['aa','aa'],['aA',''],['aB','aB'],['abAB','abAB'],['abA','b'],['abBA','']]){let l=S.even(mk(w),360).loop;const got=S.word(l,P);const e=S.relax(l,P,34,3000),len=e.length;l=e.loop;ok(got===want&&S.word(l,P)===want&&(len<30)===(want===''),`loops: ${w} → ${want||'comes off'}, tight length ${len.toFixed(0)}`);}
 {const l=S.relax(S.even(mk('a'),360).loop,P,34,3000).length;ok(Math.abs(l/(2*Math.PI*34)-1)<.02,`loops: tight round one post it is as long as the post is round: ${l.toFixed(1)}`);}
 let same=true;for(let k=0;k<200;k++){const l=S.even(mk('abAB'),300).loop.map(p=>p),r=k*3,m=[...l.slice(r%300),...l.slice(0,r%300)],w=S.word(m,P);same=same&&'abABabAB'.includes(w)&&w.length===4;}ok(same,'loops: the starting point does not matter');}
// honest machines: the recursion against rules applied forward until nothing new comes out
{const T=['good morning','“','Machine 1 prints',...[1,2,3].flatMap(j=>[S.gap(j),`Machine ${j} prints the doubling of`,S.itself(j)])],pool=new Set(T);
 for(let r=0;r<2;r++)for(const x of [...pool])for(const j of [1,2,3])for(const v of ['prints','never prints'])for(const d of ['','the doubling of '])pool.add(`Machine ${j} ${v} ${d}“${x}”`);
 for(const x of [...pool])pool.add(S.doubling(x));const all=[...pool],shape=new Map(all.map(s=>[s,S.sentence(s)])),out={1:new Set(),2:new Set(),3:new Set()};
 for(let more=true;more;){more=false;for(const k of [1,2,3])for(const s of all){const p=shape.get(s);if(!p||p.machine>k||out[k].has(s))continue;if(p.never?(!S.sentence(p.about)||(p.machine<k&&s===S.itself(p.machine))):out[p.machine].has(p.about)){out[k].add(s);more=true;}}}
 ok(all.every(s=>[1,2,3].every(k=>S.prints(k,s)===out[k].has(s))),`machines: both ways of finding the printed sentences agree on ${all.length} texts`);
 ok([1,2,3].every(k=>[...out[k]].every(s=>S.holds(s)===true)),`machines: all ${out[3].size} printed sentences are true`);
 ok([1,2,3].every(k=>{const g=S.itself(k);return S.sentence(g).about===g&&S.holds(g)&&!S.prints(k,g)&&S.prints(k+1,g);}),'machines: the sentence about itself is true, not printed by its machine, and printed by the next one');
 ok(S.holds('Machine 1 prints “good morning”')===false&&S.sentence('Machine 1 prints “a”b“c”')===null&&S.sentence('good morning')===null,'machines: false sentences and texts that are no sentences');}
console.log('TOTAL',n,'FAILED',fail);process.exit(fail?1:0);
