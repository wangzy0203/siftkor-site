import {cpSync,mkdirSync,rmSync,writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {dirname,resolve} from 'node:path';
import {createHash} from 'node:crypto';
import {site,esc,context,header,footer,crumbs,library,articleUrl,routes,catalog} from '../src/components.mjs';
import {page} from '../src/pages.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const dist=resolve(root,'dist'),origin=site.origin,share=origin+'/images/og-siftkor-1200x630.jpg';
const canonical=path=>origin+path;
const index=routes.filter(r=>r.path!=='/404.html');
if(index.length!==22||new Set(routes.map(r=>r.path)).size!==23)throw Error('Route inventory');
if(createHash('sha256').update(readFileSync(root+'public'+catalog)).digest('hex')!=='2042e135992b4230c1f166b74cad1cbbdf022c80a9a5297bc87f551d96badc1d')throw Error('Catalog integrity');
function schema(ctx,meta,article){
  const url=canonical(ctx.path);
  const org={'@type':'Organization',name:site.legal,legalName:site.legal,url:canonical('/'),logo:origin+'/apple-touch-icon.png'};
  const trail={'@type':'BreadcrumbList',itemListElement:crumbs(ctx).map(([name,path],i)=>({'@type':'ListItem',position:i+1,name,item:canonical(path)}))};
  let graph;
  if(ctx.path==='/')graph=[org,{'@type':'WebSite',url,name:site.brand,publisher:{'@type':'Organization',name:site.legal}}];
  else if(article)graph=[trail,{'@type':'Article',headline:article.title,description:meta.description,datePublished:article.date,dateModified:article.date,
    author:org,publisher:org,image:share,mainEntityOfPage:url,url,inLanguage:'en'}];
  else if(ctx.path==='/resources/')graph=[trail,{'@type':'FAQPage',url,mainEntity:library.faq.map(([name,text])=>({'@type':'Question',name,acceptedAnswer:{'@type':'Answer',text}}))}];
  else graph=[trail,{'@type':'WebPage',url,name:meta.title,description:meta.description,inLanguage:'en'}];
  return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c');
}
function render(meta){
  const {path}=meta,ctx=context(path),body=page(ctx),title=esc(meta.title),description=esc(meta.description);
  const article=library.articles.find((_,i)=>articleUrl(i)===path),url=canonical(path);
  const tags={
    'og:title':title,'og:description':description,'og:url':url,'og:site_name':site.brand,'og:type':article?'article':'website',
    'og:locale':'en_US','og:image':share,'og:image:width':1200,'og:image:height':630,'og:image:type':'image/jpeg','og:image:alt':site.slogan,
    'twitter:card':'summary_large_image','twitter:title':title,'twitter:description':description,'twitter:image':share,'twitter:image:alt':site.slogan
  };
  const result=`<!doctype html>
<html lang="en"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="#181C36">
<meta http-equiv="x-dns-prefetch-control" content="off">
<title>${title}</title>
<meta name="description" content="${description}">
${path==='/404.html'?'<meta name="robots" content="noindex">':`<link rel="canonical" href="${url}">`}
${Object.entries(tags).map(([key,value])=>`<meta ${key.startsWith('og:')?'property':'name'}="${key}" content="${value}">`).join('\n')}
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon-sk-simplified.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/fonts/Archivo-VF.woff2" as="font" crossorigin type="font/woff2">
<link rel="preload" href="/fonts/Figtree-VF.woff2" as="font" crossorigin type="font/woff2">
<link rel="stylesheet" href="/style.css">
<script type="application/ld+json">${schema(ctx,meta,article)}</script>
<script src="/site.js" defer></script>
<script src="/analytics-config.js" defer></script>
</head><body>
${header(ctx)}<main id="main" tabindex="-1">${body}</main>
${footer(ctx,body.includes('data-preview'))}
</body></html>\n`;
  if(/undefined|\{(?:MODEL|SECTOR)\}|<MODEL>|\[Pending|www\./.test(result))throw Error('Invalid page '+path);
  return result;
}
const files=routes.map(meta=>[dist+meta.path+(meta.path.endsWith('/')?'index.html':''),render(meta)]);
rmSync(dist,{recursive:true,force:true});
cpSync(root+'public',dist,{recursive:true,filter:filename=>!filename.endsWith('.DS_Store')});
for(const [name,body] of files){
  mkdirSync(dirname(name),{recursive:true});
  writeFileSync(name,body);
}
// Last content revision of the locked release, independent of build time.
const revision=library.articles[0].date;
writeFileSync(dist+'/sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://ww&#119;.sitemaps.org/schemas/sitemap/0.9">
${index.map(({path})=>`  <url><loc>${canonical(path)}</loc><lastmod>${revision}</lastmod></url>`).join('\n')}
</urlset>\n`);
console.log(`${files.length} pages · ${index.length} canonical URLs`);
