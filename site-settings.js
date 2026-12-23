(function(){
  const SUPABASE_URL="https://unnngjgvortrldpdzfdk.supabase.co";
  const SUPABASE_KEY="sb_publishable_cn195gaW2ISi_JNYkYmGyA_m0vU30m2";
  const defaults={
    whatsapp_number:"260978616468",
    phone_number:"+260978616468",
    enquiry_email:"trustspares@live.com",
    company_address:"Plot 8486 Lumumba Road, Lusaka, Zambia"
  };
  const formatPhone=value=>{
    const digits=String(value||"").replace(/\D/g,"");
    if(digits.length===12&&digits.startsWith("260"))return "+260 "+digits.slice(3,5)+" "+digits.slice(5,8)+" "+digits.slice(8);
    return String(value||defaults.phone_number);
  };
  const replaceText=(oldValue,newValue)=>{
    if(!oldValue||oldValue===newValue)return;
    const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    let node;
    while((node=walker.nextNode()))if(node.nodeValue.includes(oldValue))node.nodeValue=node.nodeValue.split(oldValue).join(newValue);
  };
  async function apply(){
    try{
      const db=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY);
      const {data,error}=await db.from("tts_site_contact_settings").select("whatsapp_number,phone_number,enquiry_email,company_address").eq("id","main").maybeSingle();
      if(error||!data)return;
      const settings={...defaults,...data};
      const wa=String(settings.whatsapp_number).replace(/\D/g,"");
      const phone=String(settings.phone_number);
      const email=String(settings.enquiry_email);
      document.querySelectorAll('a[href*="wa.me/"]').forEach(a=>{
        const url=new URL(a.href);
        a.href="https://wa.me/"+wa+(url.search||"");
      });
      document.querySelectorAll('a[href^="tel:"]').forEach(a=>a.href="tel:"+phone.replace(/\s/g,""));
      document.querySelectorAll('a[href^="mailto:"]').forEach(a=>{
        const url=new URL(a.href);
        a.href="mailto:"+email+(url.search||"");
      });
      replaceText("trustspares@live.com",email);
      replaceText("+260 97 861 6468",formatPhone(phone));
      replaceText("+260978616468",phone);
      replaceText("Plot 8486 Lumumba Road, Lusaka, Zambia",settings.company_address);
    }catch(error){console.warn("Public contact settings could not be applied:",error);}
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",apply,{once:true});else apply();
})();
/* Readability layer: keep page copy on clear, high-contrast surfaces while backgrounds remain visible around it. */
(function(){
 const css=`
 .tts-readable-panel{background:rgba(255,255,255,.97)!important;color:#172033!important;border:1px solid #dce3ed!important;border-radius:16px!important;padding:18px!important;box-shadow:0 8px 24px rgba(16,35,65,.12)!important}
 .tts-readable-panel h1,.tts-readable-panel h2,.tts-readable-panel h3,.tts-readable-panel h4,.tts-readable-panel strong,.tts-readable-panel label{color:#102b66!important}
 .tts-readable-panel p,.tts-readable-panel li,.tts-readable-panel span,.tts-readable-panel small,.tts-readable-panel div{color:#263447}
 .tts-readable-panel a{color:#174d9b!important}
 .tts-readable-panel .btn,.tts-readable-panel button{color:#fff!important}
 #products .section-head,#brands .section-head,#featured .section-head,#promotionsSection .section-head,#homePromotionsSection .section-head,#contact .section-head,#customer-enquiry .section-head,#about .about-copy,#products .catalogue-tools,#customer-enquiry form,#contact .category{background:rgba(255,255,255,.97)!important;color:#172033!important;border:1px solid #dce3ed!important;border-radius:16px!important;padding:18px!important;box-shadow:0 8px 24px rgba(16,35,65,.10)!important}
 #products .section-head h2,#brands .section-head h2,#featured .section-head h2,#promotionsSection .section-head h2,#homePromotionsSection .section-head h2,#contact .section-head h2,#customer-enquiry .section-head h2,#about .about-copy h2{color:#102b66!important}
 #products .section-head p,#brands .section-head p,#featured .section-head p,#promotionsSection .section-head p,#homePromotionsSection .section-head p,#contact .section-head p,#customer-enquiry .section-head p,#about .about-copy p{color:#344256!important}
 #products .category,#featured .category,#promotionsSection .category,#homePromotionsSection .category,#contact .category{background:#fff!important;color:#172033!important}
 #products .category h3,#featured .category h3,#promotionsSection .category h3,#homePromotionsSection .category h3,#contact .category h3{color:#102b66!important}
 #products .category p,#featured .category p,#promotionsSection .category p,#homePromotionsSection .category p,#contact .category p{color:#46566b!important}
 #status.panel{background:rgba(255,255,255,.98)!important;color:#172033!important}
 #status.panel *{color:#172033}
 #status.panel h1,#status.panel h2,#status.panel h3,#status.panel strong{color:#102b66!important}
 `;
 if(!document.getElementById("tts-readable-content-style")){
  const style=document.createElement("style");style.id="tts-readable-content-style";style.textContent=css;document.head.appendChild(style);
 }
 document.querySelectorAll("#products .section-head,#brands .section-head,#featured .section-head,#promotionsSection .section-head,#homePromotionsSection .section-head,#contact .section-head,#customer-enquiry .section-head,#about .about-copy,#products .catalogue-tools,#customer-enquiry form,#contact .category").forEach(el=>el.classList.add("tts-readable-panel"));
})();
/* Page-specific background loader: preload the final cache-busted image once,
   then apply it to one intended content region. Never paint the whole body. */
(function(){
 function revealHomeBackground(){
  if((location.pathname.split("/").pop()||"index.html")==="index.html"){
   document.documentElement.dataset.ttsHomeReady="true";
  }
 }
 async function applySavedPageBackground(){
  const path=location.pathname.split("/").pop()||"index.html";
  const q=new URLSearchParams(location.search);
  let key="home",targetSelector=".hero",mode="hero";
  if(path==="contact.html"){key="contact";targetSelector="#contact";mode="section";}
  else if(path==="products.html"){key=q.get("goods")?"goods-brand:"+q.get("goods"):"goods-products";targetSelector="#products";mode="section";}
  else if(path==="product.html"){key="product-detail";targetSelector="main";mode="section";}
  else if(path==="about.html"){key="about";targetSelector="#about";mode="section";}
  else if(path==="brands.html"){
   if(q.get("view")==="goods"||location.hash.toLowerCase()==="#goods-brands"){
    key="goods-brands";targetSelector="#goods-brands";mode="section";
   }else{
    key="truck-models";targetSelector="#brands";mode="section";
   }
  }else if(path==="truck-brand.html"){key="truck-model:"+q.get("brand");}
  try{
   const client=window.supabase.createClient("https://unnngjgvortrldpdzfdk.supabase.co","sb_publishable_cn195gaW2ISi_JNYkYmGyA_m0vU30m2");
   const keys=path==="products.html"&&q.get("goods")?[key,"goods-products"]:[key];
   const {data,error}=await client.from("tts_site_appearance")
    .select("page_key,background_url,updated_at").in("page_key",keys);
   if(error)throw error;
   const record=(data||[]).find(x=>x.page_key===key)||(data||[]).find(x=>x.page_key==="goods-products");
   if(!record?.background_url){
    document.documentElement.dataset.ttsBackgroundStatus="not-added";
    revealHomeBackground();
    return;
   }
   const version=record.updated_at||"1";
   const url=record.background_url+(record.background_url.includes("?")?"&":"?")+"v="+encodeURIComponent(version);
   const image=new Image();
   image.decoding="async";
   image.onload=()=>{
    const target=document.querySelector(targetSelector)||document.querySelector("main")||document.body;
    if(!target)return;
    const overlay=mode==="hero"
      ?"linear-gradient(112deg,rgba(8,25,55,.68),rgba(16,43,102,.32)),"
      :"linear-gradient(180deg,rgba(255,255,255,.24),rgba(255,255,255,.34)), ";
    target.style.setProperty("background-image",overlay+"url("+JSON.stringify(url)+")","important");
    target.style.setProperty("background-size","cover","important");
    target.style.setProperty("background-position","center center","important");
    target.style.setProperty("background-repeat","no-repeat","important");
    target.style.setProperty("background-attachment","scroll","important");
    target.classList.add("tts-page-background");
    document.documentElement.dataset.ttsBackgroundStatus="added";
    revealHomeBackground();
    console.info("TTS background loaded for "+key);
   };
   image.onerror=()=>{
    document.documentElement.dataset.ttsBackgroundStatus="image-error";
    revealHomeBackground();
    console.error("TTS background failed to load for "+key);
   };
   image.src=url;
  }catch(error){
   document.documentElement.dataset.ttsBackgroundStatus="error";
   revealHomeBackground();
   console.error("TTS background error:",error);
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applySavedPageBackground,{once:true});
 else applySavedPageBackground();
})();

/* Maximum-brightness lettering for ALL copy over page backgrounds, including full sentences. */
(function(){
 const css=`
 .tts-page-background :where(h1,h2,h3,h4,h5,h6,p,span,small,label,a,li,strong,em,div,section,article,blockquote,td,th,figcaption,dt,dd,summary,time){
  color:#fff!important;
  text-shadow:0 2px 4px rgba(0,0,0,1),0 0 2px rgba(0,0,0,1),1px 1px 0 rgba(0,0,0,.95)!important;
  -webkit-text-stroke:.25px rgba(0,0,0,.9);
  paint-order:stroke fill;
 }
 .tts-page-background .tts-readable-panel,
 .tts-page-background .tts-readable-panel *{
  color:#172033!important;
  -webkit-text-stroke:0!important;
  text-shadow:none!important;
 }
 .tts-page-background .tts-readable-panel :where(h1,h2,h3,h4,h5,h6,strong,label){color:#102b66!important}
 .tts-page-background .tts-readable-panel a{color:#174d9b!important}
 .tts-page-background .tts-readable-panel button,
 .tts-page-background .tts-readable-panel .btn{color:#fff!important;text-shadow:none!important}
 `;
 if(!document.getElementById("tts-maximum-text-contrast")){
  const style=document.createElement("style");
  style.id="tts-maximum-text-contrast";
  style.textContent=css;
  document.head.appendChild(style);
 }
})();

/* Preserve logos, uploaded brand symbols and interface icons while keeping background copy readable. */
(function(){
 const css=`
 .tts-page-background :where(img,picture,svg,svg *,i,[class*="icon"],[class*="symbol"]){
  filter:none!important;
  opacity:1!important;
  text-shadow:none!important;
  -webkit-text-stroke:0!important;
  paint-order:normal!important;
  mix-blend-mode:normal!important;
 }
 .tts-page-background :where(.brand-card,.brand-card *){
  color:inherit!important;
  text-shadow:none!important;
  -webkit-text-stroke:0!important;
  paint-order:normal!important;
 }
 .tts-page-background .brand-card{
  background:#fff!important;
  border:1px solid #dce3ed!important;
  box-shadow:0 7px 22px rgba(18,39,83,.10)!important;
 }
 .tts-page-background .brand-card strong{color:#102b66!important}
 .tts-page-background .brand-card span{color:#9c2630!important}
 .tts-page-background .brand-card img{
  display:block!important;
  width:100%!important;
  max-width:150px!important;
  height:82px!important;
  object-fit:contain!important;
  background:#fff!important;
  border-radius:8px!important;
 }
 .tts-page-background .brand img,
 .tts-page-background .hero-mark img,
 .tts-page-background .about-logo img{
  filter:none!important;
  opacity:1!important;
  mix-blend-mode:normal!important;
  object-fit:contain!important;
 }
 `;
 if(!document.getElementById("tts-symbol-preservation-style")){
  const style=document.createElement("style");
  style.id="tts-symbol-preservation-style";
  style.textContent=css;
  document.head.appendChild(style);
 }
})();

/* Trust Truck Spares brand typography: use logo red and blue for all website copy. */
(function(){
 const css=`
  :root{
   --tts-brand-blue:#102b66;
   --tts-brand-red:#bd202e;
   --tts-brand-blue-soft:#24477f;
  }
  body,body :where(h1,h2,h3,h4,h5,h6,p,span,small,label,li,strong,em,dt,dd,figcaption,summary,time,th,td,legend){
   color:var(--tts-brand-blue);
  }
  body :where(a,.link,.text-link){color:var(--tts-brand-red)!important}
  body :where(h1,h2,h3,h4,h5,h6){color:var(--tts-brand-blue)!important}
  body :where(.eyebrow,.kicker,.badge,.tag,.category-label,.price,.highlight,.accent){
   color:var(--tts-brand-red)!important;
  }
  body :where(button,.btn,[type=button],[type=submit],[type=reset]){
   background:#fff!important;
   color:var(--tts-brand-blue)!important;
   border:1px solid var(--tts-brand-blue)!important;
   text-shadow:none!important;
  }
  body :where(button:hover,.btn:hover,[type=button]:hover,[type=submit]:hover){
   background:#eef3fb!important;
   color:var(--tts-brand-red)!important;
  }
  body :where(input,select,textarea){color:var(--tts-brand-blue)!important}
  body :where(input::placeholder,textarea::placeholder){color:#49638c!important;opacity:1}
  body :where(nav a[aria-current=page],.active,.is-active,.selected){
   color:var(--tts-brand-red)!important;
  }
  .tts-page-background :where(h1,h2,h3,h4,h5,h6,p,span,small,label,a,li,strong,em,div,section,article,blockquote,td,th,figcaption,dt,dd,summary,time){
   color:var(--tts-brand-blue)!important;
   -webkit-text-stroke:0!important;
   text-shadow:none!important;
  }
  .tts-page-background :where(a,.link,.text-link,.eyebrow,.kicker,.badge,.tag,.category-label,.price,.highlight,.accent){
   color:var(--tts-brand-red)!important;
  }
  .tts-page-background .tts-readable-panel,
  .tts-page-background .tts-readable-panel *{
   color:var(--tts-brand-blue)!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  .tts-page-background .tts-readable-panel :where(a,.link,.text-link,.eyebrow,.kicker,.badge,.tag,.category-label,.price,.highlight,.accent){
   color:var(--tts-brand-red)!important;
  }
  .tts-page-background .brand-card strong{color:var(--tts-brand-blue)!important}
  .tts-page-background .brand-card span{color:var(--tts-brand-red)!important}
  .tts-page-background :where(img,picture,svg,svg *,i,[class*=icon],[class*=symbol]){
   color:initial!important;
   filter:none!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
 `;
 if(!document.getElementById("tts-brand-red-blue-typography")){
  const style=document.createElement("style");
  style.id="tts-brand-red-blue-typography";
  style.textContent=css;
  document.head.appendChild(style);
 }
})();


/* Final visibility fixes: keep red/blue branding readable over the home background
   and restore high-contrast action buttons on the contact page. */
(function(){
 const css=`
  /* Home hero: give the brand-coloured copy a clean surface over any uploaded photo. */
  body[data-page="home"] .tts-page-background#home .hero-grid > div:first-child,
  body[data-page="home"] .tts-page-background#home .hero-panel{
   background:rgba(255,255,255,.96)!important;
   color:#102b66!important;
   border:1px solid rgba(16,43,102,.16)!important;
   border-radius:22px!important;
   padding:clamp(20px,3vw,32px)!important;
   box-shadow:0 12px 34px rgba(5,20,50,.24)!important;
   text-shadow:none!important;
  }
  body[data-page="home"] .tts-page-background#home .hero-grid > div:first-child :where(h1,h2,h3,p,span,div,strong,small){
   color:#102b66!important;
   -webkit-text-stroke:0!important;
   text-shadow:none!important;
  }
  body[data-page="home"] .tts-page-background#home .hero-grid > div:first-child h1 span,
  body[data-page="home"] .tts-page-background#home .hero-grid > div:first-child .eyebrow,
  body[data-page="home"] .tts-page-background#home .hero-grid > div:first-child .eyebrow:before,
  body[data-page="home"] .tts-page-background#home .hero-panel .eyebrow{
   color:#bd202e!important;
  }
  body[data-page="home"] .tts-page-background#home .hero-panel :where(h2,p,strong,small){
   color:#102b66!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] .tts-page-background#home .hero-panel .stat{
   border-top-color:rgba(16,43,102,.2)!important;
  }
  body[data-page="home"] .tts-page-background#home .hero-panel .stat strong{color:#102b66!important}
  body[data-page="home"] .tts-page-background#home .hero-panel .stat small{color:#bd202e!important}

  /* Contact actions: never allow the global button rule to wash out red buttons. */
  body[data-page="contact"] a.btn,
  body[data-page="contact"] button.btn,
  body[data-page="contact"] .btn-red,
  body[data-page="contact"] #customer-enquiry button[type="submit"]{
   display:inline-flex!important;
   align-items:center!important;
   justify-content:center!important;
   visibility:visible!important;
   opacity:1!important;
   min-height:46px!important;
   padding:12px 22px!important;
   background:#bd202e!important;
   color:#fff!important;
   border:2px solid #bd202e!important;
   border-radius:999px!important;
   font-weight:800!important;
   text-shadow:none!important;
   box-shadow:0 7px 18px rgba(115,20,35,.24)!important;
   position:relative!important;
   z-index:2!important;
  }
  body[data-page="contact"] a.btn:hover,
  body[data-page="contact"] button.btn:hover{
   background:#102b66!important;
   color:#fff!important;
   border-color:#102b66!important;
  }
  body[data-page="contact"] .category a.btn{margin-top:8px!important}
  body[data-page="contact"] .category{overflow:visible!important}
  body[data-page="contact"] #customer-enquiry button[type="submit"]{cursor:pointer!important}
 `;
 if(!document.getElementById("tts-contact-home-visibility-fix")){
  const style=document.createElement("style");
  style.id="tts-contact-home-visibility-fix";
  style.textContent=css;
  document.head.appendChild(style);
 }
})();


/* Resolve the white-on-white action button conflict after all page styles load. */
(function(){
 const css=`
  /* Action buttons must retain a coloured surface and contrasting text. */
  body a.btn-red,
  body button.btn-red,
  body .btn.btn-red,
  body .tts-readable-panel a.btn-red,
  body .tts-readable-panel button.btn-red,
  body #contact .category a.btn,
  body #customer-enquiry button#submitEnquiry{
   display:inline-flex!important;
   align-items:center!important;
   justify-content:center!important;
   visibility:visible!important;
   opacity:1!important;
   background:#bd202e!important;
   background-color:#bd202e!important;
   color:#ffffff!important;
   -webkit-text-fill-color:#ffffff!important;
   border:2px solid #bd202e!important;
   text-decoration:none!important;
   text-shadow:none!important;
   font-weight:800!important;
   min-height:46px!important;
   position:relative!important;
   z-index:5!important;
  }
  body a.btn-outline,
  body button.btn-outline,
  body .btn.btn-outline{
   display:inline-flex!important;
   align-items:center!important;
   justify-content:center!important;
   visibility:visible!important;
   opacity:1!important;
   background:#102b66!important;
   background-color:#102b66!important;
   color:#ffffff!important;
   -webkit-text-fill-color:#ffffff!important;
   border:2px solid #ffffff!important;
   text-decoration:none!important;
   text-shadow:none!important;
  }
  body a.btn-red:hover,body button.btn-red:hover,body .btn.btn-red:hover{
   background:#102b66!important;background-color:#102b66!important;
   border-color:#102b66!important;color:#fff!important;-webkit-text-fill-color:#fff!important;
  }

  /* Home: readable light panels behind all blue/red hero copy, regardless of
     whether the saved background image has finished loading. */
  body[data-page="home"] #home .hero-grid > div:first-child,
  body[data-page="home"] #home #homepageAboutPanel{
   background:rgba(255,255,255,.96)!important;
   color:#102b66!important;
   border:1px solid rgba(16,43,102,.18)!important;
   border-radius:22px!important;
   padding:clamp(20px,3vw,32px)!important;
   box-shadow:0 12px 34px rgba(5,20,50,.25)!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(.eyebrow,h1,p),
  body[data-page="home"] #home #homepageAboutPanel :where(.eyebrow,h2,p,.stat strong,.stat small){
   color:#102b66!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child h1 span,
  body[data-page="home"] #home .hero-grid > div:first-child .eyebrow,
  body[data-page="home"] #home #homepageAboutPanel .eyebrow,
  body[data-page="home"] #home #homepageAboutPanel .stat small{
   color:#bd202e!important;
  }
  body[data-page="home"] #home #homepageAboutPanel .stat{
   border-top:1px solid rgba(16,43,102,.2)!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child .btn-outline{
   background:#102b66!important;color:#fff!important;-webkit-text-fill-color:#fff!important;
   border-color:#102b66!important;
  }
  @media(max-width:800px){
   body[data-page="home"] #home .hero-grid > div:first-child,
   body[data-page="home"] #home #homepageAboutPanel{padding:20px!important}
  }
 `;
 let style=document.getElementById("tts-persistent-button-home-contrast");
 if(!style){style=document.createElement("style");style.id="tts-persistent-button-home-contrast";document.head.appendChild(style);}
 style.textContent=css;
})();


/* Product Brands directory: add a soft white reading surface to headings and
   explanatory text so they remain clear over the selected page background. */
(function(){
 const css=`
  body[data-page="brands"] #goods-brands .section-head{
   background:rgba(255,255,255,.90)!important;
   border:1px solid rgba(220,227,237,.95)!important;
   border-radius:16px!important;
   padding:18px 20px!important;
   box-shadow:0 7px 22px rgba(16,35,65,.10)!important;
  }
  body[data-page="brands"] #goods-brands .section-head .kicker{
   color:#bd202e!important;
   text-shadow:none!important;
  }
  body[data-page="brands"] #goods-brands .section-head .section-title{
   color:#102b66!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="brands"] #goods-brands .section-head p,
  body[data-page="brands"] #goods-brands #goodsBrandStatus{
   color:#263447!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
   background:rgba(255,255,255,.72)!important;
   border-radius:8px!important;
   padding:5px 8px!important;
  }
  body[data-page="brands"] #goods-brands .brand-card{
   background:rgba(255,255,255,.98)!important;
   color:#102b66!important;
  }
  body[data-page="brands"] #goods-brands .brand-card strong{
   color:#102b66!important;
   text-shadow:none!important;
  }
  body[data-page="brands"] #goods-brands .brand-card span{
   color:#bd202e!important;
   text-shadow:none!important;
  }
 `;
 let style=document.getElementById("tts-product-brands-readable-text");
 if(!style){style=document.createElement("style");style.id="tts-product-brands-readable-text";document.head.appendChild(style);}
 style.textContent=css;
})();


/* Home page: soften the white reading panels so the selected hero photo remains visible. */
(function(){
 const css=`
  body[data-page="home"] #home .hero-grid > div:first-child,
  body[data-page="home"] #home #homepageAboutPanel{
   background:rgba(255,255,255,.78)!important;
   backdrop-filter:blur(2px);
   -webkit-backdrop-filter:blur(2px);
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(h1,h2,h3,p,span,div,strong,small),
  body[data-page="home"] #home #homepageAboutPanel :where(h1,h2,h3,p,span,div,strong,small){
   color:#102b66!important;
   text-shadow:0 1px 1px rgba(255,255,255,.35)!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child .eyebrow,
  body[data-page="home"] #home .hero-grid > div:first-child h1 span,
  body[data-page="home"] #home #homepageAboutPanel .eyebrow,
  body[data-page="home"] #home #homepageAboutPanel .stat small{
   color:#bd202e!important;
  }
  @media(max-width:800px){
   body[data-page="home"] #home .hero-grid > div:first-child,
   body[data-page="home"] #home #homepageAboutPanel{
    background:rgba(255,255,255,.82)!important;
   }
  }
 `;
 let style=document.getElementById("tts-home-panel-transparency");
 if(!style){style=document.createElement("style");style.id="tts-home-panel-transparency";document.head.appendChild(style);}
 style.textContent=css;
})();


/* Home page final override: make every white reading surface translucent,
   including the ABOUT panel, without fading its text, controls or logo. */
(function(){
 const css=`
  body[data-page="home"] header{
   background:rgba(255,255,255,.82)!important;
   -webkit-backdrop-filter:blur(8px)!important;
   backdrop-filter:blur(8px)!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child,
  body[data-page="home"] #home #homepageAboutPanel,
  body[data-page="home"] #home .hero-panel,
  body[data-page="home"] #home .hero-grid > div{
   background:rgba(255,255,255,.62)!important;
   background-color:rgba(255,255,255,.62)!important;
   -webkit-backdrop-filter:blur(2px)!important;
   backdrop-filter:blur(2px)!important;
   border-color:rgba(255,255,255,.58)!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(h1,h2,h3,p,span,div,strong,small,.eyebrow),
  body[data-page="home"] #home #homepageAboutPanel :where(h1,h2,h3,p,span,div,strong,small,.eyebrow){
   opacity:1!important;
   color:#102b66!important;
   text-shadow:0 1px 1px rgba(255,255,255,.48)!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(.eyebrow,h1 span),
  body[data-page="home"] #home #homepageAboutPanel :where(.eyebrow,.stat small){
   color:#bd202e!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child .btn,
  body[data-page="home"] #home #homepageAboutPanel .btn{
   opacity:1!important;
  }
  body[data-page="home"] .links.open{
   background:rgba(255,255,255,.88)!important;
   -webkit-backdrop-filter:blur(8px)!important;
   backdrop-filter:blur(8px)!important;
  }
  @media(max-width:800px){
   body[data-page="home"] #home .hero-grid > div:first-child,
   body[data-page="home"] #home #homepageAboutPanel,
   body[data-page="home"] #home .hero-panel,
   body[data-page="home"] #home .hero-grid > div{
    background:rgba(255,255,255,.68)!important;
    background-color:rgba(255,255,255,.68)!important;
   }
  }
 `;
 let style=document.getElementById("tts-home-all-white-surfaces-transparent");
 if(!style){style=document.createElement("style");style.id="tts-home-all-white-surfaces-transparent";document.head.appendChild(style);}
 style.textContent=css;
})();

/* Specific correction: the LEFT hero copy panel must reveal the selected
   page background more clearly than the ABOUT panel. */
(function(){
 const css=`
  body[data-page="home"] #home .hero-grid > div:first-child{
   background:rgba(255,255,255,.28)!important;
   background-color:rgba(255,255,255,.28)!important;
   background-image:none!important;
   -webkit-backdrop-filter:blur(1px)!important;
   backdrop-filter:blur(1px)!important;
   border:1px solid rgba(255,255,255,.38)!important;
   box-shadow:0 10px 30px rgba(0,0,0,.10)!important;
  }
 `;
 let style=document.getElementById("tts-home-left-panel-transparency");
 if(!style){style=document.createElement("style");style.id="tts-home-left-panel-transparency";document.head.appendChild(style);}
 style.textContent=css;
})();

/* Final homepage panel rule: both hero panels share one transparent glass treatment.
   This single high-specificity rule replaces the older competing panel overrides. */
(function(){
 const css=`
  body[data-page="home"] #home.tts-page-background .hero-grid > div:first-child,
  body[data-page="home"] #home.tts-page-background #homepageAboutPanel,
  body[data-page="home"] #home .hero-grid > div:first-child,
  body[data-page="home"] #home #homepageAboutPanel{
   background:rgba(255,255,255,.32)!important;
   background-color:rgba(255,255,255,.32)!important;
   background-image:none!important;
   -webkit-backdrop-filter:blur(3px)!important;
   backdrop-filter:blur(3px)!important;
   border:1px solid rgba(255,255,255,.48)!important;
   box-shadow:0 10px 30px rgba(0,0,0,.14)!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(h1,h2,h3,p,span,div,strong,small),
  body[data-page="home"] #home #homepageAboutPanel :where(h1,h2,h3,p,span,div,strong,small){
   opacity:1!important;
   color:#102b66!important;
   text-shadow:0 1px 2px rgba(255,255,255,.55)!important;
   -webkit-text-stroke:0!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child :where(.eyebrow,h1 span),
  body[data-page="home"] #home #homepageAboutPanel :where(.eyebrow,.stat small){
   color:#bd202e!important;
  }
  body[data-page="home"] #home .hero-grid > div:first-child .btn,
  body[data-page="home"] #home #homepageAboutPanel .btn{opacity:1!important}
 `;
 let style=document.getElementById("tts-home-unified-glass-panels");
 if(!style){style=document.createElement("style");style.id="tts-home-unified-glass-panels";document.head.appendChild(style);}
 style.textContent=css;
})();


/* Brand background readability: translucent white glass panels keep the
   uploaded truck/product-brand photographs visible while protecting text. */
(function(){
 const css=`
  /* Individual truck manufacturer pages, e.g. Volvo and Scania. */
  body .hero.tts-page-background > .wrap{
   display:flow-root;
   width:min(1120px,calc(100% - 32px));
   max-width:100%;
   padding:22px 24px!important;
   margin-top:0;
   margin-bottom:0;
   background:rgba(255,255,255,.76)!important;
   background-color:rgba(255,255,255,.76)!important;
   border:1px solid rgba(255,255,255,.72)!important;
   border-radius:20px!important;
   box-shadow:0 10px 30px rgba(8,25,55,.16)!important;
   -webkit-backdrop-filter:blur(3px)!important;
   backdrop-filter:blur(3px)!important;
  }
  body .hero.tts-page-background > .wrap :where(div,h1,p){
   color:#102b66!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body .hero.tts-page-background > .wrap > div:first-child{
   color:#bd202e!important;
   font-weight:800!important;
  }
  body .hero.tts-page-background > .wrap #truckModelLogo{
   background:rgba(255,255,255,.90)!important;
  }

  /* Individual product-brand catalogue pages. */
  body #products.tts-page-background .container > .section-head,
  body #products.tts-page-background .container > .catalogue-tools,
  body #products.tts-page-background .container > #catalogueStatus,
  body #products.tts-page-background .container > #status{
   background:rgba(255,255,255,.76)!important;
   background-color:rgba(255,255,255,.76)!important;
   border:1px solid rgba(255,255,255,.72)!important;
   border-radius:16px!important;
   padding:18px 20px!important;
   box-shadow:0 8px 24px rgba(8,25,55,.12)!important;
   -webkit-backdrop-filter:blur(3px)!important;
   backdrop-filter:blur(3px)!important;
  }
  body #products.tts-page-background .container > .section-head :where(h1,h2,h3,p,span,div),
  body #products.tts-page-background .container > #catalogueStatus,
  body #products.tts-page-background .container > #status{
   color:#102b66!important;
   text-shadow:none!important;
   -webkit-text-stroke:0!important;
  }
  body #products.tts-page-background .container > .section-head .kicker{
   color:#bd202e!important;
  }
  body #products.tts-page-background .category{
   background:rgba(255,255,255,.96)!important;
   border:1px solid rgba(255,255,255,.85)!important;
  }

  /* Brand directory headings and brand tiles stay readable over either
     selected directory background without hiding the photograph. */
  body[data-page="brands"] #brands .section-head,
  body[data-page="brands"] #goods-brands .section-head{
   background:rgba(255,255,255,.76)!important;
   border:1px solid rgba(255,255,255,.72)!important;
   border-radius:16px!important;
   padding:18px 20px!important;
   box-shadow:0 8px 24px rgba(8,25,55,.12)!important;
   -webkit-backdrop-filter:blur(3px)!important;
   backdrop-filter:blur(3px)!important;
  }
  body[data-page="brands"] #brands .brand-card,
  body[data-page="brands"] #goods-brands .brand-card{
   background:rgba(255,255,255,.88)!important;
   -webkit-backdrop-filter:blur(2px)!important;
   backdrop-filter:blur(2px)!important;
  }
  @media(max-width:600px){
   body .hero.tts-page-background > .wrap{
    width:calc(100% - 28px);
    padding:18px!important;
   }
   body #products.tts-page-background .container > .section-head,
   body #products.tts-page-background .container > .catalogue-tools{
    padding:15px!important;
   }
  }
 `;
 let style=document.getElementById("tts-transparent-brand-reading-panels");
 if(!style){style=document.createElement("style");style.id="tts-transparent-brand-reading-panels";document.head.appendChild(style);}
 style.textContent=css;
})(); 
