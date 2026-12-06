/* Woltrich – spoločný skript podstránok: zdroj návštevy, formulár dopytu, cookies + meranie */
(function(){
  var API="https://script.google.com/macros/s/AKfycbx8ChiS0sD_Zvbpk2c7PeAvqrqdUQsFrd3h2Jg5roWu6BlyXUkeFg66WUnQzyC9eF8sfA/exec";
  var W3F="4d4e57a5-b756-43ed-bbbf-6badefb9d7dd";
  /* Meranie – rovnaké ID doplňte aj v index.html */
  var GA4_ID="", PIXEL_ID="";
  var $=function(i){return document.getElementById(i)};

  /* ---- zdroj návštevy (rovnaký formát ako na úvodnej stránke) ---- */
  var a={};
  (function(){
    var K="wk_attr",keys=["utm_source","utm_medium","utm_campaign","utm_term","utm_content","gclid","fbclid"];
    function chan(a){
      var s=(a.utm_source||"").toLowerCase(),m=(a.utm_medium||"").toLowerCase(),r=a.referrer||"";
      if(a.gclid||/cpc|ppc|paid/.test(m))return /facebook|instagram|meta|fb|ig/.test(s)?"Meta reklama":"Google Ads";
      if(a.fbclid||/facebook|instagram|fb|ig/.test(s)||/facebook\.|instagram\./.test(r))return "Facebook / Instagram";
      if(/google_business|gbp|maps/.test(s))return "Google mapy";
      if(s)return s;
      if(/google\./.test(r))return "Google vyhľadávanie";
      if(/bing\.|seznam\.|yahoo\./.test(r))return "Iný vyhľadávač";
      if(r&&r.indexOf(location.hostname)<0)return "Odkaz: "+r.split("/")[2];
      return "Priamo";
    }
    try{
      var q=new URLSearchParams(location.search),fresh=keys.some(function(k){return q.get(k)});
      a=JSON.parse(localStorage.getItem(K)||"null");
      if(!a||fresh){a={referrer:document.referrer||"",landing:location.pathname+location.search,ts:new Date().toISOString()};
        keys.forEach(function(k){if(q.get(k))a[k]=q.get(k)});a.channel=chan(a);localStorage.setItem(K,JSON.stringify(a));}
    }catch(_){a=a||{}}
  })();

  /* ---- formulár dopytu ---- */
  var f=$("f");
  if(f)f.addEventListener("submit",function(e){
    e.preventDefault();
    var n=$("n").value.trim(),t=$("t").value.replace(/[\s\/-]/g,""),m=$("msg"),btn=f.querySelector("button[type=submit]");
    if(n.length<2||!/^\+?\d{9,13}$/.test(t)){m.textContent="Vyplňte prosím meno a telefón (napr. 0900 123 456).";return}
    if(f.querySelector("#bc").checked)return;
    var svc=$("fs").options[$("fs").selectedIndex].text,obec=$("o").value.trim(),msg=$("z").value,page=document.title;
    btn.disabled=true;m.textContent="Odosielam…";
    var common={utm_source:a.utm_source||"",utm_medium:a.utm_medium||"",utm_campaign:a.utm_campaign||"",referrer:a.referrer||"",landing:a.landing||"",channel:a.channel||""};
    function w3f(){return fetch("https://api.web3forms.com/submit",{method:"POST",headers:{"Content-Type":"application/json",Accept:"application/json"},
      body:JSON.stringify({access_key:W3F,subject:"Dopyt z webu: "+svc+" – "+n+(obec?" ("+obec+")":""),from_name:"Woltrich web",name:n,phone:t,obec:obec,service:svc,message:msg,page:page,channel:common.channel,utm_campaign:common.utm_campaign,referrer:common.referrer})})
      .then(function(r){return r.json()}).then(function(j){if(!j.success)throw new Error(j.message)})}
    var body=Object.assign({mode:"kontakt",service:svc,name:n,phone:t,email:"",obec:obec,message:(obec?"Obec: "+obec+"\n":"")+msg,source:location.href,page:page,botcheck:false},common);
    fetch(API,{method:"POST",body:JSON.stringify(body)}).then(function(r){return r.json()})
      .then(function(j){if(!j.ok||!j.ownerNotified)return w3f()},function(){return w3f()})
      .then(function(){
        if(window.gtag)gtag("event","generate_lead",{service:svc,form:"podstranka"});
        if(window.fbq)fbq("track","Lead",{content_name:svc});
        m.textContent="Ďakujeme, dopyt sme prijali. Ozveme sa vám v pracovný deň do 1 hodiny.";f.reset();
      })
      .catch(function(){m.textContent="Odoslanie sa nepodarilo. Zavolajte nám prosím na 0952 373 209."})
      .then(function(){btn.disabled=false});
  });

  /* ---- cookies + meranie (rovnaké nastavenie ako úvodná stránka) ---- */
  var K="wk_consent2",ck=$("ck"),c=null,loaded={};
  try{c=JSON.parse(localStorage.getItem(K)||"null")}catch(_){}
  function apply(){
    if(!c)return;
    if(c.a&&GA4_ID&&!loaded.a){loaded.a=1;var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+GA4_ID;document.head.appendChild(s);
      window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag("js",new Date());gtag("config",GA4_ID);}
    if(c.m&&PIXEL_ID&&!loaded.m){loaded.m=1;!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version="2.0";n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,"script","https://connect.facebook.net/en_US/fbevents.js");fbq("init",PIXEL_ID);fbq("track","PageView");}
  }
  function save(x,y){c={a:!!x,m:!!y,t:new Date().toISOString()};try{localStorage.setItem(K,JSON.stringify(c))}catch(_){};ck.hidden=true;
    if((!x&&loaded.a)||(!y&&loaded.m))location.reload(); else apply();}
  function showCfg(on){$("ckSet").hidden=!on;$("ckSave").hidden=!on;$("ckCfg").hidden=on}
  function open(cfg){ck.hidden=false;$("ckA").checked=!!(c&&c.a);$("ckM").checked=!!(c&&c.m);showCfg(cfg)}
  if(ck){
    $("ckYes").onclick=function(){save(1,1)};
    $("ckNo").onclick=function(){save(0,0)};
    $("ckCfg").onclick=function(){showCfg(true)};
    $("ckSave").onclick=function(){save($("ckA").checked,$("ckM").checked)};
    $("ckOpen").onclick=function(){open(true)};
    if(c)apply(); else open(false);
  }
  document.querySelectorAll("[data-ev]").forEach(function(el){el.addEventListener("click",function(){
    if(window.gtag)gtag("event","contact_click",{method:el.dataset.ev});if(window.fbq&&el.dataset.ev==="call")fbq("track","Contact",{method:el.dataset.ev});
  })});
})();
