// Special models of the new Fokosome against theory, and the catalogue against the model cards.
import {createRequire} from 'node:module';import path from 'node:path';import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const S=require(root+'/app/special.js'),C=require(root+'/app/catalog.js');require(root+'/site/src/models/model-cards.js');const {CARDS,byId}=globalThis.FokoModelCards;
let n=0,fail=0;const ok=(c,m)=>{n++;if(!c)fail++;console.log((c?'PASS ':'FAIL ')+m);};
{const g=S.gap(S.GOLD,600);ok(g>1.4&&S.gap(137,600)<g&&S.gap(120,600)<.2*g&&S.gap(138,600)<g,`golden angle leaves the widest smallest gap: ${g.toFixed(2)} (137°: ${S.gap(137,600).toFixed(2)}, 120°: ${S.gap(120,600).toFixed(2)})`);}
{const r=S.families(.6,14,3000,2),q=S.goneBy(.6,14);ok(Math.abs(r.dead-q)<4*Math.sqrt(q*(1-q)/3000),`family extinction ${r.dead.toFixed(3)}, exact recursion ${q.toFixed(3)}, limit ${r.theory.toFixed(3)}`);ok(S.families(.4,30,200,1).dead===1,'below one half every family dies out');}
{const r=S.drift(100,.05,4000,4),p=r.theory;ok(Math.abs(r.won-p)<4*Math.sqrt(p*(1-p)/4000)+.005,`takeover with s = 0.05: ${r.won.toFixed(4)}, Kimura ${p.toFixed(4)}`);const z=S.drift(50,0,6000,9);ok(Math.abs(z.won-.02)<4*Math.sqrt(.02*.98/6000),`neutral takeover ${z.won.toFixed(4)}, theory 1/N = 0.02`);}
{const p=S.patterns(96,3);p.step(.037,.06,3000);const m=Math.max(...p.v),l=Math.min(...p.v);ok(m>.25&&l<.05&&p.v.every(Number.isFinite),`Gray–Scott forms a pattern: v from ${l.toFixed(3)} to ${m.toFixed(3)}`);const d=S.patterns(64,3);d.step(.08,.08,4000);ok(Math.max(...d.v)<1e-3,'Gray–Scott dies out where it should (F = k = 0.08)');}
for(const m of C.MODELS.filter(m=>!m.kind)){const c=byId(m.id),bad=!c?['no card']:m.main.filter(([k,,lo,hi])=>!c.params[k]||c.params[k].value<lo||c.params[k].value>hi).map(q=>q[0]).concat((m.out||[]).filter(o=>!c.states.some(s=>s.id===o)),m.q.includes('chance')&&!c.reactions?['no reactions']:[],m.q.includes('matters')&&c.sensitivityOff?['matters']:[],m.q.includes('settle')&&c.steadyOff?['settle']:[],c.params[m.scan]?[]:['scan']);if(bad.length)ok(false,`${m.id}: ${bad}`);}
ok(CARDS.every(c=>C.byId(c.id)),'every model card is in the catalogue: '+CARDS.length+' cards, '+C.MODELS.length+' models');
console.log('TOTAL',n,'FAILED',fail);process.exit(fail?1:0);
