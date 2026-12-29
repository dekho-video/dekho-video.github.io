/* =====================================================================
   Topper Notes — Teacher section (#/creator)
   Asli account (Supabase): login/signup, 3-step upload, cloud dashboard.
   PDF + cover Storage me jaate hain, product row products table me.
   Bina login: sirf login card. Demo/dummy kuch nahi.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var C = null, DRAFT = null, ME = null, MODE = "in";
  var COMMISSION = 15;  /* har bikri par 15% app ka, 85% teacher ka */
  /* jahan note jayega — wahi app ka structure (data.js se) */
  var CATS = [["school", "स्कूल", "School"], ["grad", "ग्रेजुएशन", "Graduation"], ["ssc", "SSC", "SSC"], ["jee", "JEE", "JEE"], ["coding", "Coding", "Coding"], ["skills", "Skills", "Skills"]];

  function SB(){ return window.SB; }
  function ok(){ return !!(SB() && SB().ready()); }
  function E(){ return !!(C && C.lang === "en"); }
  function L(hi, en){ return E() ? en : hi; }

  function etext(e){
    var c = "generic";
    try { c = SB().errCode(e); } catch(_){}
    if (c === "perm") return L("इस काम की इजाज़त नहीं है — दोबारा लॉगिन करके देखो", "You do not have permission — sign in again and try");
    if (c === "login") return L("लॉगिन पुराना हो गया — दोबारा लॉगिन करो", "Your login expired — sign in again");
    if (c === "exists") return L("यह पहले से मौजूद है", "This already exists");
    if (c === "big") return L("फाइल बहुत बड़ी है — छोटी फाइल चुनो", "That file is too large — pick a smaller one");
    if (c === "net") return L("इंटरनेट नहीं चल रहा — कनेक्शन देखकर फिर कोशिश करो", "No internet — check the connection and try again");
    if (c === "notfound") return L("यह चीज़ नहीं मिली", "Could not find it");
    return L("कुछ गड़बड़ हुई — फिर कोशिश करो", "Something went wrong — try again");
  }
  function esc(s){ return (C ? C.esc : function(x){ return String(x); })(String(s == null ? "" : s)); }
  function money(n){ return "₹" + (n || 0); }
  function cEn(){ return !!(C && C.medium === "en"); }

  function fresh(){
    return { step: 1, title_hi: "", title_en: "", category: "", board: "", klass: "", subject: "",
             uni: "", course: "", semester: "", paper: "", pages: "", price: "0", desc: "", yt: "", pdf: null, cover: null };
  }
  DRAFT = fresh();

  function css(){
    if (document.getElementById("cr-css")) return;
    var st = document.createElement("style");
    st.id = "cr-css";
    st.textContent = [
      ".cr-lead{font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 14px}",
      ".cr-note{background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:9px 12px;font-size:11.5px;line-height:1.5;margin:0 0 14px}",
      ".cr-who{display:flex;align-items:center;gap:11px;margin:0 0 12px}",
      ".cr-av{width:42px;height:42px;border-radius:13px;background:var(--accent);color:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}",
      ".cr-who .n{font-weight:800;font-size:15px}",
      ".cr-who .e{font-size:11px;color:var(--muted)}",
      ".cr-out{margin-left:auto;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:11px;padding:8px 11px;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}",
      ".cr-3{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 8px}",
      ".cr-num{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px 10px;box-shadow:var(--sh-s);text-align:center}",
      ".cr-num .v{font-size:19px;font-weight:800;letter-spacing:-.4px;line-height:1.2}",
      ".cr-num .k{font-size:10.5px;color:var(--muted);font-weight:700;margin-top:5px;line-height:1.25}",
      ".cr-num.big .v{color:var(--accent)}",
      ".cr-hintline{font-size:11px;color:var(--muted);text-align:center;margin:0 0 16px;line-height:1.5}",
      ".cr-sale{display:flex;gap:9px;padding:11px 0;border-bottom:1px solid var(--line);align-items:flex-start}",
      ".cr-sale:last-child{border-bottom:0}",
      ".cr-sale .dot{flex:0 0 7px;width:7px;height:7px;border-radius:50%;background:var(--accent);margin-top:7px}",
      ".cr-sale .body{flex:1;min-width:0}",
      ".cr-sale .l1{font-size:13px;font-weight:700;line-height:1.35}",
      ".cr-sale .l2{font-size:11.5px;color:var(--muted);margin-top:3px;line-height:1.5}",
      ".cr-sale .amt{font-size:14px;font-weight:800;white-space:nowrap}",
      ".cr-step{display:flex;align-items:center;gap:7px;margin:0 0 16px}",
      ".cr-step i{flex:1;height:4px;border-radius:99px;background:var(--line)}",
      ".cr-step i.on{background:var(--accent)}",
      ".cr-step span{font-size:11px;font-weight:800;color:var(--muted);letter-spacing:.3px}",
      ".cr-f{margin:0 0 14px}",
      ".cr-f label{display:block;font-size:12.5px;font-weight:800;margin:0 0 7px}",
      ".cr-f .hint2{font-size:10.5px;color:var(--muted);font-weight:500;margin-left:4px}",
      ".cr-in{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:14.5px;outline:none}",
      ".cr-in:focus{border-color:var(--accent)}",
      ".cr-in.bad{border-color:var(--bad)}",
      ".cr-err{font-size:11.5px;color:var(--bad);margin:5px 0 0;line-height:1.5}",
      ".cr-file{position:absolute;width:1px;height:1px;opacity:0;overflow:hidden}",
      ".cr-setrow{display:flex;align-items:center;gap:10px;min-height:46px;border-bottom:1px solid var(--line);padding:6px 0}",
      ".cr-setrow:last-child{border-bottom:0}",
      ".cr-setck{width:22px;height:22px;flex:0 0 22px}",
      ".cr-setname{flex:1;font-size:13px;font-weight:700;line-height:1.35}",
      ".cr-setpr{font-size:12px;font-weight:800;color:var(--accent)}",
      ".cr-filebtn{display:inline-flex;align-items:center;justify-content:center;width:100%;box-sizing:border-box;min-height:46px;border:1px dashed var(--line);border-radius:13px;background:var(--card);color:var(--accent);font:inherit;font-size:13px;font-weight:800;padding:12px}",
      ".cr-fname{font-size:11.5px;color:var(--muted);margin:8px 0 0;word-break:break-all}",
      ".cr-nav{display:flex;gap:8px;margin-top:4px}",
      ".cr-nav .btn{flex:1}",
      ".cr-ok{text-align:center;padding:26px 10px 6px}",
      ".cr-ok .ic{width:56px;height:56px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:24px}",
      ".cr-ok b{display:block;font-size:16px;margin-bottom:6px}",
      ".cr-ok span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".cr-code{display:inline-block;font-size:20px;font-weight:800;letter-spacing:3px;background:var(--soft);border:1px solid var(--soft-line);color:var(--accent);border-radius:12px;padding:10px 18px;margin:0 0 14px}",
      ".cr-pill{display:inline-block;font-size:9.5px;font-weight:800;border-radius:999px;padding:2px 8px;margin-left:6px;background:var(--soft);color:var(--accent);border:1px solid var(--soft-line);white-space:nowrap}",
      ".cr-empty{text-align:center;padding:22px 8px 8px}",
      ".cr-empty .cr-eic{width:52px;height:52px;margin:0 auto 10px;border-radius:16px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".cr-empty b{display:block;font-size:14.5px;margin-bottom:5px}",
      ".cr-empty span{display:block;font-size:12px;color:var(--muted);line-height:1.6}",
      ".cr-tabs{display:flex;gap:7px;margin:0 0 14px}",
      ".cr-tab{flex:1;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:11px;padding:10px;font:inherit;font-size:12.5px;font-weight:800;min-height:44px}",
      ".cr-tab.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}"
    ].join("");
    document.head.appendChild(st);
  }

  function shell(ctx, inner, crumb, active){
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="' + (crumb ? crumb[1] : "#/explore") + '">' + ctx.I.back + ' ' + esc(crumb ? crumb[0] : ctx.t("market")) + '</a>'
      +   inner
      + '</div>' + ctx.foot() + ctx.tabs(active || "market");
  }

  function whoBar(p){
    var nm = (p && p.naam) || L("टीचर", "Teacher");
    var em = (SB().user() || {}).email || "";
    return '<div class="cr-who"><div class="cr-av">' + esc(nm.trim().slice(0, 1).toUpperCase() || "T") + '</div>'
      + '<div><div class="n">' + esc(nm) + '</div><div class="e">' + esc(em) + '</div></div>'
      + '<button class="cr-out" data-cr-out="1">' + esc(L("लॉगआउट", "Log out")) + '</button></div>';
  }

  /* ---------- login ---------- */
  function login(ctx){
    C = ctx; css();
    if (!ok()){
      shell(ctx, '<h1 class="ptitle">' + esc(L("टीचर", "Teacher")) + '</h1>'
        + '<div class="cr-note">' + esc(L("ऑनलाइन हिस्सा अभी बंद है।", "The online part is off right now.")) + '</div>');
      return;
    }
    var body = '<div class="cr-tabs">'
      + '<button class="cr-tab' + (MODE === "in" ? " on" : "") + '" data-cr-mode="in">' + esc(L("मेरा अकाउंट है", "I have an account")) + '</button>'
      + '<button class="cr-tab' + (MODE === "up" ? " on" : "") + '" data-cr-mode="up">' + esc(L("नया अकाउंट", "New account")) + '</button>'
      + '</div>'
      + (MODE === "up"
          ? '<div class="cr-f"><label for="cr-name">' + esc(L("तुम्हारा नाम", "Your name")) + '</label>'
            + '<input class="cr-in" id="cr-name" autocomplete="name" placeholder="' + esc(L("जैसे: राहुल कुमार", "e.g. Rahul Kumar")) + '"></div>' : '')
      + '<div class="cr-f"><label for="cr-email">' + esc(L("ईमेल", "Email")) + '</label>'
      + '<input class="cr-in" id="cr-email" type="email" inputmode="email" autocomplete="email" placeholder="teacher@email.com"></div>'
      + '<div class="cr-f"><label for="cr-pass">' + esc(L("पासवर्ड", "Password")) + '</label>'
      + '<input class="cr-in" id="cr-pass" type="password" autocomplete="' + (MODE === "up" ? "new-password" : "current-password") + '" placeholder="••••••••"></div>'
      + '<div class="cr-err" id="cr-err"></div>'
      + '<button class="btn btn-accent" id="cr-go" style="margin-top:10px">'
      + esc(MODE === "up" ? L("अकाउंट बनाओ", "Create account") : L("लॉगिन करो", "Log in")) + '</button>'
      + (MODE === "in" ? '<a href="#/forgot" style="display:block;text-align:center;font-size:12px;font-weight:800;color:var(--accent);text-decoration:none;margin:12px 0 0">' + esc(L("पासवर्ड भूल गए?", "Forgot password?")) + '</a>' : '');

    shell(ctx, '<h1 class="ptitle">' + esc(L("टीचर", "Teacher")) + '</h1>'
      + '<p class="cr-lead">' + esc(L("अपने नोट्स बेचो — यहाँ से अपलोड करो और बिक्री का हिसाब देखो।", "Sell your notes — upload here and see your sales.")) + '</p>'
      + '<div class="card">' + body + '</div>'
      + '<div class="cr-note" style="margin-top:14px">' + esc(L("अकाउंट से तुम्हारे नोट्स और बिक्री किसी भी फ़ोन पर खुलेंगे।", "With an account your notes and sales open on any phone.")) + '</div>');

    var tabs = document.querySelectorAll("[data-cr-mode]");
    for (var i = 0; i < tabs.length; i++) tabs[i].addEventListener("click", function(e){
      MODE = e.currentTarget.getAttribute("data-cr-mode"); login(ctx);
    });
    var go = document.getElementById("cr-go");
    if (go && window.EMAIL && window.EMAIL.wire){
      window.EMAIL.wire(document.getElementById("cr-email"), { err: document.getElementById("cr-err"), btn: go });
    }
    go.addEventListener("click", function(){
      var email = ((document.getElementById("cr-email") || {}).value || "").trim();
      var pass = (document.getElementById("cr-pass") || {}).value || "";
      var nameEl = document.getElementById("cr-name");
      var name = nameEl ? (nameEl.value || "").trim() : "";
      var err = document.getElementById("cr-err");
      function bad(m){ if (err) err.textContent = m; }
      if (!/^\S+@\S+\.\S+$/.test(email)) return bad(L("ईमेल सही नहीं लग रहा", "That email does not look right"));
      if (pass.length < 6) return bad(L("पासवर्ड कम से कम 6 अक्षर", "Password needs at least 6 characters"));
      if (MODE === "up" && name.length < 2) return bad(L("अपना नाम लिखो", "Write your name"));
      bad(""); go.disabled = true; go.textContent = L("रुको…", "Wait…");
      var pr = MODE === "up"
        ? SB().signUp(email, pass, { naam: name })
        : SB().signIn(email, pass);
      pr.then(function(){ return ensureTeacher(); })
        .then(function(){ ME = null; if (window.SHOP) window.SHOP.reset(); route(); })
        .catch(function(e){
          go.disabled = false; go.textContent = MODE === "up" ? L("अकाउंट बनाओ", "Create account") : L("लॉगिन करो", "Log in");
          var m = (e && e.message) || "";
          if (/already registered|already exists/i.test(m)) m = L("यह ईमेल पहले से है — लॉगिन करो", "This email is already registered — log in");
          else if (/invalid login|Invalid login credentials/i.test(m)) m = L("ईमेल या पासवर्ड गलत है", "Email or password is wrong");
          bad(m || L("कुछ गड़बड़ हुई — फिर कोशिश करो", "Something went wrong — try again"));
        });
    });
  }

  function ensureTeacher(){
    return SB().profile().then(function(p){
      if (!p) return null;
      return p;
    });
  }

  function me(force){
    if (ME && !force) return Promise.resolve(ME);
    return SB().profile().then(function(p){ ME = p; return p; });
  }

  /* ---------- dashboard ---------- */
  function dash(ctx){
    C = ctx; css();
    me(true).then(function(p){
      if (!p){ login(ctx); return; }
      var uid = p.id;
      SB().select("products", "select=*&teacher_id=eq." + encodeURIComponent(uid) + "&order=created_at.desc")
        .then(function(prods){
          var po = SB().select("orders", "select=product_id,title,amount,teacher_share,platform_share,student_name,student_email,paid_at,created_at&teacher_id=eq." + encodeURIComponent(uid) + "&status=eq.paid&order=paid_at.desc&limit=50").catch(function(){ return []; });
          var pw = SB().select("withdraws", "select=amount,status,created_at,sent_at&teacher_id=eq." + encodeURIComponent(uid) + "&order=created_at.desc&limit=20").catch(function(){ return []; });
          Promise.all([po, pw]).then(function(res){
            var buys = res[0] || [], outs = res[1] || [];
            buys = buys || []; outs = outs || [];
            var gross = 0, mine = 0, cutAll = 0, taken = 0;
            buys.forEach(function(b){
              gross += (b.amount || 0);
              mine += (b.teacher_share || 0);
              cutAll += (b.platform_share || 0);
            });
            outs.forEach(function(w){ if (w.status === "pending" || w.status === "sent") taken += (w.amount || 0); });
            var pend = Math.max(0, mine - taken);
            var nums = '<div class="cr-3">'
              + '<div class="cr-num"><div class="v">' + money(mine) + '</div><div class="k">' + esc(L("कुल कमाई", "Total earned")) + '</div></div>'
              + '<div class="cr-num"><div class="v">' + money(cutAll) + '</div><div class="k">' + esc(L("15% ऐप का", "15% to the app")) + '</div></div>'
              + '<div class="cr-num big"><div class="v">' + money(pend) + '</div><div class="k">' + esc(L("निकालने लायक", "Available to withdraw")) + '</div></div>'
              + '</div>'
              + '<div class="cr-hintline">' + esc(L("85% तुम्हारा, 15% ऐप का। निकालने पर पैसा तुम्हारे UPI पर भेजा जाता है।", "85% is yours, 15% goes to the app. When you withdraw, the money is sent to your UPI.")) + '</div>'
              + (function(){
                  var can = pend >= 500;
                  return '<div class="card"><h3>' + esc(L("पैसे निकालो", "Withdraw")) + '</h3>'
                    + '<div class="cr-sale"><i class="dot"></i><div class="body"><div class="l1">' + esc(L("निकालने लायक: ", "Available: ")) + money(pend) + '</div>'
                    + '<div class="l2">' + esc(can ? L("कम से कम ₹500 — अब निकाल सकते हो।", "Minimum ₹500 — you can withdraw now.") : L("कम से कम ₹500 पर निकाल सकते हो। अभी ₹", "You can withdraw at ₹500 or more. Now ₹") + pend + "।") + '</div></div>'
                    + '<button class="sh-mini' + (can ? " on" : "") + '" id="cr-wd"' + (can ? "" : " disabled") + '>' + esc(L("निकालो", "Withdraw")) + '</button></div>'
                    + '<div id="cr-wd-box"></div><div class="sh-err" id="cr-wd-e"></div></div>';
                })();

            var sales = buys.length ? buys.slice(0, 20).map(function(b){
              var t = b.title || b.product_id;
              var when = b.paid_at ? new Date(b.paid_at).toLocaleDateString() : "";
              return '<div class="cr-sale"><i class="dot"></i><div class="body">'
                + '<div class="l1">' + esc(t || "") + '</div>'
                + '<div class="l2">' + esc([(b.student_name || L("खरीदार", "Buyer")), (b.student_email || ""), when].filter(Boolean).join(" · "))
                + '<span class="cr-pill paid">' + esc(L("बिक गया", "sold")) + '</span></div></div>'
                + '<div class="amt">' + money(b.teacher_share || 0) + '</div></div>';
            }).join("")
              : '<div class="cr-empty"><div class="cr-eic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V5m0 14h16"/><path d="M8 15l3-4 3 3 4-6"/></svg></div>'
                + '<b>' + esc(L("अभी कोई बिक्री नहीं", "No sales yet")) + '</b>'
                + '<span>' + esc(L("नोट्स अपलोड करो — बिक्री होते ही यहाँ हिसाब दिखेगा।", "Upload your notes — sales show up here.")) + '</span></div>';

            var plist = (prods && prods.length) ? prods.map(function(x){
              var t = (ctx.medium === "en") ? (x.title_en || x.title_hi) : (x.title_hi || x.title_en);
              return '<div class="cr-sale"><i class="dot"></i><div class="body">'
                + '<div class="l1">' + esc(t || x.id) + '</div>'
                + '<div class="l2">' + esc([(ED() && ED().place ? ED().place(x, E() ? "en" : "hi") : x.subject), x.status === "live" ? L("लाइव", "live") : L("छिपा", "hidden"), x.unlock_code ? L("कोड: ", "code: ") + x.unlock_code : ""].filter(Boolean).join(" · ")) + '</div></div>'
                + '<div class="amt">' + (x.is_free ? esc(L("फ्री", "Free")) : money(x.price)) + '</div></div>';
            }).join("")
              : '<p style="margin:0;font-size:12.5px;color:var(--muted)">' + esc(L("अभी कोई नोट्स अपलोड नहीं किया।", "No notes uploaded yet.")) + '</p>';

            var payCard = hasPayout(p)
              ? '<div class="card"><h3>' + esc(L("पैसा कैसे मिलेगा", "How you get paid")) + '</h3>'
                + '<div class="cr-sale"><i class="dot"></i><div class="body"><div class="l1">' + esc(p.upi_id || L("QR लगा हुआ है", "QR saved")) + '</div>'
                + '<div class="l2">' + esc(L("तुम्हारा 85% हिस्सा यहाँ भेजा जाएगा", "Your 85% share is sent here")) + '</div></div>'
                + '<a class="cr-pill" href="#/creator/payout">' + esc(L("बदलो", "Change")) + '</a></div></div>'
              : '<div class="card" style="border-color:var(--accent)"><h3>' + esc(L("पैसा कैसे मिलेगा?", "How you get paid?")) + '</h3>'
                + '<p style="margin:0 0 12px;font-size:12.5px;color:var(--muted);line-height:1.6">'
                + esc(L("UPI ID या QR डालो — इसके बिना नोट्स पब्लिश नहीं होगा और पैसा नहीं भेजा जा सकेगा।", "Add a UPI ID or QR — without it you cannot publish or get paid.")) + '</p>'
                + '<a class="btn btn-accent" href="#/creator/payout">' + esc(L("UPI / QR डालो", "Add UPI / QR")) + '</a></div>';

            var adminLink = (p.role === "admin")
              ? '<a class="btn btn-soft" href="#/admin" style="margin:0 0 12px">' + esc(L("एडमिन पैनल", "Admin panel")) + '</a>' : '';

            shell(ctx, whoBar(p)
              + '<p class="cr-lead">' + esc(L("तुम्हारे नोट्स और उनकी बिक्री का हिसाब।", "Your notes and their sales.")) + '</p>'
              + nums
              + (buys.length ? (function(){
                  var byProd = {}, order = [];
                  buys.forEach(function(b){
                    var k = b.product_id || b.title || "?";
                    if (!byProd[k]){ byProd[k] = { n: 0, amt: 0, t: b.title || k }; order.push(k); }
                    byProd[k].n++; byProd[k].amt += (b.teacher_share || 0);
                  });
                  return '<div class="card"><h3>' + esc(L("कौन-सा नोट कितना बिका", "Sales by note")) + '</h3>'
                    + order.map(function(id){
                        var x = byProd[id];
                        return '<div class="cr-sale"><i class="dot"></i><div class="body"><div class="l1">' + esc(x.t) + '</div>'
                          + '<div class="l2">' + esc(x.n + " " + L("बिक्री", "sales")) + '</div></div>'
                          + '<div class="amt">' + money(x.amt) + '</div></div>';
                      }).join("") + '</div>';
                })() : '')
              + payCard
              + (outs.length ? '<div class="card"><h3>' + esc(L("निकालने का हिसाब", "Withdrawals")) + '</h3>'
                  + outs.map(function(o){
                      var st = o.status === "sent" ? L("भेज दिया", "sent") : L("इंतज़ार", "waiting");
                      return '<div class="cr-sale"><i class="dot"></i><div class="body"><div class="l1">' + money(o.amount) + '</div>'
                        + '<div class="l2">' + esc(new Date(o.created_at).toLocaleDateString()) + '<span class="cr-pill' + (o.status === "sent" ? " paid" : "") + '">' + esc(st) + '</span></div></div></div>';
                    }).join("") + '</div>' : '')
              + '<a class="btn btn-accent" href="#/creator/new" style="margin:0 0 12px">+ ' + esc(L("नया नोट्स अपलोड करो", "Upload new notes")) + '</a>'
          + '<a class="btn btn-soft" href="#/creator/set" style="margin:0 0 12px">' + esc(L("सेट बनाओ (पूरा सेमेस्टर)", "Make a set (full semester)")) + '</a>'
              + adminLink
              + '<div class="card"><h3>' + esc(L("बिक्री", "Sales")) + '</h3>' + sales + '</div>'
              + '<div class="card"><h3>' + esc(L("मेरे नोट्स", "My notes")) + '</h3>' + plist + '</div>');
          });
        }).catch(function(e){
          shell(ctx, whoBar(p) + '<div class="cr-note">' + esc(etext(e)) + '</div>');
        });
    });
  }

  /* ---------- upload ---------- */
  function stepsBar(n){
    return '<div class="cr-step"><span>' + n + '/3</span>'
      + '<i class="' + (n >= 1 ? "on" : "") + '"></i><i class="' + (n >= 2 ? "on" : "") + '"></i><i class="' + (n >= 3 ? "on" : "") + '"></i></div>';
  }
  function opt(list, val, ph){
    return '<option value="">' + esc(ph || L("चुनो", "Select")) + '</option>' + list.map(function(x){
      return '<option value="' + esc(x) + '"' + (x === val ? " selected" : "") + '>' + esc(x) + '</option>';
    }).join("");
  }
  /* [{v, label}] wali list ke liye */
  function opt2(list, val, ph){
    return '<option value="">' + esc(ph || L("चुनो", "Select")) + '</option>' + list.map(function(x){
      return '<option value="' + esc(x.v) + '"' + (x.v === val ? " selected" : "") + '>' + esc(x.label) + '</option>';
    }).join("");
  }
  function ED(){ return (window.TOPPER && window.TOPPER.edu) || null; }
  function lbl(v){ return (v && typeof v === "object") ? (E() ? (v.en || v.hi) : (v.hi || v.en)) : String(v == null ? "" : v); }
  function field(label, id, options, hint){
    return '<div class="cr-f"><label for="' + id + '">' + esc(label) + (hint ? '<span class="hint2">' + esc(hint) + '</span>' : '') + '</label>'
      + '<select class="cr-in" id="' + id + '">' + options + '</select></div>';
  }

  /* step 1 ka "kahan jayega" hissa — ek ke baad ek dropdown */
  function placeHtml(){
    var ed = ED();
    if (!ed) return "";
    var h = "";
    if (DRAFT.category === "school"){
      h += field(L("बोर्ड", "Board"), "cr-board", opt2(ed.boards().map(function(b){ return { v: b.id, label: lbl(b.name) }; }), DRAFT.board, L("बोर्ड चुनो", "Pick a board")));
      if (DRAFT.board){
        h += field(L("क्लास", "Class"), "cr-class", opt2(ed.classes(DRAFT.board).map(function(c){ return { v: c.id, label: lbl(c.label) }; }), DRAFT.klass, L("क्लास चुनो", "Pick a class")));
        if (DRAFT.klass){
          h += field(L("विषय", "Subject"), "cr-subject", opt(ed.subjects(DRAFT.board, DRAFT.klass), DRAFT.subject, L("विषय चुनो", "Pick a subject")));
        }
      }
    } else if (DRAFT.category === "grad"){
      h += field(L("university", "University"), "cr-uni", opt2(ed.unis().map(function(u){ return { v: u.id, label: lbl(u.name) }; }), DRAFT.uni, L("university चुनो", "Pick a university")));
      if (DRAFT.uni){
        h += field(L("कोर्स", "Course"), "cr-course", opt2(ed.courses(DRAFT.uni).map(function(c){ return { v: c.id, label: lbl(c.label) }; }), DRAFT.course, L("कोर्स चुनो", "Pick a course")));
        if (DRAFT.course){
          h += field(L("सेमेस्टर", "Semester"), "cr-sem", opt2(ed.sems(DRAFT.uni, DRAFT.course).map(function(n){
            return { v: String(n), label: ed.semName(n, E() ? "en" : "hi") };
          }), String(DRAFT.semester), L("सेमेस्टर चुनो", "Pick a semester")));
          if (DRAFT.semester){
            var plist = ed.papersFor(DRAFT.uni, DRAFT.course, DRAFT.semester);
            if (plist.length){
              h += field(L("पेपर", "Paper"), "cr-paper", opt2(plist.map(function(pp){ return { v: (pp.label && pp.label.en) || "", label: lbl(pp.label) }; }), DRAFT.paper, L("पेपर चुनो", "Pick a paper")));
            } else {
              h += '<div class="cr-f"><label for="cr-paper">' + esc(L("पेपर / विषय", "Paper / subject")) + '<span class="hint2">' + esc(L("नाम लिखो", "write the name")) + '</span></label>'
                + '<input class="cr-in" id="cr-paper" value="' + esc(DRAFT.paper) + '" placeholder="' + esc(L("जैसे: Business Laws", "e.g. Business Laws")) + '" autocomplete="off"></div>';
            }
          }
        }
      }
    } else {
      h += field(L("विषय", "Subject"), "cr-subject", opt(ed.fallbackSubjects(), DRAFT.subject, L("विषय चुनो", "Pick a subject")));
    }
    var hasSub = (DRAFT.category === "grad") ? !!DRAFT.paper : !!DRAFT.subject;
    if (hasSub){
      var units = [{ v: "", label: L("पूरा सब्जेक्ट (कोई unit नहीं)", "Whole subject (no unit)") }];
      for (var u = 1; u <= 10; u++) units.push({ v: String(u), label: "Unit " + u });
      h += field(L("Unit", "Unit"), "cr-unit", opt2(units, String(DRAFT.unit_no || ""), L("Unit चुनो", "Pick a unit")));
      if (DRAFT.unit_no){
        h += '<div class="cr-f"><label for="cr-unitname">' + esc(L("Unit का नाम", "Unit name")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
          + '<input class="cr-in" id="cr-unitname" value="' + esc(DRAFT.unit_name || "") + '" placeholder="' + esc(L("जैसे: माँग और आपूर्ति", "e.g. Demand and Supply")) + '" autocomplete="off"></div>';
      }
    }
    return h;
  }
  function bindPlace(){
    var on = function(id, fn){
      var el = document.getElementById(id);
      if (el) el.addEventListener("change", function(){ fn(el.value); repaintPlace(); });
    };
    on("cr-board", function(v){ DRAFT.board = v; DRAFT.klass = ""; DRAFT.subject = ""; });
    on("cr-class", function(v){ DRAFT.klass = v; DRAFT.subject = ""; });
    on("cr-subject", function(v){ DRAFT.subject = v; });
    on("cr-uni", function(v){ DRAFT.uni = v; DRAFT.course = ""; DRAFT.semester = ""; DRAFT.paper = ""; DRAFT.subject = ""; });
    on("cr-course", function(v){ DRAFT.course = v; DRAFT.semester = ""; DRAFT.paper = ""; DRAFT.subject = ""; });
    on("cr-sem", function(v){ DRAFT.semester = v; DRAFT.paper = ""; DRAFT.subject = ""; });
    on("cr-paper", function(v){ DRAFT.paper = v; DRAFT.subject = v; });
    on("cr-unit", function(v){ DRAFT.unit_no = v ? Number(v) : null; DRAFT.unit_name = v ? (DRAFT.unit_name || "") : ""; });
  }
  function repaintPlace(){
    var host = document.getElementById("cr-place");
    if (!host) return;
    host.innerHTML = placeHtml();
    bindPlace();
    var er = document.getElementById("e-place");
    if (er) er.textContent = "";
  }

  function form(ctx, step){
    C = ctx; css();
    DRAFT.step = step || 1;
    var body = "";
    if (DRAFT.step === 1){
      body = '<div class="cr-f"><label for="cr-title">' + esc(L("नोट्स का नाम (हिंदी)", "Notes name (Hindi)")) + ' *</label>'
        + '<input class="cr-in" id="cr-title" value="' + esc(DRAFT.title_hi) + '" placeholder="' + esc(L("जैसे: SSC CGL गणित — पूरा कोर्स", "e.g. SSC CGL Maths — full course")) + '" autocomplete="off"><div class="cr-err" id="e-title"></div></div>'
        + '<div class="cr-f"><label for="cr-titleen">' + esc(L("नाम (English)", "Name (English)")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
        + '<input class="cr-in" id="cr-titleen" value="' + esc(DRAFT.title_en) + '" placeholder="SSC CGL Maths — full course" autocomplete="off"></div>'
        + '<div class="cr-f"><label for="cr-cat">' + esc(L("किस तरफ़", "Where it goes")) + ' *</label><select class="cr-in" id="cr-cat">'
        + '<option value=""' + (DRAFT.category ? "" : " selected") + '>' + esc(L("चुनो", "Choose")) + '</option>'
        + CATS.map(function(x){ return '<option value="' + x[0] + '"' + (DRAFT.category === x[0] ? " selected" : "") + '>' + esc(E() ? x[2] : x[1]) + '</option>'; }).join("")
        + '</select></div>'
        + '<div id="cr-place">' + placeHtml() + '</div>'
        + '<div class="cr-err" id="e-place"></div>'
        + '<div class="cr-f"><label for="cr-pages">' + esc(L("कितने पन्ने", "Pages")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
        + '<input class="cr-in" id="cr-pages" type="number" inputmode="numeric" min="0" max="2000" value="' + esc(DRAFT.pages) + '"></div>'
        + '<div class="cr-f"><label for="cr-price">' + esc(L("दाम (₹)", "Price (₹)")) + '<span class="hint2">' + esc(L("0 = फ्री", "0 = free")) + '</span></label>'
        + '<input class="cr-in" id="cr-price" type="number" inputmode="numeric" min="0" max="2999" value="' + esc(DRAFT.price) + '"' + (DRAFT.is_sample ? ' disabled style="opacity:.5"' : '') + '><div class="cr-err" id="e-price"></div></div>'
        + ((ME && ME.role === "admin")
            ? '<div class="cr-f"><label style="display:flex;align-items:center;gap:10px;font-weight:700"><input type="checkbox" id="cr-sample" style="width:22px;height:22px;flex:0 0 22px"' + (DRAFT.is_sample ? ' checked' : '') + '> ' + esc(L("इसे सैंपल बनाओ (सब देख सकेंगे, फ्री)", "Make this a sample (everyone can see it, free)")) + '</label>'
              + '<div class="cr-note" style="margin:8px 0 0">' + esc(L("सैंपल हमेशा फ्री रहेगा और मार्केटप्लेस पर \"सैंपल\" लिखा दिखेगा।", "A sample is always free and shows a Sample tag on the marketplace.")) + '</div>'
              + '<div id="cr-smpnote" style="display:' + (DRAFT.is_sample ? 'block' : 'none') + ';margin:8px 0 0;font-weight:800;color:var(--accent)">' + esc(L("सैंपल — फ्री", "Sample — free")) + '</div></div>'
            : '');
      body += '<div class="cr-note" style="margin:14px 0 0">' + esc(L("नोट्स पब्लिश करने से पहले UPI ID / QR डालना होगा।", "You will need a UPI ID / QR before your notes can be published.")) + '</div>';
    } else if (DRAFT.step === 2){
      body = '<div class="cr-f"><label for="cr-file">' + esc(L("PDF फाइल", "PDF file")) + ' *</label>'
        + '<input class="cr-file" id="cr-file" type="file" accept="application/pdf">'
        + '<button type="button" class="cr-filebtn" data-for="cr-file">' + esc(L("PDF चुनो", "Choose PDF")) + '</button>'
        + '<div class="cr-fname" id="cr-file-name"></div><div class="cr-err" id="e-file"></div>'
        + '<div class="cr-note" style="margin:10px 0 0">' + esc(L("PDF सिर्फ़ खरीदने वाले को खुलेगी — 15 मिनट की लिंक से।", "The PDF opens only for buyers — through a 15-minute link.")) + '</div></div>'
        + '<div class="cr-f"><label for="cr-cover">' + esc(L("कवर तस्वीर", "Cover image")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
        + '<input class="cr-file" id="cr-cover" type="file" accept="image/png,image/jpeg,image/webp">'
        + '<button type="button" class="cr-filebtn" data-for="cr-cover">' + esc(L("कवर तस्वीर चुनो", "Choose cover image")) + '</button>'
        + '<div class="cr-fname" id="cr-cover-name"></div></div>';
    } else {
      body = '<div class="cr-f"><label for="cr-desc">' + esc(L("नोट्स के बारे में", "About the notes")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
        + '<textarea class="cr-in" id="cr-desc" rows="3" placeholder="' + esc(L("किस काम के हैं, किसके लिए हैं…", "What it covers, who it is for…")) + '">' + esc(DRAFT.desc) + '</textarea></div>'
        + '<div class="cr-f"><label for="cr-yt">' + esc(L("YouTube लिंक", "YouTube link")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
        + '<input class="cr-in" id="cr-yt" value="' + esc(DRAFT.yt) + '" placeholder="https://youtu.be/…" autocomplete="off" inputmode="url"><div class="cr-err" id="e-yt"></div></div>'
        + '<div class="cr-note">' + esc(L("पब्लिश करते ही नोट्स मार्केटप्लेस पर सबको दिखेगा।", "Publishing puts it on the marketplace for everyone.")) + '</div>'
        + '<div class="cr-note">' + esc(L("तुम्हारी कमाई का 15% ऐप का होता है, 85% तुम्हारा।", "15% of your earnings goes to the app, 85% is yours.")) + '</div>';
    }
    var nav = '<div class="cr-nav">'
      + (DRAFT.step > 1 ? '<button class="btn btn-soft" id="cr-back">' + esc(L("पीछे", "Back")) + '</button>' : '')
      + '<button class="btn btn-accent" id="cr-next">' + esc(DRAFT.step === 3 ? L("पब्लिश करो", "Publish") : L("आगे", "Next")) + '</button>'
      + '</div>';

    shell(ctx, '<h1 class="ptitle">' + esc(L("नया नोट्स", "New notes")) + '</h1>'
      + '<p class="cr-lead">' + esc(L("तीन छोटे कदम — नाम और दाम, फिर PDF, फिर पब्लिश।", "Three short steps — name and price, then PDF, then publish.")) + '</p>'
      + stepsBar(DRAFT.step)
      + '<div class="card">' + body + nav + '<div class="cr-err" id="e-main"></div></div>',
      [L("टीचर", "Teacher"), "#/creator"]);

    if (DRAFT.step === 1){
      bindPlace();
      var smpEl = document.getElementById("cr-sample");
      if (smpEl) smpEl.addEventListener("change", function(){
        DRAFT.is_sample = !!smpEl.checked;
        var pe = document.getElementById("cr-price");
        var note = document.getElementById("cr-smpnote");
        if (DRAFT.is_sample){
          if (pe && !pe.disabled) DRAFT._price = pe.value;
          DRAFT.price = "0";
          if (pe){ pe.value = "0"; pe.disabled = true; pe.style.opacity = ".5"; }
          if (note) note.style.display = "block";
        } else {
          if (pe){ pe.disabled = false; pe.style.opacity = "1"; pe.value = (DRAFT._price !== undefined ? DRAFT._price : "0"); DRAFT.price = pe.value; }
          if (note) note.style.display = "none";
        }
      });
      var catEl = document.getElementById("cr-cat");
      if (catEl) catEl.addEventListener("change", function(){
        keep();
        DRAFT.category = catEl.value;
        DRAFT.board = ""; DRAFT.klass = ""; DRAFT.subject = ""; DRAFT.uni = ""; DRAFT.course = ""; DRAFT.semester = ""; DRAFT.paper = "";
        repaintPlace();
      });
    }

    function keep(){
      var g = function(id){ var el = document.getElementById(id); return el ? el.value : undefined; };
      if (g("cr-title") !== undefined) DRAFT.title_hi = g("cr-title");
      if (g("cr-titleen") !== undefined) DRAFT.title_en = g("cr-titleen");
      if (g("cr-cat") !== undefined) DRAFT.category = g("cr-cat");
      if (g("cr-board") !== undefined) DRAFT.board = g("cr-board");
      if (g("cr-class") !== undefined) DRAFT.klass = g("cr-class");
      if (g("cr-subject") !== undefined) DRAFT.subject = g("cr-subject");
      if (g("cr-uni") !== undefined) DRAFT.uni = g("cr-uni");
      if (g("cr-course") !== undefined) DRAFT.course = g("cr-course");
      if (g("cr-sem") !== undefined) DRAFT.semester = g("cr-sem");
      if (g("cr-paper") !== undefined){ DRAFT.paper = (g("cr-paper") || "").trim(); if (DRAFT.paper) DRAFT.subject = DRAFT.paper; }
      if (g("cr-pages") !== undefined) DRAFT.pages = g("cr-pages");
      if (g("cr-price") !== undefined) DRAFT.price = g("cr-price");
      var smp = document.getElementById("cr-sample");
      if (smp){ DRAFT.is_sample = !!smp.checked; if (DRAFT.is_sample){ DRAFT.price = "0"; var pe = document.getElementById("cr-price"); if (pe) pe.value = "0"; } }
      if (g("cr-unitname") !== undefined) DRAFT.unit_name = g("cr-unitname");
      if (g("cr-desc") !== undefined) DRAFT.desc = g("cr-desc");
      if (g("cr-yt") !== undefined) DRAFT.yt = g("cr-yt");
      var f = document.getElementById("cr-file"); if (f && f.files && f.files[0]) DRAFT.pdf = f.files[0];
      var cv = document.getElementById("cr-cover"); if (cv && cv.files && cv.files[0]) DRAFT.cover = cv.files[0];
    }
    var back = document.getElementById("cr-back");
    if (back) back.addEventListener("click", function(){ keep(); form(ctx, DRAFT.step - 1); });

    ["cr-file", "cr-cover"].forEach(function(id){
      var inp = document.getElementById(id);
      var btn = document.querySelector('[data-for="' + id + '"]');
      var nm = document.getElementById(id + "-name");
      if (!inp || !btn) return;
      btn.addEventListener("click", function(){ inp.click(); });
      inp.addEventListener("change", function(){
        if (nm) nm.textContent = (inp.files && inp.files[0]) ? inp.files[0].name : "";
      });
    });

    document.getElementById("cr-next").addEventListener("click", function(){
      keep();
      if (DRAFT.step === 1){
        var okk = true;
        if ((DRAFT.title_hi || "").trim().length < 3){ document.getElementById("e-title").textContent = L("नाम लिखो (कम से कम 3 अक्षर)", "Write a name (at least 3 letters)"); okk = false; }
        var ep = document.getElementById("e-place");
        var need = function(cond, msg){ if (!cond){ if (ep) ep.textContent = msg; okk = false; return false; } return true; };
        need(!!DRAFT.category, L("किस तरफ़ चुनो", "Choose where it goes"));
        if (DRAFT.category === "school"){
          need(DRAFT.board, L("बोर्ड चुनो (जैसे बिहार बोर्ड)", "Pick a board (e.g. Bihar Board)"))
            && need(DRAFT.klass, L("क्लास चुनो", "Pick a class"))
            && need(DRAFT.subject, L("विषय चुनो", "Pick a subject"));
        } else if (DRAFT.category === "grad"){
          need(DRAFT.uni, L("university चुनो", "Pick a university"))
            && need(DRAFT.course, L("कोर्स चुनो", "Pick a course"))
            && need(DRAFT.semester, L("सेमेस्टर चुनो", "Pick a semester"))
            && need(DRAFT.paper, L("पेपर चुनो या नाम लिखो", "Pick a paper or write its name"));
        } else {
          need(DRAFT.subject, L("विषय चुनो", "Pick a subject"));
        }
        var pv = String(DRAFT.price || "").trim(), price = Number(pv);
        if (pv === "" || isNaN(price) || price < 0 || price > 2999){ document.getElementById("e-price").textContent = L("दाम 0 से 2999 के बीच", "Price between 0 and 2999"); okk = false; }
        if (!okk) return;
        DRAFT.price = price; form(ctx, 2); return;
      }
      if (DRAFT.step === 2){
        if (!DRAFT.pdf){ document.getElementById("e-file").textContent = L("PDF फाइल चुनो", "Pick the PDF file"); return; }
        if (!/\.pdf$/i.test(DRAFT.pdf.name || "") || (DRAFT.pdf.type && DRAFT.pdf.type !== "application/pdf")){
          document.getElementById("e-file").textContent = L("सिर्फ़ PDF फाइल चलेगी (JPG/PNG नहीं)", "Only a PDF file works (not JPG/PNG)"); return;
        }
        if (!DRAFT.pdf.size){ document.getElementById("e-file").textContent = L("यह फाइल खाली है (0 byte) — दूसरी चुनो", "This file is empty (0 bytes) — pick another"); return; }
        if (DRAFT.pdf.size > 50 * 1024 * 1024){ document.getElementById("e-file").textContent = L("PDF 50 MB से छोटी होनी चाहिए", "PDF must be under 50 MB"); return; }
        if (DRAFT.cover && DRAFT.cover.type && !/^image\/(png|jpeg|webp)$/.test(DRAFT.cover.type)){
          document.getElementById("e-file").textContent = L("कवर के लिए PNG/JPG/WebP तस्वीर चुनो", "Pick a PNG/JPG/WebP image for the cover"); return;
        }
        var note = document.getElementById("e-file");
        if (note && DRAFT.pdf.size > 10 * 1024 * 1024) note.textContent = L("PDF " + kb(DRAFT.pdf.size) + " है — पब्लिश करते वक्त हल्का करने की कोशिश होगी।", "PDF is " + kb(DRAFT.pdf.size) + " — we will try to make it lighter on publish.");
        form(ctx, 3); return;
      }
      var yt = (DRAFT.yt || "").trim();
      if (yt && !/^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{6,}/i.test(yt)){
        document.getElementById("e-yt").textContent = L("YouTube लिंक सही नहीं लग रहा", "That does not look like a YouTube link"); return;
      }
      publish(ctx);
    });
  }

  function kb(b){
    b = b || 0;
    if (b < 1024) return b + " B";
    return b >= 1048576 ? (Math.round(b / 1048576 * 10) / 10) + " MB" : Math.round(b / 1024) + " KB";
  }

  function newId(){
    return "n" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function newCode(){
    var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "";
    for (var i = 0; i < 6; i++) out += abc.charAt(Math.floor(Math.random() * abc.length));
    return out;
  }

  /* ---------- paisa kaise milega (UPI / QR) ---------- */
  function hasPayout(p){ return !!(p && ((p.upi_id || "").trim() || (p.payout_qr || "").trim())); }

  function payoutPage(ctx){
    C = ctx; css();
    me(true).then(function(p){
      if (!p){ login(ctx); return; }
      var upi = p.upi_id || "", qr = p.payout_qr || "";
      shell(ctx, '<h1 class="ptitle">' + esc(L("पैसा कैसे मिलेगा", "How you get paid")) + '</h1>'
        + '<p class="cr-lead">' + esc(L("खरीदार UPI से पैसे भेजता है। तुम्हारा हिस्सा यहाँ भेजा जाएगा — UPI ID या QR, एक देना ज़रूरी है।", "Buyers pay by UPI. Your share is sent here — give a UPI ID or a QR, one is required.")) + '</p>'
        + '<div class="card">'
        +   '<div class="cr-f"><label for="cr-upi">' + esc(L("UPI ID", "UPI ID")) + '<span class="hint2">' + esc(L("जैसे: naam@okaxis", "e.g. name@okaxis")) + '</span></label>'
        +   '<input class="cr-in" id="cr-upi" value="' + esc(upi) + '" placeholder="naam@bank" autocomplete="off" inputmode="email">'
        +   '<div class="cr-err" id="e-upi"></div></div>'
        +   '<div class="cr-f"><label>' + esc(L("या अपने QR का स्क्रीनशॉट", "Or a screenshot of your QR")) + '</label>'
        +   '<input class="cr-file" id="cr-qr" type="file" accept="image/png,image/jpeg,image/webp">'
        +   (qr ? '<div class="cr-hintline" style="text-align:left;margin:8px 0 0">' + esc(L("QR लगा हुआ है", "A QR is saved")) + '</div>' : '')
        +   '</div>'
        +   '<div class="cr-err" id="e-pay"></div>'
        +   '<button class="btn btn-accent" id="cr-savepay" style="margin-top:6px">' + esc(L("सेव करो", "Save")) + '</button>'
        + '</div>',
        [L("टीचर", "Seller"), "#/creator"]);
      document.getElementById("cr-savepay").addEventListener("click", function(){
        var btn = this;
        var u = ((document.getElementById("cr-upi") || {}).value || "").trim();
        var f = (document.getElementById("cr-qr") || {}).files || [];
        var file = f[0];
        var e1 = document.getElementById("e-upi"), e2 = document.getElementById("e-pay");
        if (u && !/^[\w.\-]{2,}@[a-zA-Z]{2,}$/.test(u)){ if (e1) e1.textContent = L("UPI ID सही नहीं लग रही (naam@bank)", "That UPI ID does not look right (name@bank)"); return; }
        if (!u && !file && !qr){ if (e2) e2.textContent = L("UPI ID या QR — एक देना ज़रूरी है", "Give a UPI ID or a QR — one is required"); return; }
        btn.disabled = true; btn.textContent = L("सेव हो रहा है…", "Saving…");
        var up = file
          ? SB().upload("payout-qr", p.id + "/qr." + (file.name.split(".").pop() || "png"), file)
              .then(function(){ return p.id + "/qr." + (file.name.split(".").pop() || "png"); })
          : Promise.resolve(qr);
        up.then(function(path){
          var patch = {};
          if (u !== upi) patch.upi_id = u;
          if (path && path !== qr) patch.payout_qr = path;
          if (!Object.keys(patch).length){ btn.disabled = false; btn.textContent = L("सेव करो", "Save"); return; }
          return SB().update("profiles", "id=eq." + encodeURIComponent(p.id), patch).then(function(){
            ME = null;
            shell(ctx, '<div class="cr-ok"><div class="ic">✓</div>'
              + '<b>' + esc(L("सेव हो गया", "Saved")) + '</b>'
              + '<span>' + esc(L("अब जब तुम्हारे नोट्स बिकेंगे, पैसा यहाँ भेजा जाएगा।", "When your notes sell, your share is sent here.")) + '</span>'
              + '<a class="btn btn-accent" href="#/creator">' + esc(L("डैशबोर्ड", "Dashboard")) + '</a></div>',
              [L("टीचर", "Seller"), "#/creator"]);
          });
        }).catch(function(e){
          btn.disabled = false; btn.textContent = L("सेव करो", "Save");
          if (e2) e2.textContent = etext(e);
        });
      });
    });
  }

  /* PDF ko halka karo: pdf-lib se dobara save (structure saaf hota hai).
     Quality waisi hi rehti hai — images dobara compress nahi hoti. */
  function shrink(file){
    var before = file.size;
    function fallback(){ return Promise.resolve({ blob: file, before: before, after: before, ok: false }); }
    if (!/pdf$/i.test(file.type || "") && !/\.pdf$/i.test(file.name || "")) return fallback();
    return new Promise(function(res){
      var done = false;
      function fin(v){ if (!done){ done = true; res(v); } }
      var t = setTimeout(function(){ fin({ blob: file, before: before, after: before, ok: false }); }, 12000);
      function go(){
        try {
          var PDFLib = window.PDFLib;
          if (!PDFLib) return fin({ blob: file, before: before, after: before, ok: false });
          file.arrayBuffer().then(function(buf){
            return PDFLib.PDFDocument.load(buf, { ignoreEncryption: true, updateMetadata: false });
          }).then(function(doc){
            return doc.save({ useObjectStreams: true, addDefaultPage: false });
          }).then(function(bytes){
            clearTimeout(t);
            var blob = new Blob([bytes], { type: "application/pdf" });
            if (blob.size >= before) fin({ blob: file, before: before, after: before, ok: false });
            else fin({ blob: new File([blob], file.name, { type: "application/pdf" }), before: before, after: blob.size, ok: true });
          }).catch(function(){ clearTimeout(t); fin({ blob: file, before: before, after: before, ok: false }); });
        } catch(e){ clearTimeout(t); fin({ blob: file, before: before, after: before, ok: false }); }
      }
      if (window.PDFLib) return go();
      var sc = document.createElement("script");
      sc.src = "https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/dist/pdf-lib.min.js";
      sc.onload = go;
      sc.onerror = function(){ clearTimeout(t); fin({ blob: file, before: before, after: before, ok: false }); };
      document.head.appendChild(sc);
    });
  }

  var SAVED = null;

  function publish(ctx){
    var btn = document.getElementById("cr-next");
    var em = document.getElementById("e-main");
    btn.disabled = true; btn.textContent = L("भेज रहे हैं…", "Uploading…");
    me().then(function(p){
      if (!p) throw new Error(L("पहले लॉगिन करो", "Log in first"));
      if (!hasPayout(p)){
        shell(ctx, '<h1 class="ptitle">' + esc(L("पहले पैसे का तरीका", "Payment details first")) + '</h1>'
          + '<div class="cr-note" style="border-color:var(--accent)">' + esc(L("पैसा भेजने के लिए UPI ID या QR चाहिए। बिना इसके नोट्स पब्लिश नहीं होगा।", "We need a UPI ID or QR to pay you. Notes cannot be published without it.")) + '</div>'
          + '<a class="btn btn-accent" href="#/creator/payout">' + esc(L("UPI / QR डालो", "Add UPI / QR")) + '</a>',
          [L("टीचर", "Seller"), "#/creator"]);
        throw new Error("__payout__");
      }
      var uid = p.id, id = newId(), code = newCode();
      var pdfPath = id + "/notes.pdf";
      var coverPath = "";
      var isFree = Number(DRAFT.price) === 0 || !!DRAFT.is_sample;
      /* pehle draft row (storage policy product row dekhti hai), phir file, phir live */
      return SB().insert("products", {
        id: id,
        teacher_id: uid,
        teacher_name: p.naam || "",
        title_hi: DRAFT.title_hi.trim(),
        title_en: (DRAFT.title_en || "").trim(),
        subject: DRAFT.subject,
        category: DRAFT.category,
        board: DRAFT.category === "school" ? DRAFT.board : "",
        class_level: DRAFT.category === "school" ? DRAFT.klass : "",
        university: DRAFT.category === "grad" ? DRAFT.uni : "",
        course: DRAFT.category === "grad" ? DRAFT.course : "",
        semester: DRAFT.category === "grad" ? String(DRAFT.semester || "") : "",
        paper: DRAFT.category === "grad" ? DRAFT.paper : "",
        unit_no: DRAFT.unit_no || null,
        unit_name: (DRAFT.unit_name || "").trim(),
        pages: Number(DRAFT.pages) || 0,
        price: isFree ? 0 : Number(DRAFT.price),
        is_free: isFree,
        is_sample: (!!DRAFT.is_sample && !!(ME && ME.role === "admin")),
        status: "draft",
        medium: cEn() ? "en" : "hi",
        pdf_path: "",
        cover_path: "",
        unlock_code: code,
        desc_hi: (DRAFT.desc || "").trim(),
        yt: DRAFT.yt || ""
      }).then(function(){
        var upPdf = shrink(DRAFT.pdf).then(function(r){
          SAVED = r;
          return SB().upload("notes-pdf", pdfPath, r.blob);
        });
        var upCover = DRAFT.cover
          ? SB().upload("covers", uid + "/" + id + "." + (DRAFT.cover.name.split(".").pop() || "png"), DRAFT.cover)
            .then(function(){ coverPath = uid + "/" + id + "." + (DRAFT.cover.name.split(".").pop() || "png"); })
            .catch(function(){ coverPath = ""; })
          : Promise.resolve();
        return Promise.all([upPdf, upCover]);
      }).then(function(){
        return SB().update("products", "id=eq." + encodeURIComponent(id), {
          pdf_path: pdfPath, cover_path: coverPath, status: "live"
        });
      }).then(function(){
        DRAFT = fresh();
        if (window.SHOP) window.SHOP.reset();
        shell(ctx, '<div class="cr-ok"><div class="ic">✓</div>'
          + '<b>' + esc(L("नोट्स लाइव हो गया", "Your notes are live")) + '</b>'
          + '<span>' + esc(L("मार्केटप्लेस पर सबको दिख रहा है। खरीदने वाले को यह unlock code दो (या यहीं से भेजो):", "It is on the marketplace now. Give the buyer this unlock code:")) + '</span>'
          + '<div class="cr-code">' + esc(code) + '</div>'
          + '<div class="cr-hintline">' + esc(L("फाइल जुड़ गई।", "File attached.")) + '</div>'
          + '<div style="height:6px"></div>'
          + '<a class="btn btn-accent" href="#/creator">' + esc(L("डैशबोर्ड देखो", "See dashboard")) + '</a>'
          + '<div style="height:10px"></div>'
          + '<a class="btn btn-soft" href="#/creator/new">' + esc(L("एक और जोड़ो", "Add another")) + '</a></div>',
          [L("टीचर", "Teacher"), "#/creator"]);
        window.scrollTo(0, 0);
      });
    }).catch(function(e){
      if (e && e.message === "__payout__") return;
      btn.disabled = false; btn.textContent = L("पब्लिश करो", "Publish");
      if (em) em.textContent = etext(e);
    });
  }

  function route(){ if (window.__route) window.__route(); }


  var SETD = { title_hi: "", title_en: "", price: "", items: {} };

  function rs(n){ return "\u20b9" + n; }

  function setPage(ctx){
    me().then(function(p){
      if (!p) return login(ctx);
      window.__CRME = p;
      var head = '<h1 class="ptitle">' + esc(L("सेट बनाओ", "Make a set")) + '</h1>'
        + '<div class="cr-note">' + esc(L("अपने लाइव नोट्स में से चुनो — एक सेट में जितने चाहो नोट डाल सकते हो। खरीदने वाले को एक ही unlock code मिलेगा।", "Pick from your live notes — a set can hold as many as you like. The buyer gets one unlock code for all of them.")) + '</div>'
        + '<div class="cr-note">' + esc(L("तुम्हारी कमाई का 15% ऐप का होता है, 85% तुम्हारा।", "15% of your earnings goes to the app, 85% is yours.")) + '</div>'
        + (hasPayout(p) ? '' : '<div class="cr-note" style="border-color:var(--accent)">' + esc(L("सेट पब्लिश करने से पहले UPI ID / QR डालना होगा।", "You will need a UPI ID / QR before publishing a set.")) + '</div>');
      SB().select("products", "select=id,title_hi,title_en,price,is_free,pages&teacher_id=eq." + encodeURIComponent(p.id) + "&status=eq.live&order=created_at.desc&limit=100").then(function(rows){
        rows = rows || [];
        if (!rows.length){
          shell(ctx, head + '<div class="card">' + esc(L("अभी कोई लाइव नोट नहीं है। पहले एक नोट पब्लिश करो, फिर उसे सेट में डाल सकते हो।", "No live notes yet. Publish a note first, then you can put it in a set.")) + '</div>'
            + '<a class="btn btn-accent" href="#/creator/new">' + esc(L("नया नोट अपलोड करो", "Upload a new note")) + '</a>',
            [L("टीचर", "Seller"), "#/creator"]);
          return;
        }
        var list = rows.map(function(r){
          var pr = r.is_free ? 0 : Number(r.price || 0);
          return '<label class="cr-setrow"><input type="checkbox" class="cr-setck" value="' + esc(r.id) + '" data-price="' + pr + '">'
            + '<span class="cr-setname">' + esc(r.title_hi || r.title_en || r.id) + '</span>'
            + '<span class="cr-setpr">' + (pr ? rs(pr) : L("फ्री", "Free")) + '</span></label>';
        }).join("");
        shell(ctx, head
          + '<div class="cr-f"><label>' + esc(L("कौन से नोट्स सेट में डालने हैं", "Which notes go in the set")) + ' *</label>'
          + '<div class="card" style="padding:4px 14px">' + list + '</div><div class="cr-err" id="e-setitems"></div></div>'
          + '<div class="cr-f"><label for="cr-setname">' + esc(L("सेट का नाम (हिंदी)", "Set name (Hindi)")) + ' *</label>'
          + '<input class="cr-in" id="cr-setname" placeholder="' + esc(L("जैसे: सेम 1 — पूरा सेट", "e.g. Sem 1 — full set")) + '"><div class="cr-err" id="e-setname"></div></div>'
          + '<div class="cr-f"><label for="cr-setnameen">' + esc(L("नाम (English)", "Name (English)")) + '<span class="hint2">' + esc(L("वैकल्पिक", "optional")) + '</span></label>'
          + '<input class="cr-in" id="cr-setnameen" placeholder="Sem 1 — full set"></div>'
          + '<div class="cr-f"><label for="cr-setprice">' + esc(L("सेट का दाम (₹)", "Set price (₹)")) + ' *</label>'
          + '<input class="cr-in" id="cr-setprice" type="number" inputmode="numeric" min="0" max="4999">'
          + '<div class="cr-note" id="cr-setcalc" style="margin:10px 0 0">' + esc(L("नोट्स चुनो — यहाँ दिखेगा कि अलग-अलग बेचने पर कितना बनता।", "Pick notes — it will show what they add up to separately.")) + '</div>'
          + '<div class="cr-err" id="e-setprice"></div></div>'
          + '<button class="btn btn-accent" id="cr-setgo">' + esc(L("सेट पब्लिश करो", "Publish set")) + '</button>'
          + '<div class="cr-err" id="e-setmain"></div>',
          [L("टीचर", "Seller"), "#/creator"]);

        function calc(){
          var sum = 0, n = 0;
          [].slice.call(document.querySelectorAll(".cr-setck")).forEach(function(c){
            if (c.checked){ sum += Number(c.getAttribute("data-price") || 0); n++; }
          });
          var pr = Number(document.getElementById("cr-setprice").value || 0);
          var el = document.getElementById("cr-setcalc");
          if (!n){ el.textContent = L("नोट्स चुनो — यहाँ दिखेगा कि अलग-अलग बेचने पर कितना बनता।", "Pick notes — it will show what they add up to separately."); return; }
          var prTxt = pr > 0 ? rs(pr) : L("फ्री", "Free");
          el.textContent = L("अलग-अलग बेचने पर " + rs(sum) + " · सेट में " + prTxt + " (" + n + " नोट)", "Separately " + rs(sum) + " · in the set " + prTxt + " (" + n + " notes)");
        }
        document.querySelectorAll(".cr-setck").forEach(function(c){ c.addEventListener("change", calc); });
        document.getElementById("cr-setprice").addEventListener("input", calc);

        document.getElementById("cr-setgo").addEventListener("click", function(){
          var btn = this;
          var ids = [].slice.call(document.querySelectorAll(".cr-setck")).filter(function(c){ return c.checked; }).map(function(c){ return c.value; });
          var nm = (document.getElementById("cr-setname").value || "").trim();
          var pr = String(document.getElementById("cr-setprice").value || "").trim();
          var e1 = document.getElementById("e-setitems"), e2 = document.getElementById("e-setname"), e3 = document.getElementById("e-setprice"), e4 = document.getElementById("e-setmain");
          e1.textContent = ""; e2.textContent = ""; e3.textContent = ""; e4.textContent = "";
          var ok = true;
          if (!ids.length){ e1.textContent = L("कम से कम एक नोट चुनो", "Pick at least one note"); ok = false; }
          if (nm.length < 3){ e2.textContent = L("नाम लिखो (कम से कम 3 अक्षर)", "Write a name (at least 3 letters)"); ok = false; }
          var pnum = Number(pr);
          if (pr === "" || isNaN(pnum) || pnum < 0 || pnum > 4999){ e3.textContent = L("दाम 0 से 4999 के बीच", "Price between 0 and 4999"); ok = false; }
          if (!ok) return;
          if (!hasPayout(window.__CRME)){ e4.textContent = L("पहले UPI / QR डालो", "Add UPI / QR first"); return; }
          btn.disabled = true; btn.textContent = L("पब्लिश हो रहा है…", "Publishing…");
          var id = "set" + Date.now().toString(36);
          var code = newCode();
          SB().insert("bundles", {
            id: id,
            teacher_id: window.__CRME.id,
            teacher_name: window.__CRME.naam || "",
            title_hi: nm,
            title_en: (document.getElementById("cr-setnameen").value || "").trim(),
            price: pnum,
            is_free: pnum === 0,
            status: "live",
            unlock_code: code,
            category: "set"
          }).then(function(){
            var rows = ids.map(function(pid, i){ return { bundle_id: id, product_id: pid, position: i }; });
            return SB().insert("bundle_items", rows);
          }).then(function(){
            shell(ctx, '<h1 class="ptitle">' + esc(L("सेट लाइव हो गया", "Set is live")) + '</h1>'
              + '<div class="cr-note">' + esc(L("खरीदने वाले को यह unlock code देगा — एक ही code पूरे सेट को खोलेगा:", "Give the buyer this unlock code — one code opens the whole set:")) + '</div>'
              + '<div class="card" style="text-align:center"><div style="font-size:26px;font-weight:900;letter-spacing:2px">' + esc(code) + '</div></div>'
              + '<a class="btn btn-accent" href="#/explore">' + esc(L("मार्केटप्लेस देखो", "See marketplace")) + '</a>',
              [L("टीचर", "Seller"), "#/creator"]);
          }).catch(function(e){
            btn.disabled = false; btn.textContent = L("सेट पब्लिश करो", "Publish set");
            e4.textContent = etext(e);
          });
        });
      }).catch(function(e){
        shell(ctx, '<h1 class="ptitle">' + esc(L("सेट बनाओ", "Make a set")) + '</h1><div class="cr-note">' + esc(etext(e)) + '</div>', [L("टीचर", "Seller"), "#/creator"]);
      });
    });
  }

  function handle(p, ctx){
    if (p[0] !== "creator") return false;
    C = ctx;
    if (!SB() || !SB().signedIn()){ login(ctx); return true; }
    if (p[1] === "payout"){ payoutPage(ctx); return true; }
    if (p[1] === "set"){ setPage(ctx); return true; }
    if (p[1] === "new"){
      var st = Number(p[2]);
      me().then(function(){ form(ctx, (st >= 1 && st <= 3) ? st : 1); }).catch(function(){ form(ctx, (st >= 1 && st <= 3) ? st : 1); });
      return true;
    }
    dash(ctx);
    return true;
  }

  document.addEventListener("click", function(e){
    var out = e.target.closest ? e.target.closest("[data-cr-out]") : null;
    if (out){
      SB().signOut().then(function(){ ME = null; if (window.SHOP) window.SHOP.reset(); route(); });
      return;
    }
    var wb = e.target.closest ? e.target.closest("#cr-wd") : null;
    if (wb){
      var box = document.getElementById("cr-wd-box");
      if (!box || box.getAttribute("data-open") === "1") return;
      box.setAttribute("data-open", "1");
      me(true).then(function(p){
        box.innerHTML = '<div class="sh-f"><label>' + esc(L("कितना निकालना है (₹)", "How much (₹)")) + '</label>'
          + '<input class="sh-in" id="cr-wd-amt" type="number" min="500" step="1" placeholder="500"></div>'
          + '<div class="sh-f"><label>' + esc(L("UPI ID (यहाँ पैसे भेजे जाएंगे)", "UPI ID (money is sent here)")) + '</label>'
          + '<input class="sh-in" id="cr-wd-upi" value="' + esc((p && p.upi_id) || "") + '" placeholder="tumhara@upi"></div>'
          + '<button class="btn btn-accent" id="cr-wd-go">' + esc(L("रिक्वेस्ट भेजो", "Send request")) + '</button>';
        box.querySelector("#cr-wd-go").addEventListener("click", function(){
          var amt = Number((box.querySelector("#cr-wd-amt").value || "").trim());
          var upi = (box.querySelector("#cr-wd-upi").value || "").trim();
          var er = document.getElementById("cr-wd-e");
          if (!amt || amt < 500){ if (er) er.textContent = L("कम से कम ₹500", "Minimum ₹500"); return; }
          if (!upi || upi.indexOf("@") < 0){ if (er) er.textContent = L("UPI ID ठीक से डालो", "Enter a proper UPI ID"); return; }
          this.disabled = true;
          SB().rpc("request_withdraw", { p_amount: amt, p_upi: upi }).then(function(){
            box.removeAttribute("data-open");
            routeAgain();
          }).catch(function(err){
            this.disabled = false;
            if (er) er.textContent = etext(err);
          });
        });
      });
      return;
    }
  });

  window.CREATOR = { handle: handle };
})();
