import {json,esc,map,codeLink,hrefFor,modelUrl,catalog,button,link,img,machine,rings,facts,gallery,band,table,heading,intro,breadcrumb,icons,ui,products,equipment as e,sectorKeys} from './components.mjs';
function exhibit(h){
  const pins=[[662,392],[152,283],[601,222]];
  const lines=(size,paths)=>`<svg class="lines ${size}" viewBox="0 0 800 780" aria-hidden="true">${map(pins,([x,y],i)=>`<polyline pathLength="1" points="${x},${y} ${paths[i]}"/><circle cx="${x}" cy="${y}" r="4"/>`)}</svg>`;
  return `<figure class="exhibit"><div class="subject">${machine(1,'high')}</div>${rings()}
  ${lines('large',['746,476 746,608 591,608','152,213 98,159 14,159','668,147 774,147'])}
  ${lines('small',['767,497 767,699 425,699','67,198 67,46 0,46','726,89 798,89'])}
  ${map(h.pins,(s,i)=>`<span class="pin p${i}">${esc(s)}</span>`)}</figure>`;
}
export function home(){
  const h=json('home'), [ct,cp,download,send]=h.catalog;
  const hero=`<section class="hero dark"><div class="scene"><div class="intro">
    <h1>${h.title.replace(' Without',' <span>Without')}</span></h1><p>${esc(h.lead)}</p>
    <div class="actions">${button('/products/',h.actions[0])}${button('/contact/',h.actions[1],'secondary','')}</div>
    </div>${exhibit(h)}</div></section>`;
  const entry=([t,p])=>`<div class="entry"><h3>${esc(t)}</h3><p>${esc(p)}</p></div>`;
  const modules=band(heading(h.moduleTitle,h.moduleLead)+`<div class="modules">${map(h.modules,(item,i)=>`<a href="/products/${e.tabs[i+1][1]}" class="unit"><div class="still">${machine([0,2,4,8][i])}</div>${entry(item)}</a>`)}</div>
  <a class="spares" href="/products/sk-sp/">${img('m10-01',h.spares)}${esc(h.spares)}${icons.arrow}</a>`);
  const industries=band(heading(h.sectorTitle)+`<div class="industries">${map(h.sectors,(item,i)=>`<a href="/applications/#${sectorKeys[i]}"><div class="crop">${img(sectorKeys[i],item[0])}</div>${entry(item)}</a>`)}</div>`,'dark sectors');
  const proof=band(heading(...h.proof)+
    `<dl class="metrics">${map(h.metrics,([x,y])=>`<div><dt>${esc(x)}</dt><dd>${esc(y)}</dd></div>`)}</dl>`+
    gallery(h.shots.map((x,i)=>[['m02-03','m03-05','m06-03','m00-01'][i],x]),'four')+
    facts(h.promise,'two')+link('/about/',h.factory,'text-link','arrow'),'fog proof');
  const cta=band(`<div><h2>${esc(ct)}</h2><p>${esc(cp)}</p></div><div class="actions">${button(catalog,download,'primary','download')}${button('/contact/',send,'secondary','open')}</div>`,'dark catalog');
  return hero+modules+industries+proof+cta;
}
function card(i,small=false){
  const p=products[i],url=hrefFor(p.code);
  const choice=`<a href="${url}" class="equipment-link"><div class="still">${machine(i)}</div><div class="code">${p.code}${icons.open}</div><h${small?3:2}>${esc(p.name)}</h${small?3:2}></a>`;
  if(small)return `<article class="item">${choice}</article>`;
  return `<article class="item" data-group="${p.group}">${choice}
    <div class="pills">${map(p.metrics.slice(0,2),([,v])=>`<span>${esc(v)}</span>`)}</div>
    <div class="item-links">${link(url,ui['Card Primary Link'])}${link(modelUrl(p.code),ui['Card Secondary Link'],'','open')}</div>
  </article>`;
}
export function hub(ctx){
  const filters=`<div class="filters" role="group" aria-label="${ui['Product Filter Tablist ARIA Label']}">${map(e.tabs,([name,hash],i)=>`<button type="button" id="${hash?.slice(1)||'all'}" aria-pressed="${!i}">${esc(name)}</button>`)}</div>
  <output class="sr" id="result" aria-live="polite" data-format="${ui['Product Filter Status Announcement']}"></output>`;
  return intro(ctx,e.intro,`<div class="hub-line">${rings()}${machine(2,'high')}${machine(0,'auto')}</div>`,'','hub')+
  `<div class="wrap catalog-grid">${filters}<div class="results">${map(products,(_,i)=>card(i))}</div></div>`+
  band(table(e.matrix),'fog selection');
}
export function specs(p){
  const {columns,rows,title}=p.specs;
  // SK-SP has five part groups. Keep a two-line row group for each:
  // compatible series, then grade and sizing basis.
  const content=columns?map(rows,([part,series,grade,size])=>`<tbody>
    <tr><th rowspan="2" scope="rowgroup"><span class="sr">${columns[0]} </span>${esc(part)}</th><td colspan="2"><b>${columns[1]}</b>${codeLink(series)}</td></tr>
    <tr><td><b>${columns[2]}</b>${esc(grade)}</td><td><b>${columns[3]}</b>${esc(size)}</td></tr></tbody>`):
    `<tbody>${map(rows,([label,value])=>`<tr><th scope="row">${esc(label)}</th><td>${esc(value)}</td></tr>`)}</tbody>`;
  return `<div class="spec"><h2 id="specs">${esc(title)}</h2><table aria-labelledby="specs" class="${columns?'parts':''}">${content}</table><p class="note">${esc(p.note)}</p></div>`;
}
export function detail(ctx,index){
  const p=products[index],sp=index===9;
  const [quote,chat,pdf]=e.actions.map(s=>s.replace('<MODEL>',p.code));
  const hero=`<section class="topstage dark detail"><div class="wrap">${breadcrumb(ctx)}
  <div class="stage-row">
    <div class="stage-copy"><div class="eyebrow">${esc(p.module)}</div>
    <h1><span>${p.code}</span> ${esc(p.name)}</h1><p>${esc(p.summary)}</p>
    <div class="actions">${button(ctx.inquiry,quote,'primary','open')}${button(ctx.wa,chat,'secondary','wa')}</div>
    ${link(catalog,pdf,'download-link','download')}</div>
    <div class="plate">${rings()}<button class="hero-zoom" data-preview type="button" aria-haspopup="dialog" aria-controls="viewer" aria-label="${ui['Photo Lightbox Open ARIA Label']} · ${p.code}">${machine(index,'high')}</button></div>
  </div>
  <dl class="metrics">${map(p.metrics,([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)}</dl></div></section>`;
  const features=`<div class="features"><h2>${esc(ui[sp?'Spare Categories Heading':'Engineering Features Heading'])}</h2>
    ${sp?facts(p.features,'one'):`<ul>${map(p.features,f=>`<li>${esc(f)}</li>`)}</ul>`}
    <h2>${ui['Typical Applications Heading']}</h2><p>${esc(p.applications)}</p></div>`;
  const related=[[4,6,9],[4,7,9],[4,6,9],[4,7,9],[1,2,6],[6,7,9],[0,5,9],[1,3,9],[1,4,9],[1,3,6]][index];
  return hero+band(features+specs(p),'technical')+
    band(heading(ui['Photo Gallery Heading'])+gallery(p.photos,sp?'four':''),'fog')+
    band(facts(e.support,'three',2),'dark support')+
    band(heading(e.related)+`<div class="results">${map(related,i=>card(i,true))}</div>`,'related');
}
