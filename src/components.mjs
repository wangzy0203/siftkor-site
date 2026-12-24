import {readFileSync} from 'node:fs';
export const json=name=>JSON.parse(readFileSync(new URL(`./${name}.json`,import.meta.url),'utf8'));
export const site=json('global'), ui=site.ui, routes=json('routes'), icons=json('icons'), photos=json('images');
export const equipment=json('equipment'), products=equipment.products, library=json('resources'), sectors=json('applications');
export const catalog=site.footer[1][1].at(-1)[1], phone=site.contact[2][1].replace(/\s/g,''), whatsapp='https://wa.me/'+phone.slice(1);
export const homeUrl=site.origin+'/';
export const systemUrl='/contact/?system=closed-loop-module';
export const map=(array,fn)=>array.map(fn).join('');
export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const hrefFor=code=>`/products/${code.toLowerCase()}/`;
export const codeLink=s=>esc(s).replace(/\bSK-[A-Z0-9]+\b/g,c=>products.some(p=>p.code===c)?`<a class="sku" href="${hrefFor(c)}">${c}</a>`:c);
export const modelUrl=code=>'/contact/?model='+code;
export const modelImg=i=>'m'+String(i+1).padStart(2,'0');
export const waUrl=text=>whatsapp+'?text='+encodeURIComponent(text);
export const articleUrl=i=>routes[i+16].path;
export const sectorKeys=['ingredients','pharmaceuticals','lithium','chemicals'];
export function context(path){
  const model=products.find(p=>hrefFor(p.code)===path)?.code;
  const system=path==='/systems/';
  const inquiry=model?modelUrl(model):system?systemUrl:'/contact/';
  const greeting=model?ui['Product Detail WhatsApp Contextual Greeting Template'].replace('{MODEL}',model):
    system?ui['System Contextual WhatsApp Greeting Template']:site.greeting;
  return {path,model,inquiry,wa:waUrl(greeting)};
}
export function img(key,alt,mode='lazy',cls=''){
  const [w,h]=photos[key]||({wordmark:[1280,208],'qr-site':[256,256],'qr-whatsapp':[256,256]})[key];
  if(!alt) throw Error('Missing alt '+key);
  const loading=mode==='lazy'?' loading="lazy" decoding="async"':mode==='high'?' fetchpriority="high"':'';
  return `<img src="/images/${key}.${photos[key]?'webp':'svg'}" width="${w}" height="${h}" class="${cls}" alt="${esc(alt)}" draggable="false"${loading}>`;
}
export function machine(i,mode){
  const p=products[i];
  return img(modelImg(i),p.code+' '+p.name,mode,'machine');
}
export const ext=url=>url.startsWith(whatsapp)?' target="_blank" rel="noopener noreferrer"':url===catalog?' download':'';
export function link(url,text,cls='',icon=''){
  return `<a class="${cls}" href="${esc(url)}"${ext(url)}>${esc(text)}${icons[icon]||''}</a>`;
}
export const button=(url,text,style='primary',icon='arrow')=>link(url,text,'btn '+style,icon);
export const heading=(title,p='')=>`<div class="heading"><h2>${esc(title)}</h2>${p?`<p>${esc(p)}</p>`:''}</div>`;
export function band(content,cls='',id=''){
  return `<section class="band ${cls}"${id?` id="${id}"`:''}><div class="wrap">${content}</div></section>\n`;
}
export function facts(data,cls='',level=3){
  return `<div class="facts ${cls}">${map(data,([t,p])=>`<div><h${level}>${esc(t)}</h${level}><p>${codeLink(p)}</p></div>`)}</div>`;
}
export function gallery(list,cls=''){
  return `<div class="gallery ${cls}">${map(list,([key,caption])=>`<figure><button type="button" class="zoom" data-preview aria-label="${ui['Photo Lightbox Open ARIA Label']} · ${esc(caption)}" aria-haspopup="dialog" aria-controls="viewer">${img(key,caption)}<span>${icons.open}</span></button><figcaption>${esc(caption)}</figcaption></figure>`)}</div>`;
}
export function table({title,columns,rows,note},level=2){
  return `<div class="matrix">${title?`<h${level}>${esc(title)}</h${level}>`:''}
  <table><thead><tr>${map(columns,x=>`<th scope="col">${codeLink(x)}</th>`)}</tr></thead>
  <tbody>${map(rows,([key,...rest])=>`<tr><th scope="row">${codeLink(key)}</th>${map(rest,(x,i)=>`<td><span class="mobile-label" aria-hidden="true">${codeLink(columns[i+1])}</span>${codeLink(x)}</td>`)}</tr>`)}</tbody></table>
  ${note?`<p class="note">${esc(note)}</p>`:''}</div>`;
}
export function rings(){
  return `<svg class="arcs" viewBox="0 0 800 780" aria-hidden="true">
  ${map([301,320,366],r=>`<circle cx="410" cy="370" r="${r}"/>`)}
  <path d="${map(Array.from({length:72},(_,i)=>i),i=>{
    const a=i*Math.PI/36,point=r=>[410+r*Math.sin(a),370-r*Math.cos(a)].map(n=>n.toFixed(2)).join(' ');
    return `M${point(321)}L${point(i%6?317:309)}`;
  })}"/></svg>`;
}
export function crumbs({path,model}){
  const trail=[[ui['Breadcrumb Home Label'],'/']];
  if(path==='/')return trail;
  const parent=site.nav.find(([,url])=>path.startsWith(url));
  if(parent)trail.push(parent);
  if(parent?.[1]!==path)trail.push([model||routes.find(r=>r.path===path).title.split(' | ')[0],path]);
  return trail;
}
export function breadcrumb(ctx){
  return `<nav class="crumbs" aria-label="${ui['Breadcrumb Navigation ARIA Label']}">${map(crumbs(ctx),([title,url])=>url===ctx.path?
    `<span aria-current="page">${esc(title)}</span>`:link(url,title))}</nav>`;
}
export function intro(ctx,items,picture='',action='',cls=''){
  const [kicker,title,lead]=items;
  return `<section class="topstage dark ${cls}"><div class="wrap">
  ${breadcrumb(ctx)}<div class="stage-row"><div class="stage-copy">
    ${kicker?`<div class="eyebrow">${esc(kicker)}</div>`:''}
    <h1>${esc(title)}</h1>${lead?`<p>${esc(lead)}</p>`:''}${action}
  </div>${picture}</div></div></section>`;
}
function nav(ctx){
  return `<nav class="main-nav" aria-label="${ui['Primary Navigation ARIA Label']}">${map(site.nav,([label,url])=>`<a href="${url}"${ctx.path.startsWith(url)?' aria-current="'+(ctx.path===url?'page':'true')+'"':''}>${label}</a>`)}</nav>
  ${button(ctx.inquiry,site.quote,'primary quote','open')}`;
}
const brand=()=>`<a href="/" class="wordmark" aria-label="${ui['Brand Home ARIA Label']}">${img('wordmark',site.brand,'auto')}</a>`;
export function header(ctx){
  return `<a class="skip" href="#main">${ui['Skip Link']}</a>
  <header class="mast"><div class="wrap">${brand()}<div class="wide-nav">${nav(ctx)}</div>
  <button type="button" id="menu-open" aria-expanded="false" aria-label="${ui['Mobile Menu Open ARIA Label']}" aria-haspopup="dialog" aria-controls="menu">${icons.menu}</button></div></header>
  <dialog id="menu" aria-label="${ui['Primary Navigation ARIA Label']}"><div class="wrap">
  <div class="menu-head">${brand()}<button type="button" autofocus data-dismiss aria-label="${ui['Mobile Menu Close ARIA Label']}">${icons.close}</button></div>
  ${nav(ctx)}</div></dialog>`;
}
export function footer(ctx,hasGallery){
  const [domain,email,tel,place]=site.contact.map(x=>x[1]);
  return `<footer><div class="wrap">
  <div class="identity">${brand()}<p>${site.brand} — ${esc(site.slogan)}</p>
  <div>${link(homeUrl,domain)}${link('mailto:'+email,email)}${link('tel:'+phone,tel)}<span>${place}</span></div></div>
  <nav aria-label="${ui['Footer Navigation ARIA Label']}">${map(site.footer,([title,links])=>`<div><strong>${esc(title)}</strong>${map(links,([text,url])=>link(url,text))}</div>`)}</nav>
  <div class="legal">${site.copyright}</div></div></footer>
  <aside class="dock" aria-label="${ui['Persistent Desktop Dock ARIA Label']}" data-mobile="${ui['Mobile Sticky Bar ARIA Label']}">
    <a href="${ctx.wa}"${ext(ctx.wa)}>${icons.wa}${site.wa}</a><a href="${ctx.inquiry}">${icons.mail}${site.inquiry}</a>
  </aside>
  ${hasGallery?`<dialog id="viewer" aria-labelledby="photo-caption">
  <button type="button" autofocus data-dismiss aria-label="${ui['Photo Lightbox Close ARIA Label']}">${icons.close}</button>
  <figure><figcaption id="photo-caption"></figcaption></figure></dialog>`:''}`;
}
