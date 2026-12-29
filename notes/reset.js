/* =====================================================================
   Topper Notes — password bhool gaye? (#/forgot) + naya password (#/reset)
   Mail ka link isi site par wapas aata hai (#access_token=...&type=recovery),
   use yahan pakad kar naya password set hota hai.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var REC_KEY = "tn_recovery_v1";   /* "1" = link se aaya, "expired" = link purana */
  var S = { ctx: null, busy: false, sent: false, wait: 0, timer: null };

  function SB(){ return window.SB; }
  function ready(){ return !!(SB() && SB().ready()); }
  function E(){ return !!(S.ctx && S.ctx.lang === "en"); }
  function L(hi, en){ return E() ? en : hi; }
  function esc(s){ return (S.ctx ? S.ctx.esc : function(x){ return String(x); })(String(s == null ? "" : s)); }
  function rd(){ try { return sessionStorage.getItem(REC_KEY) || ""; } catch(e){ return ""; } }
  function wr(v){ try { if (v) sessionStorage.setItem(REC_KEY, v); else sessionStorage.removeItem(REC_KEY); } catch(e){} }

  /* jis site par app khula hai wahi wapas aane ka pata */
  function siteUrl(){
    var u = location.origin + location.pathname;
    return u.replace(/[^\/]*$/, "");
  }

  function css(){
    if (document.getElementById("rs-css")) return;
    var st = document.createElement("style");
    st.id = "rs-css";
    st.textContent = [
      ".rs-lead{font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 14px}",
      ".rs-f{margin:0 0 13px}",
      ".rs-f label{display:block;font-size:12.5px;font-weight:800;margin:0 0 7px}",
      ".rs-in{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:14.5px;outline:none}",
      ".rs-in:focus{border-color:var(--accent)}",
      ".rs-wrap{position:relative}",
      ".rs-eye{position:absolute;right:8px;top:50%;transform:translateY(-50%);border:0;background:transparent;color:var(--muted);font:inherit;font-size:11.5px;font-weight:800;padding:9px 10px;min-height:40px}",
      ".rs-err{font-size:11.5px;color:var(--bad);margin:6px 0 0;line-height:1.5}",
      ".rs-note{background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:10px 12px;font-size:11.5px;line-height:1.55;margin:0 0 14px}",
      ".rs-ok{text-align:center;padding:22px 6px 4px}",
      ".rs-ok .ic{width:54px;height:54px;border-radius:17px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:23px}",
      ".rs-ok b{display:block;font-size:16px;margin-bottom:6px}",
      ".rs-ok span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".rs-link{display:inline-block;font-size:12px;font-weight:800;color:var(--accent);text-decoration:none;margin:12px 0 0}",
      ".rs-btn2{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:13.5px;font-weight:800;margin:10px 0 0;min-height:46px}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------- mail ke link se aaye tokens ---------- */
  function catchLink(){
    var h = location.hash || "";
    if (h.indexOf("=") < 0) return false;
    var q = h.replace(/^#/, "");
    if (q.indexOf("access_token=") < 0 && q.indexOf("error") < 0) return false;
    var p = {};
    q.split("&").forEach(function(kv){
      var i = kv.indexOf("=");
      if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1).replace(/\+/g, " "));
    });
    var took = false;
    if (p.access_token && (!p.type || p.type === "recovery" || p.type === "signup")){
      if (SB() && SB().setSession){
        SB().setSession({ access_token: p.access_token, refresh_token: p.refresh_token, expires_in: Number(p.expires_in) || 3600 });
      }
      wr("1");
      took = true;
    } else if (p.error || p.error_code || p.error_description){
      wr("expired");
      took = true;
    }
    if (took){
      try { history.replaceState(null, "", location.pathname + location.search + "#/reset"); } catch(e){ location.hash = "#/reset"; }
    }
    return took;
  }

  /* ---------- #/forgot ---------- */
  function forgotPage(ctx){
    S.ctx = ctx; css();
    var body;
    if (S.sent){
      body = '<div class="rs-ok"><div class="ic">✉</div>'
        + '<b>' + esc(L("मेल भेज दिया", "Email sent")) + '</b>'
        + '<span>' + esc(L("अगर यह ईमेल हमारे पास है, तो रीसेट का लिंक उस पर पहुँच जाएगा। मेल न दिखे तो spam folder भी देखो — लिंक 1 घंटे तक चलता है।",
            "If this email is with us, a reset link is on its way. If you do not see it, check the spam folder — the link works for one hour.")) + '</span>'
        + '<button class="rs-btn2" id="rs-again"' + (S.wait > 0 ? " disabled" : "") + '>' + esc(S.wait > 0 ? L("फिर भेजो (" + S.wait + "s)", "Send again (" + S.wait + "s)") : L("लिंक फिर भेजो", "Send the link again")) + '</button>'
        + '<a class="rs-link" href="#/mine">' + esc(L("लॉगिन पर वापस", "Back to log in")) + '</a></div>'
        + '<div class="rs-err" id="rs-err"></div>';
    } else {
      body = '<div class="card">'
        + '<p class="rs-lead">' + esc(L("जिस ईमेल से अकाउंट बनाया था, वो लिखो। रीसेट का लिंक मेल पर आएगा।", "Write the email you made the account with. A reset link will come to that mail.")) + '</p>'
        + '<div class="rs-f"><label for="rs-email">' + esc(L("ईमेल", "Email")) + '</label>'
        + '<input class="rs-in" id="rs-email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com"></div>'
        + '<div class="rs-err" id="rs-err"></div>'
        + '<button class="btn btn-accent" id="rs-send" style="margin-top:8px">' + esc(L("रीसेट लिंक भेजो", "Send reset link")) + '</button>'
        + '<a class="rs-link" href="#/mine">' + esc(L("लॉगिन पर वापस", "Back to log in")) + '</a>'
        + '</div>';
    }
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      + '<a class="crumb" href="#/mine">' + ctx.I.back + ' ' + esc(L("मेरा खाता", "My account")) + '</a>'
      + '<h1 class="ptitle">' + esc(L("पासवर्ड भूल गए?", "Forgot password?")) + '</h1>'
      + body
      + '</div>' + ctx.foot() + ctx.tabs("mine");

    var send = document.getElementById("rs-send") || document.getElementById("rs-again");
    if (send && window.EMAIL && window.EMAIL.wire && document.getElementById("rs-email")){
      window.EMAIL.wire(document.getElementById("rs-email"), { err: document.getElementById("rs-err"), btn: send });
    }
    if (send) send.addEventListener("click", function(){
      if (S.busy || S.wait > 0) return;
      var em = document.getElementById("rs-email");
      var email = em ? (em.value || "").trim() : (S.lastEmail || "");
      var err = document.getElementById("rs-err");
      if (window.EMAIL){
        var em = window.EMAIL.check(email);
        if (!em.ok){ if (err) err.textContent = em.error + (em.suggest ? " " + em.suggest : ""); return; }
        email = em.value;
      } else if (!/^\S+@\S+\.\S+$/.test(email)){ if (err) err.textContent = L("ईमेल सही नहीं लग रहा", "That email does not look right"); return; }
      if (!ready()){ if (err) err.textContent = L("अभी ऑनलाइन हिस्सा बंद है", "The online part is off right now"); return; }
      S.busy = true; send.disabled = true;
      S.lastEmail = email;
      SB().recover(email, siteUrl()).then(function(){
        S.busy = false; S.sent = true; startWait(30); forgotPage(S.ctx);
      }).catch(function(e){
        S.busy = false;
        if (err) err.textContent = L("अभी भेज नहीं पाया — थोड़ी देर बाद कोशिश करो", "Could not send right now — try again in a bit");
        send.disabled = false;
      });
    });
    if (S.wait > 0 && !S.timer){
      S.timer = setInterval(function(){
        S.wait = Math.max(0, S.wait - 1);
        if (S.wait === 0){ clearInterval(S.timer); S.timer = null; }
        if (S.ctx && (location.hash || "").indexOf("forgot") > -1) forgotPage(S.ctx);
      }, 1000);
    }
  }
  function startWait(n){
    S.wait = n;
    if (S.timer) return;
    S.timer = setInterval(function(){
      S.wait = Math.max(0, S.wait - 1);
      if (S.wait === 0){ clearInterval(S.timer); S.timer = null; }
      if (S.ctx && (location.hash || "").indexOf("forgot") > -1) forgotPage(S.ctx);
    }, 1000);
  }

  /* ---------- #/reset ---------- */
  function resetPage(ctx){
    S.ctx = ctx; css();
    var state = rd();
    var signed = !!(SB() && SB().signedIn());
    var inner;

    if (state === "expired" || (!state && !signed)){
      inner = '<div class="card">'
        + '<div class="rs-note">' + esc(L("यह लिंक पुराना हो गया है या पहले इस्तेमाल हो चुका है। नया लिंक भेजो — 1 मिनट में आ जाएगा।",
            "This link is old or has already been used. Send a new one — it arrives in a minute.")) + '</div>'
        + '<a class="btn btn-accent" href="#/forgot" style="display:block;text-align:center">' + esc(L("नया लिंक भेजो", "Send a new link")) + '</a>'
        + '</div>';
      if (state === "expired") wr("");
    } else if (S.done){
      inner = '<div class="rs-ok"><div class="ic">✓</div>'
        + '<b>' + esc(L("पासवर्ड बदल गया", "Password changed")) + '</b>'
        + '<span>' + esc(L("अब तुम इसी अकाउंट से लॉगिन हो। अगली बार इसी नए पासवर्ड से आना।", "You are logged in with this account now. Use this new password next time.")) + '</span>'
        + '<a class="btn btn-accent" href="#/" style="display:block;text-align:center">' + esc(L("शुरू करो", "Start")) + '</a></div>';
    } else {
      inner = '<div class="card">'
        + '<p class="rs-lead">' + esc(L("नया पासवर्ड डालो — कम से कम 6 अक्षर।", "Set a new password — at least 6 characters.")) + '</p>'
        + '<div class="rs-note">' + esc(L("तुम इस वक्त लॉगिन हो — यहाँ से सीधे पासवर्ड बदल सकते हो।", "You are logged in — you can change the password right here.")) + '</div>'
        + '<div class="rs-f"><label for="rs-p1">' + esc(L("नया पासवर्ड", "New password")) + '</label>'
        + '<div class="rs-wrap"><input class="rs-in" id="rs-p1" type="password" autocomplete="new-password" placeholder="••••••••" style="padding-right:74px">'
        + '<button class="rs-eye" id="rs-eye1" type="button">' + esc(L("दिखाओ", "Show")) + '</button></div></div>'
        + '<div class="rs-f"><label for="rs-p2">' + esc(L("वही पासवर्ड दोबारा", "Same password again")) + '</label>'
        + '<input class="rs-in" id="rs-p2" type="password" autocomplete="new-password" placeholder="••••••••"></div>'
        + '<div class="rs-err" id="rs-err"></div>'
        + '<button class="btn btn-accent" id="rs-save" style="margin-top:8px">' + esc(L("पासवर्ड सेव करो", "Save password")) + '</button>'
        + '</div>';
    }

    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      + '<a class="crumb" href="#/">' + ctx.I.back + ' ' + esc(L("होम", "Home")) + '</a>'
      + '<h1 class="ptitle">' + esc(L("नया पासवर्ड", "New password")) + '</h1>'
      + inner
      + '</div>' + ctx.foot() + ctx.tabs("mine");

    var eye = document.getElementById("rs-eye1");
    if (eye) eye.addEventListener("click", function(){
      var i = document.getElementById("rs-p1");
      if (!i) return;
      var show = i.type === "password";
      i.type = show ? "text" : "password";
      eye.textContent = show ? L("छिपाओ", "Hide") : L("दिखाओ", "Show");
    });

    var save = document.getElementById("rs-save");
    if (save) save.addEventListener("click", function(){
      var a = (document.getElementById("rs-p1") || {}).value || "";
      var b = (document.getElementById("rs-p2") || {}).value || "";
      var err = document.getElementById("rs-err");
      function bad(m){ if (err) err.textContent = m; }
      if (a.length < 6) return bad(L("पासवर्ड कम से कम 6 अक्षर", "Password needs at least 6 characters"));
      if (a !== b) return bad(L("दोनों पासवर्ड एक जैसे नहीं हैं", "The two passwords do not match"));
      if (!ready()) return bad(L("अभी ऑनलाइन हिस्सा बंद है", "The online part is off right now"));
      bad(""); save.disabled = true; save.textContent = L("सेव हो रहा है…", "Saving…");
      SB().updatePassword(a).then(function(){
        wr("");
        S.done = true;
        resetPage(S.ctx);
      }).catch(function(e){
        save.disabled = false; save.textContent = L("पासवर्ड सेव करो", "Save password");
        var m = (e && e.message) || "";
        if (/expired|invalid|jwt/i.test(m)){
          wr("expired");
          bad(L("लिंक पुराना हो गया — नया लिंक भेजो", "The link went old — send a new one"));
        } else bad(m || L("सेव नहीं हो पाया — फिर कोशिश करो", "Could not save — try again"));
      });
    });
  }

  function handle(p, ctx){
    if (p[0] === "forgot"){ S.ctx = ctx; S.sent = false; forgotPage(ctx); return true; }
    if (p[0] === "reset"){ S.ctx = ctx; resetPage(ctx); return true; }
    return false;
  }

  catchLink();

  window.RESET = { handle: handle, siteUrl: siteUrl };
})();
