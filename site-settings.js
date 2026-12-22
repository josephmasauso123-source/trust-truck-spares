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