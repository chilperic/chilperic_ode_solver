// Builds the Fokosome pages (index, models, run, about) and the model thumbnails.
//   node tools/build_app.mjs            pages only
//   node tools/build_app.mjs --tiles    also redraw app/tiles/*.svg by running every model
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';import crypto from 'node:crypto';import {build as guesses} from './guesses.mjs';
const require=createRequire(import.meta.url),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),J=(f)=>path.join(root,f);
const C=require(J('app/catalog.js')),{ABOUT}=await import('./app_text.mjs'),version=JSON.parse(fs.readFileSync(J('site/VERSION.json'),'utf8')).version;
const G=guesses();fs.writeFileSync(J('app/guesses.json'),JSON.stringify(G));
const parts=['app/notebook.css','app/app.css','app/plot.js','app/guess.js','app/home.js','app/guesses.json','app/run.js','app/ops.js','app/special.js','app/catalog.js','app/worker.js','site/src/models/model-cards.js','site/src/core/leaf-c3c4.js','site/src/core/ask.js','site/src/core/ode.js'];
const V=crypto.createHash('sha1').update(parts.map(f=>fs.readFileSync(J(f))).join('')).digest('hex').slice(0,8),esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const NAV=[['index.html','Guess'],['models.html','Models'],['run.html?own=1','Write your own'],['about.html','About']];
const page=(file,title,desc,body,scripts='')=>{const nav=NAV.map(([h,t])=>`<a href="${h}"${(h===file||(file==='own'&&h.includes('own')))?' aria-current="page"':''}>${t}</a>`).join('');
fs.writeFileSync(J(file),`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="icon" href="site/assets/brand/fokosome-icon.svg" type="image/svg+xml"><link rel="preload" href="app/fonts/Caveat-Bold.woff2" as="font" type="font/woff2" crossorigin>
<meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:image" content="https://chilperic.github.io/chilperic_ode_solver/app/card.png"><meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="app/notebook.css?v=${V}"><link rel="stylesheet" href="app/app.css?v=${V}">${scripts.replace(/src="([^"?]+)"/g,`src="$1?v=${V}"`)}
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="bar wrap"><a class="logo" href="index.html" aria-label="Fokosome, start page"><img src="site/assets/brand/fokosome-word-light.svg" alt="Fokosome"></a><nav aria-label="Main">${nav}</nav></header>
<main id="main" class="sheet">${body}</main>
<footer class="foot"><div class="wrap"><span>Made by <a href="https://chilperic.github.io/">Chilperic Foko Kuate</a></span><a href="https://github.com/chilperic/chilperic_ode_solver">Source code</a><a href="about.html#limits">How far to trust it</a><a href="about.html#earlier">Earlier laboratories</a></div></footer>
</body></html>
`);};
const tile=(m)=>`<a class="tile" href="run.html?m=${m.id}" data-group="${m.group}" data-find="${esc((m.name+' '+m.ask+' '+C.GROUPS[m.group][0]).toLowerCase())}"><span class="pic paper"><img src="app/tiles/${m.id}.svg?v=${V}" alt="" loading="lazy" width="320" height="180"></span><b>${m.ask}</b><span class="n">${m.name}</span></a>`;
const by=(ids)=>ids.map(i=>tile(C.byId(i))).join('');
page('index.html','Fokosome · draw your guess, then ask the model','Draw what you think will happen. Then let a model of an epidemic, a leaf, a gene or a liver answer. Free, in your browser.',`
<section class="wrap top"><h1>Draw your guess. <mark>Then ask the model.</mark></h1><p class="lead">Eight questions about living things. Your first idea will often be wrong, and that is where it gets interesting.</p></section>
<section class="wrap board" aria-label="Guess"><div class="card q"><div class="deck" id="deck" role="group" aria-label="Questions"></div><h2 id="q-ask" tabindex="-1">&nbsp;</h2><p id="q-set"></p></div><div class="sheetbox paper" id="sheet"></div>
<div class="card a"><div id="before"><p class="btns"><button type="button" class="btn" id="show" disabled>Show what happens</button><button type="button" class="textlink" id="clear" hidden>Clear my line</button></p><p class="small"><button type="button" class="textlink small" id="skip">Show it without guessing</button></p></div>
<div id="after" aria-live="polite" hidden><p id="verdict"></p><p id="why"></p><p class="small quiet" id="note"></p><p class="btns"><button type="button" class="btn" id="next">Next question</button><a class="btn line" id="play" href="models.html">Change this model</a></p><p class="small"><button type="button" class="textlink small" id="again">Draw again</button></p></div></div></section>
<section class="wrap block"><h2>Ask something else</h2><div class="tiles">${by(['seeds','patterns','families'])}</div><p style="margin-top:24px"><a href="models.html">See all ${C.MODELS.length} models</a></p></section>
<section class="wrap block"><div class="own-strip"><div><h2>Test an idea of your own</h2><p>Write one line per equation and one line per value. The page draws the result while you type, compares it with your data, and gives you a Python script that repeats the run.</p><a class="btn line" href="run.html?own=1">Write your own model</a></div><pre class="paper"># Two species compete
dx/dt = r*x*(1 - x - a*y)
dy/dt = s*y*(1 - y - b*x)

r = 1
a = 0.6 [0, 2]</pre></div></section>
`,`<script defer src="app/plot.js"></script><script defer src="app/guess.js"></script><script defer src="app/home.js"></script>`);
page('models.html','Models · Fokosome',`${C.MODELS.length} models of plants, metabolism, cells, populations and motion, each opened by one question.`,`
<div class="wrap" style="padding-top:30px"><h1>What would you like to know?</h1><div class="filters" id="filters" role="group" aria-label="Subject"><button type="button" aria-pressed="true" data-g="">All</button>${Object.entries(C.GROUPS).map(([k,[t]])=>`<button type="button" aria-pressed="false" data-g="${k}">${esc(t)}</button>`).join('')}<input type="search" id="find" placeholder="Search" aria-label="Search the models" style="margin-left:auto"></div>
<div class="tiles" id="tiles">${C.MODELS.map(tile).join('')}</div><p id="none" hidden>No model matches. <a href="run.html?own=1">Write your own</a>.</p></div>`,`<script defer src="app/models.js"></script>`);
page('run.html','Run a model · Fokosome','Ask one model several questions: what happens, where it settles, what if, what matters most, and whether it matches your data.',`
<div class="wrap"><div class="run-head"><p class="back"><a id="group" href="models.html">All models</a> <span class="quiet" id="where"></span></p><h1 id="title">Your own model</h1><p class="quiet" id="intro" hidden></p></div>
<div id="own" hidden style="margin-top:14px"><textarea class="editor paper" id="editor" spellcheck="false" aria-label="Your model: one equation or value per line" aria-describedby="own-msg"></textarea><p style="margin:4px 0"><span id="own-msg" role="alert" style="color:var(--red)"></span></p><p class="small quiet" style="margin:0">One equation or value per line. <code>[0, 2]</code> sets the range of a slider, <code>#</code> starts a note. Your model stays in this browser. <button type="button" class="textlink small" id="own-new">Start with a blank model</button></p></div>
<div class="asks" id="asks" role="group" aria-label="Question"></div>
<div class="bench"><div><div class="plot paper busy" id="plot"></div><p class="guessbar" id="guessbar" hidden><button type="button" class="textlink" id="guess">Guess my next change</button> <span class="small quiet" id="guess-say" aria-live="polite"></span></p><p class="answer" id="answer" aria-live="polite">Calculating…</p><details class="checked" id="checked" hidden></details><div id="extra" style="margin-top:14px"></div></div><div class="side" id="side"></div></div>
<div class="more"><details><summary>How it works</summary><div class="eq paper" id="eqs"></div><div id="vals-box" class="scroll"><p class="small quiet">Every value can be changed here.</p><div id="values"></div></div><p class="small quiet" id="sources" style="margin-top:14px"></p><p id="mine-row"><a id="mine" hidden>This model comes from my research. Read the project.</a></p></details>
<details><summary>Take it with you</summary><div class="take"><button type="button" class="btn line" id="link">Copy link</button><button type="button" class="btn line" id="pic">Picture</button><button type="button" class="btn line" id="csv">Numbers (CSV)</button><button type="button" class="btn line" id="py" hidden>Python script</button><a class="btn line" id="pyfile" hidden download>Python version</a></div></details></div>
<p id="next-row" style="margin-top:26px">Next question: <a id="next"></a></p></div>`,`<script defer src="site/assets/vendor/mathjs/math-15.2.0.js"></script><script defer src="site/src/models/model-cards.js"></script><script defer src="site/src/core/leaf-c3c4.js"></script><script defer src="app/catalog.js"></script><script defer src="app/special.js"></script><script defer src="app/ops.js"></script><script defer src="app/plot.js"></script><script defer src="app/guess.js"></script><script defer src="app/run.js"></script>`);
page('about.html','About · Fokosome','What Fokosome is for, how far to trust it, who made it and how to cite it.',`<div class="wrap" style="padding-top:30px"><div class="read">${ABOUT(version)}</div></div>`);
console.log('pages built, asset key',V);
if(process.argv.includes('--tiles'))await tiles();

async function tiles(){
 globalThis.math=require(J('site/assets/vendor/mathjs/math-15.2.0.js'));for(const f of ['core/ode.js','core/steady.js','core/sensitivity.js','core/studio-compute.js','models/model-cards.js','core/ask.js'])require(J('site/src/'+f));
 const O=require(J('app/ops.js')),S=require(J('app/special.js')),L=require(J('site/src/core/leaf-c3c4.js')),W=320,H=180,INK=['#234b7a','#a83a36','#1f6a57','#9a6410'];
 const svg=(b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${b}</svg>`,line=(xs,ys,c,w=2.6,o=1,box)=>{const [x0,x1,y0,y1]=box,n=Math.max(1,Math.floor(xs.length/150)),p=xs.map((x,i)=>i%n?null:[24+(x-x0)/(x1-x0||1)*(W-48),H-22-(ys[i]-y0)/(y1-y0||1)*(H-44)]).filter(Boolean);return `<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round" stroke-linecap="round"/>`;},box=(xs,ys)=>[Math.min(...xs.flat()),Math.max(...xs.flat()),Math.min(0,...ys.flat()),Math.max(...ys.flat())];
 fs.mkdirSync(J('app/tiles'),{recursive:true});const put=(id,b)=>fs.writeFileSync(J(`app/tiles/${id}.svg`),svg(b));
 for(const m of C.MODELS){
  if(m.id==='leaf'){const xs=O.range(5,45,60),y=['c3','mid','c4'].map(k=>L.sweep(L.DEFAULTS,'tair',xs,k).map(r=>r.A)),b=box([xs],y);put(m.id,y.map((v,i)=>line(xs,v,['#234b7a','#9a6410','#1f6a57'][i],3,1,b)).join(''));}
  else if(m.id==='seeds'){const p=S.seeds(S.GOLD,260),k=84/Math.sqrt(260);put(m.id,p.map(([x,y],i)=>`<circle cx="${(160+x*k).toFixed(1)}" cy="${(90+y*k).toFixed(1)}" r="3.4" fill="${i%8===0?'#a83a36':i%13===0?'#234b7a':'#d9a72b'}"/>`).join(''));}
  else if(m.id==='families'){const r=S.families(.62,6,40,5),t=r.trees.map((t,i)=>[t,i]).filter(([t])=>t.length>14&&t.length<70)[0][0],kids=t.map(()=>[]);t.forEach((n,i)=>n.parent>=0&&kids[n.parent].push(i));let c=0;const lay=i=>{if(!kids[i].length)t[i].x=c++;else{kids[i].forEach(lay);t[i].x=(t[kids[i][0]].x+t[kids[i][1]].x)/2;}};lay(0);const X=n=>30+n.x/(c-1)*260,Y=n=>164-n.g*24;put(m.id,t.filter(n=>n.parent>=0).map(n=>`<path d="M${X(t[n.parent]).toFixed(1)} ${Y(t[n.parent])}L${X(n).toFixed(1)} ${Y(n)}" stroke="#6a4590" stroke-width="2.6" stroke-linecap="round"/>`).join('')+t.filter((n,i)=>!kids[i].length&&n.g<6).map(n=>`<circle cx="${X(n).toFixed(1)}" cy="${Y(n)}" r="4" fill="#a83a36"/>`).join('')+`<circle cx="${X(t[0]).toFixed(1)}" cy="164" r="5" fill="#6a4590"/>`);}
  else if(m.id==='drift'){const r=S.drift(100,.05,60,2),T=120,xs=O.range(0,T,T+1);put(m.id,r.paths.map(p=>line(xs,xs.map(i=>i<p.length?p[i]:p.at(-1)),p.at(-1)===1?'#1f6a57':'#a83a36',1.6,.75,[0,T,0,1])).join(''));}
  else if(m.id==='patterns'){const n=128,s=S.patterns(n,8);s.step(.035,.062,9000);let b='';const h=2.5;for(let y=0;y<72;y++)for(let x=0;x<128;){if(s.v[y*n+x]<=.17){x++;continue;}let e=x;while(e<128&&s.v[y*n+e]>.17)e++;b+=`M${x*h} ${y*h}h${(e-x)*h}v${h}h-${(e-x)*h}z`;x=e;}put(m.id,`<path d="${b}" fill="#1f6a57"/>`);}
  else{const c=globalThis.FokoModelCards.byId(m.id);if(m.plane){const r=O.run('time',c,{}),f=k=>r.all.Y[r.all.ids.indexOf(k)],x=f('x'),z=f('z');const rr=globalThis.FokoAsk.simulate(c,{points:3000}).result;put(m.id,(()=>{const X=rr.Y[0],Z=rr.Y[2],p=X.map((v,i)=>[(v+20)/40*300+10,172-Z[i]/48*164]);return `<path d="M${p.map(q=>q.map(v=>v.toFixed(1)).join(' ')).join('L')}" fill="none" stroke="#234b7a" stroke-width="1.1"/>`;})());}
   else if(m.id==='birth-death'){const r=O.run('chance',c,{runs:14,seed:3}),ys=r.series.map(s=>s.y),b=box([r.x],ys);put(m.id,ys.map((y,i)=>line(r.x,y,i===ys.length-1?'#a83a36':'#234b7a',i===ys.length-1?3:1.3,i===ys.length-1?1:.6,b)).join(''));}
   else if(['schlogl','toggle'].includes(m.id)){const r=O.run('settle',c,{}),ys=r.series.map(s=>s.y),b=box([r.x],ys);const Y=v=>H-22-(v-b[2])/(b[3]-b[2])*(H-44);put(m.id,ys.map(y=>line(r.x,y,'#234b7a',1.8,.8,b)).join('')+r.levels.map(l=>`<path d="M24 ${Y(l.y).toFixed(1)}H296" stroke="${l.stable?'#1f6a57':'#a83a36'}" stroke-width="2.4" ${l.stable?'':'stroke-dasharray="6 5"'}/>`).join(''));}
   else{const o=(m.out||c.outputs),u=c.states.find(s=>s.id===o[0]).unit,r=O.run('time',c,{outputs:o.filter(k=>c.states.find(s=>s.id===k).unit===u)}),ys=r.series.map(s=>s.y),b=box([r.x],ys);put(m.id,ys.map((y,i)=>line(r.x,y,INK[i%4],3,1,b)).join(''));}}
 }
 console.log('tiles',fs.readdirSync(J('app/tiles')).length);
}
