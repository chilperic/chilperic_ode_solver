/* Loaded only by the directory; do not add catalogue UI weight to computation pages. */
(function(root){'use strict';
const $=id=>document.getElementById(id),esc=root.FokoResearchUI.esc,TOOLS=root.FokoResearchTools,catalog=root.FokoScientificExampleCatalog||[];
if($('labDirectory')){
 const query=$('labQuery'),group=$('labGroup');let page=1;
 const methods=root.FokoLabMethodIndex||{};
 const labsFor={'studio.html':[], 'workbench.html':[], 'ode.html':['ODE'], 'stochastic.html':['Stochastic'], 'steady.html':['Steady State'], 'bifurcation.html':['Bifurcation'], 'agent.html':['Agent'], 'population-genetics.html':['Population Genetics'], 'evolution.html':['Evolution Landscapes'], 'sensitivity.html':[], 'optimization.html':['Optimization'], 'fitting.html':['Fitting'], 'statistics.html':['Statistics'], 'advanced-methods.html':['Advanced Methods'], 'ai-modeling.html':['AI Modeling'], 'sciml.html':['SciML'], 'ml.html':['Machine Learning'], 'linear-algebra.html':['Linear Algebra'], 'networks.html':['Networks'], 'symbolic.html':['Symbolic']};
 for(const l of (root.FokoUpgrade?.labs||[]))labsFor[l.route]=[l.title];
 for(const m of (root.FokoIntegration?.modules||[]))labsFor[m[1]]=[m[4]];
 const friendly={'ODE dynamics':'ODE Lab','Stochastic processes':'Stochastic Lab','Equilibria':'Steady-State Lab','Optimization':'Optimization Lab'};
 group.innerHTML='<option value="">All areas</option>'+[...new Set(TOOLS.map(t=>t[3]))].map(v=>`<option>${esc(v)}</option>`).join('');
 const params=new URLSearchParams(location.search);if(params.has('q'))query.value=params.get('q');if([...group.options].some(o=>o.value===params.get('area')))group.value=params.get('area');
 const ORDER=['Living systems','Evolution','Dynamics','Stochastic dynamics','Populations','Model authoring','Inference','Scientific ML','Mathematics','Teaching reductions'];
 const AREA_NOTE={'Living systems':'Whole organisms and cells: plants, leaves, T cells, lipids','Evolution':'Landscapes, populations and the C3–C4 continuum','Dynamics':'How a model moves in time, and where it settles','Populations':'Many individuals, drift and selection','Model authoring':'Write your own equations and run them','Inference':'Fit, test and explore models against data','Scientific ML':'Learning methods next to mechanistic models','Mathematics':'The algebra and structure underneath','Stochastic dynamics':'Chance events, noise and rare transitions','Teaching reductions':'Small models that make one idea visible'};
 // One page, grouped by scientific area: no pagination, so every lab stays one scroll away.
 function card(t){
  const methodList=methods[t[1]]||[],labels=labsFor[t[1]]||[],count=catalog.filter(c=>labels.includes(c.lab)).length;
  const exampleHref=labels.length?'examples.html?lab='+encodeURIComponent(labels[0]):t[1]==='studio.html'?'studio.html#catalogueBlock':t[1]==='sensitivity.html'?'sensitivity.html':'examples.html';
  return `<article class="directory-item" data-route="${esc(t[1])}"><div class="directory-item-heading"><h3><a href="${esc(t[1])}">${esc(friendly[t[0]]||t[0])}</a></h3></div><p>${esc(String(t[2]).replace(/[.\s]+$/,''))}.</p><div class="actions"><a class="button-link" href="${esc(t[1])}">Open lab</a><a class="directory-examples" href="${esc(exampleHref)}">${count?count+' examples':'Examples'} →</a></div>${methodList.length?`<details class="directory-methods"><summary>Method options</summary><ul>${methodList.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p>Availability and validation qualifications remain in the lab.</p></details>`:''}</article>`;
 }
 function renderLabs(){
  const q=query.value.trim().toLowerCase();const rows=TOOLS.filter(t=>(!group.value||t[3]===group.value)&&(t.join(' ')+' '+(methods[t[1]]||[]).join(' ')).toLowerCase().includes(q));
  $('labCount').textContent=rows.length?(rows.length===TOOLS.length?`All ${TOOLS.length} labs, grouped by scientific area`:`${rows.length} of ${TOOLS.length} labs match`):`No matching labs. All ${TOOLS.length} remain available; clear the filters.`;
  const pager=document.querySelector('.directory-top-pager');if(pager)pager.hidden=true;
  const areas=[...new Set(rows.map(t=>t[3]))].sort((x,y)=>((ORDER.indexOf(x)+99)%99)-((ORDER.indexOf(y)+99)%99));
  $('labDirectory').innerHTML=areas.map(area=>{const list=rows.filter(t=>t[3]===area);const id='area-'+area.toLowerCase().replace(/[^a-z0-9]+/g,'-');
   return `<section class="directory-area" aria-labelledby="${id}"><header><h2 id="${id}">${esc(area)}</h2><p>${esc(AREA_NOTE[area]||'')}</p><span>${list.length} ${list.length===1?'lab':'labs'}</span></header><div class="directory-area-grid">${list.map(card).join('')}</div></section>`;}).join('')
   ||'<p class="empty-block">No matching labs. Try a broader method name or clear the filters.</p>';
  const jump=$('labAreaJump');if(jump)jump.innerHTML=areas.map(area=>`<a href="#area-${area.toLowerCase().replace(/[^a-z0-9]+/g,'-')}">${esc(area)}</a>`).join('');
 }
 $('labDirectoryFilters').onsubmit=e=>{e.preventDefault();page=1;renderLabs();};[query,group].forEach(x=>x.addEventListener('input',()=>{page=1;renderLabs();}));
 $('labReset').onclick=()=>{query.value='';group.value='';page=1;renderLabs();query.focus();};
 $('labPrevious').onclick=()=>{page--;renderLabs();};$('labNext').onclick=()=>{page++;renderLabs();};renderLabs();
}
})(window);
