/* =====================================================================
   App download patti + PWA install
   APK ready hone par sirf APK_URL badalna hai — baaki kuch nahi.
   ===================================================================== */
(function(){
  var APK_URL = "";                      /* khaali = abhi APK nahi hai */
  var KEY = "tn_apkbar_v1";
  var PROMPT = null;

  function seen(){ try { return localStorage.getItem(KEY) === "1"; } catch(e){ return false; } }
  function hide(){ try { localStorage.setItem(KEY, "1"); } catch(e){} }
  function standalone(){
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true;
  }
  function isEn(){ try { return localStorage.getItem("tn_lang") !== "hi"; } catch(e){ return true; } }

  function bar(){
    if (seen() || standalone()) return;
    var el = document.createElement("div");
    el.id = "apkbar";
    el.innerHTML = '<span class="apk-ic">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v11"/><path d="M8 11l4 4 4-4"/><path d="M4 20h16"/></svg>'
      + '</span><span class="apk-t">' + (isEn() ? "Download app" : "ऐप डाउनलोड करो") + '</span>'
      + '<button class="apk-x" aria-label="' + (isEn() ? "Close" : "बंद करो") + '">✕</button>';
    document.body.insertBefore(el, document.body.firstChild);
    el.querySelector(".apk-x").addEventListener("click", function(ev){
      ev.stopPropagation(); hide(); el.remove();
    });
    el.addEventListener("click", function(){
      if (APK_URL){ window.location.href = APK_URL; return; }
      install();
    });
  }

  function install(){
    if (PROMPT && PROMPT.prompt){
      PROMPT.prompt();
      PROMPT = null;
      return;
    }
    guide();
  }

  function guide(){
    var en = isEn();
    var box = document.createElement("div");
    box.id = "apkguide";
    box.innerHTML = '<div class="apk-g-in">'
      + '<b>' + (en ? "Add to Home screen" : "होम स्क्रीन पर जोड़ो") + '</b>'
      + '<span>' + (en
          ? "Chrome: tap ⋮ (top right) → Add to Home screen → Install."
          : "Chrome में ऊपर दाईं तरफ़ ⋮ दबाओ → “Add to Home screen” → Install।") + '</span>'
      + '<span>' + (en
          ? "iPhone Safari: Share → Add to Home Screen."
          : "iPhone Safari: Share → Add to Home Screen।") + '</span>'
      + '<button class="btn btn-accent" id="apk-g-ok">' + (en ? "Got it" : "समझ गया") + '</button></div>';
    document.body.appendChild(box);
    box.addEventListener("click", function(e){ if (e.target === box || e.target.id === "apk-g-ok") box.remove(); });
  }

  function relabel(){
    var el = document.getElementById("apkbar");
    if (!el) return;
    var t = el.querySelector(".apk-t");
    if (t) t.textContent = isEn() ? "Download app" : "ऐप डाउनलोड करो";
    var x = el.querySelector(".apk-x");
    if (x) x.setAttribute("aria-label", isEn() ? "Close" : "बंद करो");
  }
  document.addEventListener("click", function(e){
    var lg = e.target.closest ? e.target.closest("[data-lang]") : null;
    if (lg) setTimeout(relabel, 60);
  });

  window.addEventListener("beforeinstallprompt", function(e){
    e.preventDefault();
    PROMPT = e;
  });
  window.addEventListener("appinstalled", function(){
    hide();
    var el = document.getElementById("apkbar");
    if (el) el.remove();
  });

  /* Topper Notes apni PWA se install hota hai — APK/download patti nahi.
     Purane installs par jo patti bachi ho use hata do. */
  try { localStorage.removeItem(KEY); } catch(e){}
  function cleanup(){
    var el = document.getElementById("apkbar");
    if (el) el.remove();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", cleanup);
  else cleanup();
  setInterval(cleanup, 1200);
})();
