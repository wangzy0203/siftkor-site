import {site,ui,json,esc,map,codeLink,hrefFor,homeUrl,systemUrl,waUrl,catalog,button,link,img,machine,rings,facts,gallery,band,table,heading,intro,icons,products,sectorKeys,sectors,library,articleUrl,phone,whatsapp} from './components.mjs';
import {home,hub,detail} from './shop.mjs';
const photo=(key,title)=>`<div class="stage-photo">${img(key,title,'high')}</div>`;
const plate=i=>`<div class="plate">${rings()}${machine(i,'high')}</div>`;
function systems(ctx){
  const s=json('systems');
  const layouts=map(s.layouts,([title,p],i)=>{
    const models=[[5,6],[4,1,6],[4,3,7]][i];
    return `<section class="layout"><div><h2>${codeLink(title)}</h2><p>${esc(p)}</p></div>
    <div class="sequence">${map(models,(m,i)=>`${i?icons.arrow:''}<a href="${hrefFor(products[m].code)}">${machine(m)}<span>${products[m].code}</span></a>`)}</div></section>`;
  });
  const action=button(systemUrl,s.cta,'primary','open');
  return intro(ctx,s.intro,plate(8),action,'system')+`<div class="wrap layouts">${layouts}</div>`+
    band(table(s.matrix),'fog')+band(facts(s.scope,'two',2)+action,'dark scope');
}
function applications(ctx){
  const shots=[['m01-09','m07-08','m09-09'],['m04-06','m08-06','m09-08']];
  return intro(ctx,sectors.intro,photo('m09-06',json('about').gallery[7][1]),'','picture')+
    map(sectors.sections,(s,i)=>band(heading(s.title,s.lead)+
      gallery(s.photos.map((x,j)=>[shots[i][j],x]))+
      `<div class="focus">${map(s.industries,([title,p],j)=>{
        const sector=sectorKeys[2*i+j];
        const wa=waUrl(ui['Application Contextual WhatsApp Greeting Template'].replace('{SECTOR}',title));
        return `<article id="${sector}"><h3>${esc(title)}</h3><p>${codeLink(p)}</p><div class="actions">
        ${link('/contact/?sector='+sector,ui['Application Card Inquiry Link'],'text-link','open')}
        ${link(wa,site.wa,'text-link','wa')}</div></article>`;
      })}</div>`+table(s.pairings,3),i?'fog sector':'sector'));
}
function about(ctx){
  const a=json('about');
  const anchors=`<nav class="jump" aria-label="${ui['Secondary Anchor Navigation ARIA Label']}"><div class="wrap">${map(a.anchors,([t,url])=>link(url,t))}</div></nav>`;
  return intro(ctx,a.intro,photo('m02-05',a.intro[1]),'','picture')+anchors+
    band(heading(...a.cluster)+facts(a.standards),'cluster','cluster')+
    band(heading(...a.fabrication)+facts(a.stages,'three')+gallery(a.gallery,'hardware'),'fog','fabrication')+
    band(`<div class="inspection"><div><h2>${esc(a.verification)}</h2>${img('m03-09',a.remote[0])}</div>${facts(a.flow,'one')}</div>`+
      `<div class="remote"><h3>${esc(a.remote[0])}</h3><p>${esc(a.remote[1])}</p></div>`,'dark','verification')+
    band(heading(...a.documentation)+facts(a.records,'two'),'','documentation')+
    band(heading(...a.export)+facts(a.shipping),'fog','export')+
    band(heading(a.service)+facts(a.support)+table(a.maintenance,3)+
      `<div class="actions">${button('/products/sk-sp/',site.footer[0][1][5][0])}${button('/contact/',site.footer[2][1][0][0],'secondary','open')}</div>`,'','service');
}
const guides=['m02-04','m09-07','m10-04'];
const byline=a=>`<div class="byline"><time datetime="${a.date}">${a.date}</time><span>${a.time}</span></div>`;
function resources(ctx){
  const [title,details,label]=library.catalog;
  const feature=`<a href="${catalog}" download class="cover">${img('catalog',title,'high')}</a>`;
  const card=`<div class="download-card"><h2>${esc(title)}</h2><p>${esc(details)}</p>${button(catalog,label,'primary','download')}</div>`;
  const cards=`<div class="guides">${map(library.articles,(a,i)=>`<a href="${articleUrl(i)}"><div class="crop">${img(guides[i],a.tag)}</div><div class="eyebrow">${a.tag}</div><h3>${esc(a.title)}</h3>${byline(a)}<span class="text-link">${ui['Read Guide Link']}${icons.arrow}</span></a>`)}</div>`;
  const faq=`<div class="questions">${map(library.faq,([q,a])=>`<details><summary>${esc(q)}</summary><p>${codeLink(a)}</p></details>`)}</div>`;
  return intro(ctx,library.intro,feature,card,'library')+band(heading(library.heading)+cards)+band(heading(library.faqTitle)+faq,'fog faq');
}
function guide(ctx,i){
  const a=library.articles[i];
  const sections=map(a.sections,({title,body})=>`<section><h2>${esc(title)}</h2>${map(body,part=>typeof part==='string'?`<p>${codeLink(part)}</p>`:
    Array.isArray(part)?`<p><strong>${codeLink(part[0])}:</strong> ${esc(part[1])}</p>`:table(part))}</section>`);
  const [l,url,r,target]=a.actions;
  return `<article>${intro(ctx,[a.tag,a.title],photo(guides[i],a.tag),byline(a),'picture guide-intro')}
    <div class="wrap"><div class="prose"><p class="lead">${esc(a.intro)}</p>${sections}
    <div class="actions">${button(url,l)}${button(target,r,'secondary','open')}</div>
    ${link('/resources/',ui['Back to Resources Link'],'text-link','arrow')}</div></div></article>`;
}
function contact(ctx){
  const c=json('contact'),[error,title,note,email,wa,copy,success,fail,prompt]=c.messages;
  const fields=map(c.fields,([label,id,hint],idx)=>{
    const common=`name="${id}" id="${id}" data-clarity-mask="true" aria-errormessage="error"${label.endsWith('*')?' required':''}`;
    const ph=`placeholder="${esc(hint)}"`;
    let field;
    if(id==='model'){
      field=`<select ${common}>${map(c.options,(text,i)=>`<option value="${i?products[i-1].code:''}">${esc(text)}</option>`)}</select>`;
    }else if(idx>4)field=`<textarea ${common} rows="3" ${ph}></textarea>`;
    else field=`<input type="${['text','email','text','tel'][idx]}" autocomplete="${['name','email','organization','tel'][idx]}" ${common} ${ph}>`;
    return `<div class="field ${idx>=4?'span':''}"><label for="${id}">${esc(label)}</label>${field}</div>`;
  });
  const codes=sectors.sections.flatMap(x=>x.industries.map(([title])=>title));
  const form=`<div><h2>${c.title}</h2>
    <p id="preselection" hidden data-template="${esc(prompt)}" data-sectors="${esc(JSON.stringify(Object.fromEntries(sectorKeys.map((k,i)=>[k,codes[i]]))))}"></p>
    <form id="sizing" method="post" novalidate data-clarity-mask="true">${fields}
    <p id="error" class="span" role="alert" hidden>${esc(error)}</p>
    <button disabled class="btn primary span" type="submit">${c.submit}${icons.arrow}</button></form>
    <section id="prepared" hidden tabindex="-1" data-clarity-mask="true"><h2>${title}</h2><p>${esc(note)}</p>
    <pre id="brief" data-clarity-mask="true"></pre><div class="dispatch">
    <button type="button" class="btn primary" id="email-brief" data-base="mailto:${ui['Direct Email Link Label']}">${esc(email)}${icons.mail}</button>
    <button type="button" class="btn secondary" id="wa-brief" data-base="${whatsapp}">${esc(wa)}${icons.wa}</button>
    <button type="button" class="btn secondary" id="copy" data-success="${success}" data-fallback="${fail}">${copy}</button></div>
    <p id="notice" role="status"></p></section></div>`;
  const direct=[homeUrl,'mailto:'+ui['Direct Email Link Label'],'tel:'+phone];
  const contactCard=`<aside class="direct"><dl>${map(site.contact,([label,value],i)=>`<div><dt>${esc(label)}</dt><dd>${i<3?link(direct[i],value):esc(value)}</dd></div>`)}</dl>
    <div class="qr">${map([homeUrl,whatsapp],(url,i)=>`<a href="${url}"${i?' target="_blank" rel="noopener noreferrer"':''}>${img(i?'qr-whatsapp':'qr-site',ui['QR Caption '+(i+1)])}${ui['QR Caption '+(i+1)]}</a>`)}</div></aside>`;
  return intro(ctx,c.intro,`<div class="signal">${rings()}${icons.mail}</div>`,'','compact contact')+band(form+contactCard,'inquiry');
}
function legal(ctx,i){
  const [title,date,sections]=site.policies[i];
  return intro(ctx,['',title,date],rings(),'','compact policy')+`<div class="wrap"><div class="prose">${map(sections,([t,p])=>`<section><h2>${esc(t)}</h2><p>${esc(p).replaceAll(ui['Direct Email Link Label'],link('mailto:'+ui['Direct Email Link Label'],ui['Direct Email Link Label'],'sku'))}</p></section>`)}</div></div>`;
}
function missing(ctx){
  const [title,p,links]=site.notFound;
  return intro(ctx,['404',title,p],plate(1),`<div class="actions">${map(links,([t,url],i)=>button(url,t,i?'secondary':'primary',''))}</div>${link(catalog,site.footer[1][1].at(-1)[0],'download-link','download')}`,'missing');
}
export function page(ctx){
  if(ctx.model)return detail(ctx,products.findIndex(p=>p.code===ctx.model));
  const i=library.articles.findIndex((_,i)=>articleUrl(i)===ctx.path);
  if(i!==-1)return guide(ctx,i);
  const render={'/':home,'/products/':hub,'/systems/':systems,'/applications/':applications,'/about/':about,
    '/resources/':resources,'/contact/':contact,'/privacy/':c=>legal(c,0),'/terms/':c=>legal(c,1),'/404.html':missing};
  return render[ctx.path](ctx);
}
