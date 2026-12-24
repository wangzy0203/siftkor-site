(() => {
  'use strict';
  const one = query => document.querySelector(query);
  const mobile = matchMedia('(max-width: 999px)');
  const dock = one('.dock');
  const desktopLabel = dock.getAttribute('aria-label');
  const menuButton = one('#menu-open');
  const menu = one('#menu');
  const viewer = one('#viewer');
  let origin;
  function show(dialog, trigger) {
    if (dialog.open) return;
    origin = trigger;
    dialog.classList.remove('leaving');
    dialog.showModal();
    dialog.querySelector('[data-dismiss]').focus({preventScroll:true});
    if (dialog === menu) menuButton.setAttribute('aria-expanded','true');
  }
  async function dismiss(dialog) {
    if (!dialog.open || dialog.classList.contains('leaving')) return;
    dialog.classList.add('leaving');
    // Wait for the actual transition, including system motion and time-scale overrides.
    await Promise.allSettled(dialog.getAnimations().map(animation => animation.finished));
    if (!dialog.classList.contains('leaving')) return;
    dialog.close();
    dialog.classList.remove('leaving');
    if (dialog === menu) menuButton.setAttribute('aria-expanded','false');
    origin?.focus({preventScroll:true});
  }
  for (const dialog of document.querySelectorAll('dialog')) {
    dialog.addEventListener('cancel', e => { e.preventDefault(); dismiss(dialog); });
    dialog.addEventListener('click', e => {
      if (e.target === dialog || e.target.closest('[data-dismiss]')) dismiss(dialog);
    });
  }
  menuButton.addEventListener('click', () => show(menu,menuButton));
  menu.addEventListener('click', e => { if (e.target.closest('a')) dismiss(menu); });
  const layout = () => {
    dock.setAttribute('aria-label',mobile.matches ? dock.dataset.mobile : desktopLabel);
    if (!mobile.matches && menu.open) dismiss(menu);
  };
  mobile.addEventListener('change',layout);
  layout();
  window.addEventListener('pageshow',event=>{
    if (event.persisted) document.querySelectorAll('dialog[open]').forEach(dismiss);
  });
  if (viewer) {
    const caption = one('#photo-caption');
    document.querySelectorAll('[data-preview]').forEach(trigger => {
      trigger.addEventListener('click', () => {
        const image = trigger.querySelector('img').cloneNode(false);
        image.loading = 'eager';
        viewer.querySelector('img')?.remove();
        caption.before(image);
        caption.textContent = image.alt;
        show(viewer,trigger);
      });
    });
  }

  const filters = [...document.querySelectorAll('.filters button')];
  if (filters.length) {
    const list = [...document.querySelectorAll('[data-group]')];
    const status = one('#result');
    function filter(restore) {
      const selected = Math.max(0, filters.findIndex(el => location.hash === '#'+el.id));
      filters.forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)));
      let count = 0;
      for (const el of list) {
        el.hidden = selected !== 0 && Number(el.dataset.group) !== selected;
        if (!el.hidden) count++;
      }
      status.value = status.dataset.format.replace('{count}',count);
      if (restore && location.hash) one('.filters').scrollIntoView({block:'start'});
    }
    filters.forEach((el,i) => el.addEventListener('click', () => {
      if (el.getAttribute('aria-pressed') === 'true') return;
      history.pushState(null,'',location.pathname+location.search+(i?'#'+el.id:''));
      filter(false);
    }));
    window.addEventListener('hashchange',()=>filter(true));
    filter(false);
    if(location.hash) window.addEventListener('load',()=>filter(true),{once:true});
  }

  const jump = one('.jump');
  if (jump) {
    const links = [...jump.querySelectorAll('a')];
    const sections = links.map(a=>one(a.hash));
    const strip = jump.firstElementChild;
    let active, scheduled;
    const sync=()=>{
      scheduled=false;
      const line=jump.getBoundingClientRect().bottom+48;
      const index=Math.max(0,sections.findLastIndex(s=>s.getBoundingClientRect().top<=line));
      if (active===links[index]) return;
      active?.removeAttribute('aria-current');
      active=links[index];
      active.setAttribute('aria-current','location');
      if(strip.scrollWidth>strip.clientWidth) strip.scrollLeft=active.offsetLeft-20;
    };
    window.addEventListener('scroll',()=>{
      if(!scheduled) { scheduled=true; requestAnimationFrame(sync); }
    },{passive:true});
    sync();
  }

  const form = one('#sizing');
  if (!form) return;
  const params = new URLSearchParams(location.search);
  const picker = one('#model'), banner = one('#preselection');
  const fromSystem = params.get('system') === 'closed-loop-module';
  const selected = fromSystem ? 'SK-MOD3000' : params.get('model')?.toUpperCase();
  const sectors = JSON.parse(banner.dataset.sectors);
  const sector = Object.hasOwn(sectors,params.get('sector')) ? sectors[params.get('sector')] : '';
  if (selected && [...picker.options].some(o=>o.value===selected)) picker.value=selected;
  function updateSelection(){
    const label=[sector,picker.value ? picker.selectedOptions[0].text : ''].filter(Boolean).join(' · ');
    banner.hidden=!label;
    banner.textContent=banner.dataset.template.replace('{SELECTION}',label);
  }
  updateSelection();
  const prepared=one('#prepared'),brief=one('#brief'),error=one('#error'),notice=one('#notice');
  const fields=[...form.querySelectorAll('input,select,textarea')];
  const copy=one('#copy');
  form.addEventListener('input',e=>{
    prepared.hidden=true;
    brief.textContent='';
    notice.textContent='';
    e.target.removeAttribute('aria-invalid');
    if (!form.querySelector('[aria-invalid]')) error.hidden=true;
    if (e.target===picker) {
      banner.hidden=!sector;
      banner.textContent=banner.dataset.template.replace('{SELECTION}',sector);
    }
  });
  form.addEventListener('submit',e=>{
    e.preventDefault();
    let first;
    for (const el of fields) {
      const value=el.value.trim();
      if ((el.required && !value) || !el.validity.valid || (el.type==='email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))) {
        el.setAttribute('aria-invalid','true');
        first ||= el;
      } else el.removeAttribute('aria-invalid');
    }
    error.hidden=!first;
    prepared.hidden=!!first;
    if (first) {
      const field=first.closest('.field');
      const row=field.previousElementSibling;
      (row?.matches('.field:not(.span)') && row.offsetTop===field.offsetTop ? row : field).before(error);
      first.focus({preventScroll:true});
      error.scrollIntoView({block:'start'});
      return;
    }
    const lines=[prepared.querySelector('h2').textContent];
    if (sector) lines.push(sector);
    for(const el of fields){
      const text=el===picker ? picker.selectedOptions[0].text : el.value.trim();
      if(text) lines.push(el.labels[0].textContent.replace(/ \*$/,'')+': '+text);
    }
    brief.textContent=lines.join('\n');
    prepared.focus({preventScroll:true});
    prepared.scrollIntoView({block:'start'});
  });
  // Private draft contents never enter an observed href, query string, or analytics payload on this site.
  for (const button of document.querySelectorAll('.dispatch [data-base]')) {
    button.addEventListener('click',()=>{
      const link=document.createElement('a');
      const body=encodeURIComponent(brief.textContent);
      const mail=button.id==='email-brief';
      link.href=button.dataset.base+(mail?'?subject='+encodeURIComponent(prepared.querySelector('h2').textContent)+'&body=':'?text=')+body;
      if (!mail) {link.target='_blank';link.rel='noopener noreferrer';}
      link.click();
    });
  }
  copy.addEventListener('click',async()=>{
    try {
      await navigator.clipboard.writeText(brief.textContent);
      notice.textContent=copy.dataset.success;
    } catch {
      const selection=window.getSelection();
      selection.selectAllChildren(brief);
      notice.textContent=copy.dataset.fallback;
    }
    notice.scrollIntoView({block:'nearest'});
  });
  form.querySelector('[type=submit]').disabled=false;
})();
