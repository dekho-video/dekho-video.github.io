/* =====================================================================
   Topper Notes — email ka sakht check (signup, login, password bhool gaye)
   Ek hi jagah: window.EMAIL.check(raw) aur window.EMAIL.wire(input, opts)
   ===================================================================== */
(function(){
  /* poora string match — aage/peeche kuch allowed nahi. TLD 2-24 letters. */
  var RE = /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,24}$/;

  var TYPO = {
    "gmail.con": "gmail.com", "gmail.cm": "gmail.com", "gmail.comm": "gmail.com",
    "gmail.co": "gmail.com", "gmail.cpm": "gmail.com", "gmail.om": "gmail.com",
    "gmailcom": "gmail.com", "gmai.com": "gmail.com", "gmial.com": "gmail.com",
    "yaho.com": "yahoo.com", "yahoo.con": "yahoo.com", "yahoo.co": "yahoo.com",
    "outlok.com": "outlook.com", "outlook.con": "outlook.com",
    "hotmail.con": "hotmail.com", "rediffmail.con": "rediffmail.com",
    "rediff.com": "rediffmail.com"
  };

  function norm(v){ return String(v == null ? "" : v).trim().toLowerCase(); }
  function hi(){ return !(window.__TN_LANG === "en"); }
  function T(h, e){ return hi() ? h : e; }

  /* typo ho to sahi email ka andaza */
  function suggest(v){
    var at = v.lastIndexOf("@");
    if (at < 1) return "";
    var local = v.slice(0, at), dom = v.slice(at + 1);
    if (TYPO[dom]) return local + "@" + TYPO[dom];
    /* .com ke baad junk — gmail.comkara */
    var m = dom.match(/^(.*?\.com)([a-z0-9.-]+)$/);
    if (m) return local + "@" + m[1];
    /* TLD hi junk ho gaya — comkara / com123 */
    var m2 = dom.match(/^(.*?\.)(com[a-z0-9]+)$/);
    if (m2) return local + "@" + m2[1] + "com";
    return "";
  }

  function check(raw){
    var v = norm(raw);
    if (!v) return { ok: false, empty: true, value: v, error: T("ईमेल लिखो", "Write your email"), suggest: "" };
    if (/\s/.test(v)) return { ok: false, value: v, error: T("ईमेल में स्पेस नहीं होता", "An email cannot have a space"), suggest: "" };
    var s = suggest(v);
    var at2 = v.lastIndexOf("@");
    var dom2 = at2 > 0 ? v.slice(at2 + 1) : "";
    /* .com ke baad junk — gmail.comkara */
    if (/\.com[a-z0-9._%+-]+$/.test(dom2)){
      return { ok: false, value: v, error: T("ईमेल गलत है — .com के बाद कुछ नहीं लिखें", "That email is wrong — nothing comes after .com"), suggest: s ? T("क्या आपका मतलब " + s + " है?", "Did you mean " + s + "?") : "" };
    }
    /* jaana-mana typo — gmail.con, gmail.co, yahoo.con */
    if (TYPO[dom2]){
      return { ok: false, value: v, error: T("ईमेल गलत है", "That email is not right"), suggest: s ? T("क्या आपका मतलब " + s + " है?", "Did you mean " + s + "?") : "" };
    }
    if (!RE.test(v)){
      var msg = T("ईमेल गलत है", "That email is not right");
      var junk = v.match(/\.com[a-z0-9._%+-]+$/);
      if (junk) msg = T("ईमेल गलत है — .com के बाद कुछ नहीं लिखें", "That email is wrong — nothing comes after .com");
      else if (v.indexOf("@") < 0) msg = T("ईमेल में @ नहीं है", "The email has no @");
      else if (!/\.[a-z]{2,}$/.test(v)) msg = T("ईमेल अधूरा है (जैसे .com छूट गया)", "The email looks incomplete (e.g. .com is missing)");
      return { ok: false, value: v, error: msg, suggest: s ? T("क्या आपका मतलब " + s + " है?", "Did you mean " + s + "?") : "" };
    }
    return { ok: true, value: v, error: "", suggest: "" };
  }

  /* input par live check (400ms) + blur par turant, error laal + 2-3 blink, galat par button band */
  function wire(input, opts){
    if (!input) return null;
    opts = opts || {};
    var errEl = opts.err || null;
    var btn = opts.btn || null;
    var timer = null;
    var state = { ok: false, value: "" };

    function paint(r, doBlink){
      state.ok = r.ok;
      state.value = r.value;
      if (errEl){
        errEl.textContent = (r.ok || r.empty) ? "" : (r.error + (r.suggest ? " · " + r.suggest : ""));
        if (doBlink && !r.ok && !r.empty && r.error){
          errEl.classList.remove("em-blink");
          void errEl.offsetWidth;
          errEl.classList.add("em-blink");
        }
      }
      if (btn){
        var bad = !r.ok && !r.empty;
        btn.disabled = bad;
        btn.setAttribute("aria-disabled", bad ? "true" : "false");
      }
      if (typeof opts.onChange === "function") opts.onChange(r);
    }

    function run(doBlink){
      var r = check(input.value);
      if (input.value !== r.value && r.ok){ /* normalise: trim + lowercase dikhado */
        input.value = r.value;
      }
      paint(r, doBlink);
      return r;
    }

    input.addEventListener("input", function(){
      if (timer) clearTimeout(timer);
      var r = check(input.value);
      if (r.ok || r.empty) paint(r, false);
      timer = setTimeout(function(){ run(true); }, 400);
    });
    input.addEventListener("blur", function(){ if (timer) clearTimeout(timer); run(true); });
    input.addEventListener("keydown", function(e){
      if (e.key === "Enter" && btn && btn.disabled){ e.preventDefault(); }
    });

    run(false);
    return { state: state, check: function(){ return run(true); } };
  }

  function css(){
    if (document.getElementById("em-css")) return;
    var st = document.createElement("style");
    st.id = "em-css";
    st.textContent = [
      "@keyframes emBlink{0%,100%{opacity:1}50%{opacity:.35}}",
      ".em-blink{animation:emBlink .45s ease-in-out 3}",
      "button[disabled][aria-disabled='true']{opacity:.45}"
    ].join("");
    document.head.appendChild(st);
  }
  css();

  window.EMAIL = { check: check, wire: wire, norm: norm, suggest: suggest };
})();
