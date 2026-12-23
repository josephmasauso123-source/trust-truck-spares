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
/* Page-specific background loader: preload the final cache-busted image once,
   then apply it to one intended content region. Never paint the whole body. */
(function(){
 async function applySavedPageBackground(){
  const path=location.pathname.split("/").pop()||"index.html";
  const q=new URLSearchParams(location.search);
  let key="home",targetSelector=".hero",mode="hero";
  if(path==="contact.html"){key="contact";targetSelector="#contact";mode="section";}
  else if(path==="products.html"){key=q.get("goods")?"goods-brand:"+q.get("goods"):"goods-products";}
  else if(path==="product.html"){key="product-detail";targetSelector="main";mode="section";}
  else if(path==="about.html"){key="about";}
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
    console.info("TTS background loaded for "+key);
   };
   image.onerror=()=>{
    document.documentElement.dataset.ttsBackgroundStatus="image-error";
    console.error("TTS background failed to load for "+key);
   };
   image.src=url;
  }catch(error){
   document.documentElement.dataset.ttsBackgroundStatus="error";
   console.error("TTS background error:",error);
  }
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",applySavedPageBackground,{once:true});
 else applySavedPageBackground();
})();