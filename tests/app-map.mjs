// The questions on the map and on the timeline: years in order, links that lead somewhere, every lab on the map, and a drawing that agrees with the data.
import {createRequire} from 'node:module';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),require=createRequire(import.meta.url),R=require(root+'/app/rivers.js'),C=require(root+'/app/catalog.js'),svg=fs.readFileSync(root+'/app/time.svg','utf8'),land=fs.readFileSync(root+'/app/map.svg','utf8');
let n=0,fail=0;const ok=(c,m)=>{n++;if(!c){fail++;console.log('FAIL '+m);}};
ok(new Set(R.all.map(s=>s.id)).size===R.all.length,'every station has its own id');
for(const r of R.RIVERS){ok(r.ask.endsWith('?')&&r.open,r.id+' has a question and something still open');for(const [i,s] of r.stations.entries()){
  ok(!i||s.year>r.stations[i-1].year,`${s.id} comes after the station before it`);
  ok(s.year<1500?/^about /.test(s.when)||s.when===String(s.year):s.when===String(s.year),`${s.id}: the year in words is the year it stands at`);
  ok(s.q.endsWith('?')&&s.a&&s.who&&s.where&&s.tag&&(!s.href===!s.go),`${s.id} is complete`);
  if(s.href){const u=new URL(s.href,'http://x/'),m=u.searchParams.get('m');ok(fs.existsSync(root+u.pathname)&&(!m||C.MODELS.some(x=>x.id===m)),`${s.id} leads to ${s.href}`);}
  ok(C.LABS[s.place]&&land.includes(`data-lab="${s.place}"`),`${s.id}: ${s.place} is a place on the map`);
  const at=svg.match(new RegExp(`data-id="${s.id}" data-x="(\\d+)"`));ok(at&&Math.abs(at[1]-R.xOf(s.year))<1,`${s.id} is drawn where its year lies (run tools/rivermap.py again)`);}}
for(const k of Object.keys(C.LABS))ok(R.all.some(s=>s.place===k),`a question leads to ${k}`);
for(const [a,b,why] of R.STREAMS)ok(R.station(a)&&R.station(b)&&R.station(a).year<R.station(b).year&&why,`side stream ${a} to ${b} runs forward in time`);
for(const [i,e] of R.ERAS.entries()){ok(!i||e.from>R.ERAS[i-1].from,e.name+' begins after the age before it');ok(R.all.some(s=>s.year>=e.from&&(i+1===R.ERAS.length||s.year<R.ERAS[i+1].from)),e.name+' has answers');}
for(const y of [-18000,-350,820,1377,1687,1859,1931,2007])ok(Math.abs(R.yearOf(R.xOf(y))-y)<1e-6*Math.abs(y)+1e-6,'there and back: '+y);
console.log('TOTAL',n,'FAILED',fail);process.exit(fail?1:0);
