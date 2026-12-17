(()=>{
/* AONSI DIGITAL — Cookie-Consent
   Lädt Google Analytics (GA4) und Meta Pixel NUR nach ausdrücklicher Zustimmung.
   Ohne Zustimmung wird kein einziges Tracking-Skript nachgeladen. */

const GTM_ID = "GTM-T9HNTHZL"; /* Google Tag Manager-Container (enthält den GA4-Tag G-F3Z5S7MDBC) */
const META_PIXEL_ID = ""; /* <- Meta Pixel ID hier eintragen, sobald vorhanden (z.B. "1234567890123456") */
const KEY = "aon_consent_v1";

const $ = s => document.querySelector(s);
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch(e){ return null; } };
const save = c => { try { localStorage.setItem(KEY, JSON.stringify(c)); } catch(e){} };

function loadGA(){
  if (!GTM_ID || window.__aonGA) return;
  window.__aonGA = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function(){ dataLayer.push(arguments); };
  gtag("js", new Date());
  const s = document.createElement("script");
  s.async = true; s.src = "https://www.googletagmanager.com/gtm.js?id=" + GTM_ID;
  document.head.appendChild(s);
}

function loadMeta(){
  if (!META_PIXEL_ID || window.__aonFB) return;
  window.__aonFB = true;
  !function(f,b,e,v,n,t,s){
    if(f.fbq)return; n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};
    if(!f._fbq)f._fbq=n; n.push=n; n.loaded=!0; n.version="2.0"; n.queue=[];
    t=b.createElement(e); t.async=!0; t.src=v;
    s=b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t,s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", META_PIXEL_ID);
  fbq("track", "PageView");
}

function apply(c){
  if (c.stats) loadGA();
  if (c.marketing) loadMeta();
}

function buildBanner(){
  const wrap = document.createElement("div");
  wrap.id = "ckc"; wrap.setAttribute("role","dialog"); wrap.setAttribute("aria-live","polite");
  wrap.setAttribute("aria-label","Cookie-Einstellungen");
  wrap.innerHTML =
    '<div class="ckc-box">'+
      '<p class="ckc-t">Wir verwenden Cookies</p>'+
      '<p class="ckc-d">Notwendige Cookies sorgen dafür, dass die Seite funktioniert. Mit Ihrer Zustimmung nutzen wir zusätzlich Statistik- und Marketing-Cookies (Google Analytics, Meta), um die Seite zu verbessern. Mehr dazu in unserer <a href="datenschutz.html#cookies">Datenschutzerklärung</a>.</p>'+
      '<div class="ckc-ac">'+
        '<button type="button" class="btn line sm" id="ckc-settings">Einstellungen</button>'+
        '<button type="button" class="btn line sm" id="ckc-reject">Nur notwendige</button>'+
        '<button type="button" class="btn sm" id="ckc-accept">Alle akzeptieren</button>'+
      '</div>'+
    '</div>'+
    '<div class="ckc-box ckc-settings" id="ckc-panel" hidden>'+
      '<p class="ckc-t">Cookie-Einstellungen</p>'+
      '<label class="ckc-row"><span><b>Notwendig</b><br>Für Grundfunktionen der Seite erforderlich, immer aktiv.</span><input type="checkbox" checked disabled></label>'+
      '<label class="ckc-row"><span><b>Statistik</b><br>Google Analytics hilft uns zu verstehen, wie die Seite genutzt wird.</span><input type="checkbox" id="ckc-stats"></label>'+
      '<label class="ckc-row"><span><b>Marketing</b><br>Meta (Facebook) Pixel für die Reichweite unserer Anzeigen.</span><input type="checkbox" id="ckc-marketing"></label>'+
      '<div class="ckc-ac">'+
        '<button type="button" class="btn line sm" id="ckc-back">Zurück</button>'+
        '<button type="button" class="btn sm" id="ckc-save">Auswahl speichern</button>'+
      '</div>'+
    '</div>';
  document.body.appendChild(wrap);

  const close = () => wrap.remove();
  $("#ckc-accept").addEventListener("click", () => {
    const c = { necessary:true, stats:true, marketing:true, ts:Date.now() };
    save(c); apply(c); close();
  });
  $("#ckc-reject").addEventListener("click", () => {
    const c = { necessary:true, stats:false, marketing:false, ts:Date.now() };
    save(c); close();
  });
  $("#ckc-settings").addEventListener("click", () => {
    wrap.querySelector(".ckc-box:not(.ckc-settings)").hidden = true;
    $("#ckc-panel").hidden = false;
  });
  $("#ckc-back").addEventListener("click", () => {
    $("#ckc-panel").hidden = true;
    wrap.querySelector(".ckc-box:not(.ckc-settings)").hidden = false;
  });
  $("#ckc-save").addEventListener("click", () => {
    const c = { necessary:true, stats:$("#ckc-stats").checked, marketing:$("#ckc-marketing").checked, ts:Date.now() };
    save(c); apply(c); close();
  });
}

function openSettingsOnly(){
  const existing = $("#ckc"); if (existing) existing.remove();
  buildBanner();
  $("#ckc").querySelector(".ckc-box:not(.ckc-settings)").hidden = true;
  const panel = $("#ckc-panel"); panel.hidden = false;
  const c = read() || { stats:false, marketing:false };
  $("#ckc-stats").checked = !!c.stats;
  $("#ckc-marketing").checked = !!c.marketing;
}

document.addEventListener("DOMContentLoaded", () => {
  const c = read();
  if (c) { apply(c); } else { buildBanner(); }
  const link = document.getElementById("cookie-settings");
  if (link) link.addEventListener("click", e => { e.preventDefault(); openSettingsOnly(); });
});
})();
