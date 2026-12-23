// Every address of the laboratories that existed before version 83 leads to the page that answers the same question now.
//   node tools/forward.mjs        writes the forwarding pages under site/ and docs/ (docs/ is an even older address)
// The old laboratories themselves are on the branch legacy/82.1.0.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),me='https://chilperic.github.io/',m=(id,q)=>`run.html?m=${id}${q?'&q='+q:''}`;
export const MAP={
 'index.html':'index.html','earlier.html':'index.html','platform.html':'index.html','living.html':'index.html','beauty.html':'models.html#maths','fractals.html':m('fern'),
 'examples.html':'models.html','labs.html':'models.html','library.html':'models.html','experiments.html':'models.html','research/index.html':'models.html','analysis.html':'data.html','analysis-studio.html':'data.html','statistics.html':'data.html','workbench.html':'data.html','decision-studio.html':m('climb'),
 'fitting.html':'data.html?q=curve','ml.html':'data.html?q=predict','ai-modeling.html':'data.html?q=predict','sciml.html':'data.html?q=predict','advanced-methods.html':'data.html?q=predict','book-observations.html':'data.html?q=together',
 'ode.html':'run.html?own=1','studio.html':'run.html?own=1','workspace.html':'run.html?own=1','saved-experiments.html':'run.html?own=1','symbolic.html':'run.html?own=1','model.html':'run.html?own=1','ask.html':'run.html',
 'steady.html':m('toggle','settle'),'bifurcation.html':m('wild','all'),'sensitivity.html':m('liver-lipids','matters'),'stochastic.html':m('birth-death'),'random.html':'models.html#chance','randomness.html':m('drift'),'branching.html':m('families'),
 'agent.html':'models.html#agents','networks.html':m('contacts'),'linear-algebra.html':m('matrix'),'optimization.html':'models.html#optimization','diffusion.html':m('ball'),
 'population-genetics.html':m('drift'),'evolution.html':m('climb'),'evolution-hub.html':'models.html#populations','adaptation.html':m('season'),'continuum/index.html':m('leaf'),'continuum/advanced.html':m('leaf','share'),'continuum/approaches.html':m('climb'),
 'leaf-physiology.html':m('leaf'),'leaf/index.html':m('leaf'),'plant-growth.html':m('season'),'plants/index.html':m('season'),'plant-logic.html':me+'projects/plant-logic.html',
 'lipids.html':m('liver-lipids'),'lipids/index.html':m('fatty-acid-synthesis'),'tcell.html':m('tcell-generations'),'tcells/index.html':m('tcell-generations'),
 'book.html':'book.html','docs.html':'book.html','tutorial.html':'book.html','learn.html':'book.html','practice.html':'book.html','programme.html':'book.html',
 'trust.html':'about.html#limits','verify.html':'about.html#limits','recovery.html':'about.html','release.html':'about.html','publication.html':'about.html#limits','integration-notes.html':'about.html','identity.html':'about.html','acknowledgement.html':'about.html#thanks','contributors.html':'about.html#thanks','research/software.html':'about.html',
 'contact.html':me+'#contact','cv.html':me+'cv.html','research.html':me+'#work','research/fatty-acid-metabolism.html':me+'projects/fatty-acid.html','research/photosynthesis.html':me+'projects/leaf-model.html','research/tcell-proliferation.html':me+'projects/tcell.html',
};
if(process.argv[1]===fileURLToPath(import.meta.url)){let n=0;for(const base of ['site','docs'])for(const [from,to] of Object.entries(MAP)){const f=path.join(root,base,from),up='../'.repeat(from.split('/').length),url=to.startsWith('http')?to:up+to,h=url.replace(/&/g,'&amp;');
 // the short-lived "ask" page kept its state after #; its links still work
 const js=from==='ask.html'?`var h=location.hash.slice(1).split('&').map(function(x){return x.replace(/^model=/,'m=').replace('q=simulate','q=time').replace('q=steady','q=settle').replace('q=sensitivity','q=matters')}).join('&');location.replace('${url}'+(h?'?'+h:''))`:`location.replace(${JSON.stringify(url)})`;
 fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Moved · FokoLab</title><meta name="robots" content="noindex"><link rel="canonical" href="${h}"><meta http-equiv="refresh" content="1; url=${h}"><script>${js}</script></head><body><p>This page has moved. <a href="${h}">Go to the new page</a>.</p></body></html>
`);n++;}console.log('forwarding pages',n);}
