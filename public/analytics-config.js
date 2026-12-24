(() => {
  const config = {
    GA4_MEASUREMENT_ID: "G-1ZZG14NF9P",
    CLARITY_PROJECT_ID: "zxzg0vlk2l"
  };
  if (location.hostname !== "siftkor.com") return;
  const ga = /^G-[A-Z0-9]{10}$/.test(config.GA4_MEASUREMENT_ID);
  const clarity = /^[a-z0-9]{8,16}$/.test(config.CLARITY_PROJECT_ID);
  if (!ga && !clarity) return;
  const inject = src => {
    const script=document.createElement('script');
    script.async=true;
    script.src=src;
    document.head.append(script);
  };
  if (ga) {
    window.dataLayer=window.dataLayer||[];
    window.gtag=function(){window.dataLayer.push(arguments);};
    window.gtag('js',new Date());
    window.gtag('config',config.GA4_MEASUREMENT_ID,{page_location:location.origin+location.pathname,allow_google_signals:false});
    const host=['www','googletagmanager','com'].join('.');
    inject('https://'+host+'/gtag/js?id='+config.GA4_MEASUREMENT_ID);
  }
  if (clarity) {
    window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments);};
    inject('https://'+['www','clarity','ms'].join('.')+'/tag/'+config.CLARITY_PROJECT_ID);
  }
  document.addEventListener('click',event=>{
    const el=event.target.closest('a,button');
    if (!el) return;
    const url=el.getAttribute('href')||el.dataset.base||'';
    const name=url.startsWith('https://wa.me/')?'whatsapp_click':
      url.startsWith('/contact/')?'inquiry_entry_click':
      url.startsWith('mailto:')?'email_inquiry_click':
      url.startsWith('/downloads/')?'catalogue_download':
      url.startsWith('tel:')?'phone_click':null;
    if (!name) return;
    if (ga) window.gtag('event',name);
    if (clarity) window.clarity('event',name);
  });
})();
