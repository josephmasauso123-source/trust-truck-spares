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
(function(){
 const URL="https://unnngjgvortrldpdzfdk.supabase.co";
 const KEY="sb_publishable_cn195gaW2ISi_JNYkYmGyA_m0vU30m2";
 const slug=v=>String(v||"").toLowerCase().trim().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 async function applyAppearance(){
  try{
   const db=window.supabase.createClient(URL,KEY);
   const path=location.pathname.split("/").pop()||"index.html";
   const params=new URLSearchParams(location.search);
   let pageKey=({ "index.html":"home","contact.html":"contact","products.html":params.get("goods")?"goods-brand:"+params.get("goods"):"products","product.html":"product-detail","about.html":"about","brands.html":params.get("view")==="goods"?"goods-brands":params.get("view")==="truck"?"truck-models":"truck-models","truck-brand.html":"truck-model:"+params.get("brand") })[path]||"home";
   const keys=[pageKey];
   if(path==="brands.html"&&params.get("view")==="goods")keys.push("goods-brands");
   const {data,error}=await db.from("tts_site_appearance").select("page_key,background_url,logo_url").in("page_key",keys);
   if(error||!data)return;
   const row=data.find(x=>x.page_key===pageKey)||data[0];
   if(!row)return;
   if(row.background_url){
    document.body.style.backgroundImage="linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,.30)),url('"+row.background_url.replace(/'/g,"%27")+"')";
    document.body.style.backgroundSize="cover";document.body.style.backgroundPosition="center";document.body.style.backgroundAttachment="fixed";
    document.body.style.backgroundRepeat="no-repeat";
    const hero=document.querySelector(".hero");
    if(hero){
     hero.style.backgroundImage="linear-gradient(90deg,rgba(8,25,52,.72),rgba(8,25,52,.28)),url('"+row.background_url.replace(/'/g,"%27")+"')";
     hero.style.backgroundSize="cover";hero.style.backgroundPosition="center";
    }
   }
   if(row.logo_url){
    const holder=document.createElement("div");holder.className="tts-managed-brand-logo";
    holder.innerHTML='<img src="'+row.logo_url.replace(/"/g,"&quot;")+'" alt="Brand logo" style="max-width:150px;max-height:90px;object-fit:contain;display:block;margin:0 auto 12px">';
    const hero=document.querySelector(".hero .wrap, .hero .container");
    if(hero)hero.insertBefore(holder,hero.firstChild);
   }
  }catch(e){console.warn("Appearance settings could not be applied:",e);}
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applyAppearance,{once:true});else applyAppearance();
})();

/* Reliable page background application with a visible load status. */
(function(){
 async function applySavedPageBackground(){
  const path=location.pathname.split("/").pop()||"index.html";
  const q=new URLSearchParams(location.search);
  let key="home";
  if(path==="contact.html")key="contact";
  else if(path==="products.html")key=q.get("goods")?"goods-brand:"+q.get("goods"):"goods-products";
  else if(path==="product.html")key="product-detail";
  else if(path==="about.html")key="about";
  else if(path==="brands.html")key=q.get("view")==="goods"?"goods-brands":"truck-models";
  else if(path==="truck-brand.html")key="truck-model:"+q.get("brand");
  try{
   const client=window.supabase.createClient("https://unnngjgvortrldpdzfdk.supabase.co","sb_publishable_cn195gaW2ISi_JNYkYmGyA_m0vU30m2");
   const fallbackKey=path==="products.html"&&q.get("goods")?"goods-products":null;
   const keys=fallbackKey?[key,fallbackKey]:[key];
   const result=await client.from("tts_site_appearance").select("page_key,background_url,logo_url,updated_at").in("page_key",keys);
   if(result.error)throw result.error;
   if(result.error)throw result.error;
   const record=(result.data||[]).find(x=>x.page_key===key)||(result.data||[]).find(x=>x.page_key===fallbackKey);
   if(!record||!record.background_url){
    document.documentElement.dataset.ttsBackgroundStatus="not-added";
    console.info("TTS background NOT ADDED for "+key);
    return;
   }
   const img=new Image();
   img.onload=function(){
    const url=record.background_url+(record.background_url.indexOf("?")>=0?"&":"?")+"v="+encodeURIComponent(record.updated_at||Date.now());
    const hero=document.querySelector(".hero");
    if(hero){
     hero.style.setProperty("background-image","linear-gradient(90deg,rgba(8,25,52,.35),rgba(8,25,52,.10)),url("+JSON.stringify(url)+")","important");
     hero.style.setProperty("background-size","cover","important");
     hero.style.setProperty("background-position","center","important");
     hero.style.setProperty("background-repeat","no-repeat","important");
     hero.style.setProperty("min-height","320px","important");
    }
    document.body.style.setProperty("background-image","url("+JSON.stringify(url)+")","important");
    document.body.style.setProperty("background-size","cover","important");
    document.body.style.setProperty("background-position","center","important");
    document.body.style.setProperty("background-attachment","fixed","important");
    document.documentElement.dataset.ttsBackgroundStatus="added";
    console.info("TTS background ADDED and loaded for "+key);
   };
   img.onerror=function(){
    document.documentElement.dataset.ttsBackgroundStatus="image-error";
    console.error("TTS background URL saved but image could not load for "+key,record.background_url);
   };
   img.src=record.background_url;
   if(record.logo_url){
    const hero=document.querySelector(".hero .container, .hero .wrap, .hero");
    if(hero&&!hero.querySelector(".tts-managed-brand-logo")){
     const logo=document.createElement("img");
     logo.className="tts-managed-brand-logo";
     logo.src=record.logo_url;
     logo.alt=key+" logo";
     logo.style.cssText="display:block;max-width:150px;max-height:90px;object-fit:contain;margin:0 auto 12px";
     hero.insertBefore(logo,hero.firstChild);
    }
   }
  }catch(error){
   document.documentElement.dataset.ttsBackgroundStatus="error";
   console.error("TTS background ERROR:",error);
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applySavedPageBackground,{once:true});
 else applySavedPageBackground();
})();
