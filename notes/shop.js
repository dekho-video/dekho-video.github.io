/* =====================================================================
   Topper Notes — Shop (Supabase wala asli bazaar)
   Yahan: login, product list cloud se, kharidna (UPI QR + unlock code),
   meri library, aur admin panel.
   Bina login: sab dekh sakte ho. Login sirf kharidne ke waqt.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var S = { items: null, loading: false, err: "", ctx: null, prof: null, busy: false };
  var COMMISSION = 15;  /* 15% app ka, 85% teacher ka */

  function SB(){ return window.SB; }
  function ready(){ return !!(SB() && SB().ready()); }
  function E(){ return !!(S.ctx && S.ctx.lang === "en"); }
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
  function esc(s){ return (S.ctx ? S.ctx.esc : function(x){ return String(x); })(String(s == null ? "" : s)); }
  function money(n){ return "₹" + n; }
  function D(){ return (S.ctx && S.ctx.D) || window.TOPPER || {}; }
  function placeText(p){
    var ed = window.TOPPER && window.TOPPER.edu;
    if (ed && ed.place) return ed.place(p, E() ? "en" : "hi");
    return (p && p.subject) || "";
  }

  function css(){
    if (document.getElementById("sh-css")) return;
    var st = document.createElement("style");
    st.id = "sh-css";
    st.textContent = [
      ".sh-lead{font-size:13px;color:var(--muted);line-height:1.6;margin:0 0 14px}",
      ".sh-f{margin:0 0 13px}",
      ".sh-f label{display:block;font-size:12.5px;font-weight:800;margin:0 0 7px}",
      ".sh-in{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:14.5px;outline:none}",
      ".sh-in:focus{border-color:var(--accent)}",
      ".sh-in.bad{border-color:var(--bad)}",
      ".sh-err{font-size:11.5px;color:var(--bad);margin:6px 0 0;line-height:1.5}",
      ".sh-ok{font-size:11.5px;color:var(--accent);margin:6px 0 0;line-height:1.5}",
      ".sh-note{background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:10px 12px;font-size:11.5px;line-height:1.55;margin:0 0 14px}",
      ".sh-warn{background:#fff4e5;border:1px solid #f0c48a;color:#7a4a00;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:800;line-height:1.55;margin:0 0 8px}",
      ".sh-warn2{font-size:11.5px;color:var(--muted);margin:0 0 14px;padding:0 2px}",
      ".sh-warn2 a{color:var(--accent);font-weight:800;text-decoration:none}",
      ".sh-tabs{display:flex;gap:7px;margin:0 0 14px}",
      ".sh-tab{flex:1;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:11px;padding:10px;font:inherit;font-size:12.5px;font-weight:800;min-height:44px}",
      ".sh-tab.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}",
      ".sh-sum{display:flex;align-items:center;gap:11px;padding:12px 0;border-bottom:1px solid var(--line);margin:0 0 12px}",
      ".sh-sum .ic{flex:0 0 42px;width:42px;height:42px;border-radius:13px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".sh-sum .t{font-size:13.5px;font-weight:700;line-height:1.35}",
      ".sh-sum .s{font-size:11.5px;color:var(--muted);margin-top:2px}",
      ".sh-sum .p{margin-left:auto;font-size:15px;font-weight:800;white-space:nowrap}",
      ".sh-code{width:100%;box-sizing:border-box;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:16px;font-weight:800;letter-spacing:2px;text-align:center;text-transform:uppercase;outline:none}",
      ".sh-code:focus{border-color:var(--accent)}",
      ".sh-row{display:flex;gap:8px;margin:10px 0 0}",
      ".sh-row .btn{flex:1}",
      ".sh-big{text-align:center;padding:24px 8px 6px}",
      ".sh-big .ic{width:56px;height:56px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:24px}",
      ".sh-big b{display:block;font-size:16px;margin-bottom:6px}",
      ".sh-big span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".sh-adm{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 14px}",
      ".sh-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;box-shadow:var(--sh-s)}",
      ".sh-kpi .v{font-size:18px;font-weight:800;letter-spacing:-.3px}",
      ".sh-kpi .k{font-size:10.5px;color:var(--muted);font-weight:700;margin-top:4px;line-height:1.3}",
      ".sh-li{display:flex;align-items:center;gap:9px;padding:10px 0;border-bottom:1px solid var(--line)}",
      ".sh-li:last-child{border-bottom:0}",
      ".sh-li .m{flex:1;min-width:0}",
      ".sh-li .l1{font-size:13px;font-weight:700;line-height:1.35;overflow:hidden;text-overflow:ellipsis}",
      ".sh-li .l2{font-size:11px;color:var(--muted);margin-top:2px}",
      ".sh-mini{border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:9px;padding:7px 10px;font:inherit;font-size:11px;font-weight:800;white-space:nowrap}",
      ".sh-mini.on{background:var(--soft);color:var(--accent);border-color:var(--soft-line)}",
      ".sh-sec{margin:18px 0 0}",
      ".sh-secT{font-size:12px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--muted);margin:0 0 8px}",
      ".sh-empty{font-size:12.5px;color:var(--muted);line-height:1.6;padding:6px 0 10px}",
      ".sh-who{display:flex;align-items:center;gap:10px;margin:0 0 14px}",
      ".sh-av{width:38px;height:38px;border-radius:12px;background:var(--accent);color:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px}",
      ".sh-who .n{font-size:13.5px;font-weight:800}",
      ".sh-who .e{font-size:11px;color:var(--muted);margin-top:1px}",
      ".sh-out{margin-left:auto;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:11px;padding:8px 11px;font:inherit;font-size:11.5px;font-weight:800}",
      ".sh-cover{width:100%;border-radius:14px;border:1px solid var(--line);margin:0 0 12px;display:block;max-height:220px;object-fit:cover}",
      "#sh-sheet{position:fixed;inset:0;z-index:220;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:16px}",
      "#sh-sheet .sh-sheet-in{width:100%;max-width:420px;background:var(--card);color:var(--ink);border:1px solid var(--line);border-radius:18px;padding:18px}",
      ".sh-pill{display:inline-block;font-size:9.5px;font-weight:800;border-radius:999px;padding:2px 8px;margin-left:6px;background:var(--soft);color:var(--accent);border:1px solid var(--soft-line)}",
      ".sh-forgot{display:inline-block;font-size:12px;font-weight:800;color:var(--accent);text-decoration:none;margin:12px 0 0}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------- data ---------- */
  function mapProduct(r){
    return {
      id: r.id,
      cat: String(r.category || "all").toLowerCase(),
      category: r.category || "",
      subject: r.subject || "",
      exam: r.subject || "",
      board: r.board || "",
      class_level: r.class_level || "",
      university: r.university || "",
      course: r.course || "",
      semester: r.semester || "",
      paper: r.paper || "",
      t: { hi: r.title_hi || r.title_en || "", en: r.title_en || r.title_hi || "" },
      teacher: r.teacher_name || "",
      price: r.is_free ? 0 : (r.price || 0),
      pages: r.pages || 0,
      free: !!r.is_free,
      medium: r.medium || "hi",
      cover: r.cover_path ? SB().publicUrl("covers", r.cover_path) : "",
      isSample: !!(r.is_sample),
      samplePath: r.sample_path || (r.is_sample ? (r.pdf_path || "") : ""),
      raw: r
    };
  }

  function load(force){
    if (!ready()) return Promise.resolve([]);
    if (S.items && !force) return Promise.resolve(S.items);
    if (S.loading) return S.loading;
    S.loading = SB().select("products_pub", "select=*&order=created_at.desc&limit=100")
      .then(function(rows){ S.items = (rows || []).map(mapProduct); S.loading = false; return S.items; })
      .catch(function(e){ S.loading = false; S.err = e.message || ""; return S.items || []; });
    return S.loading;
  }

  function find(id){
    var list = S.items || [];
    for (var i = 0; i < list.length; i++) if (String(list[i].id) === String(id)) return list[i];
    return null;
  }

  function getOne(id){
    var p = find(id);
    if (p) return Promise.resolve(p);
    if (!ready()) return Promise.resolve(null);
    function pubOne(){
      return SB().select("products_pub", "select=*&id=eq." + encodeURIComponent(id)).then(function(r2){
        return r2 && r2[0] ? mapProduct(r2[0]) : null;
      }).catch(function(){ return null; });
    }
    return SB().select("products", "select=*&id=eq." + encodeURIComponent(id)).then(function(rows){
      if (rows && rows[0]) return mapProduct(rows[0]);
      return pubOne();
    }).catch(function(){ return pubOne(); });
  }

  /* ---------- session ---------- */
  function prof(force){
    if (!SB() || !SB().signedIn()) return Promise.resolve(null);
    if (S.prof && !force) return Promise.resolve(S.prof);
    return SB().profile().then(function(p){ S.prof = p; return p; }).catch(function(){ return null; });
  }
  function reset(){ S.prof = null; }

  /* ---------- login / signup card ---------- */
  var MODE = "in";

  function authCard(ctx, after){
    S.ctx = ctx; css();
    var html = '<div class="card">'
      + '<div class="sh-tabs">'
      +   '<button class="sh-tab' + (MODE === "in" ? " on" : "") + '" data-sh-mode="in">' + esc(L("मेरा अकाउंट है", "I have an account")) + '</button>'
      +   '<button class="sh-tab' + (MODE === "up" ? " on" : "") + '" data-sh-mode="up">' + esc(L("नया अकाउंट", "New account")) + '</button>'
      + '</div>'
      + (MODE === "up"
          ? '<div class="sh-f"><label for="sh-name">' + esc(L("तुम्हारा नाम", "Your name")) + '</label>'
            + '<input class="sh-in" id="sh-name" autocomplete="name" placeholder="' + esc(L("जैसे: राहुल कुमार", "e.g. Rahul Kumar")) + '"></div>'
          : '')
      + '<div class="sh-f"><label for="sh-email">' + esc(L("ईमेल", "Email")) + '</label>'
      + '<input class="sh-in" id="sh-email" type="email" inputmode="email" autocomplete="email" placeholder="you@email.com"></div>'
      + '<div class="sh-f"><label for="sh-pass">' + esc(L("पासवर्ड", "Password")) + '</label>'
      + '<input class="sh-in" id="sh-pass" type="password" autocomplete="' + (MODE === "up" ? "new-password" : "current-password") + '" placeholder="••••••••"></div>'
      + '<div class="sh-err" id="sh-err"></div>'
      + '<button class="btn btn-accent" id="sh-go" style="margin-top:12px">'
      +   esc(MODE === "up" ? L("अकाउंट बनाओ", "Create account") : L("लॉगिन करो", "Log in"))
      + '</button>'
      + (MODE === "in"
          ? '<a class="sh-forgot" href="#/forgot">' + esc(L("पासवर्ड भूल गए?", "Forgot password?")) + '</a>'
          : '')
      + '<div class="sh-note" style="margin:14px 0 40px">'
      +   esc(L("अकाउंट सिर्फ़ इसलिए चाहिए ताकि खरीदारी का रिकॉर्ड रहे और खरीदी PDF तुम्हारे नाम पर खुले। बाकी सब कुछ बिना लॉगिन दिखता है।",
              "The account is only so your purchase is recorded and the PDF opens for you. Everything else works without login."))
      + '</div></div>';
    return html;
  }

  function bindAuth(ctx, after){
    var tabs = document.querySelectorAll("[data-sh-mode]");
    for (var i = 0; i < tabs.length; i++){
      tabs[i].addEventListener("click", function(e){
        MODE = e.currentTarget.getAttribute("data-sh-mode");
        after();
      });
    }
    var go = document.getElementById("sh-go");
    if (!go) return;
    if (window.EMAIL && window.EMAIL.wire){
      window.EMAIL.wire(document.getElementById("sh-email"), { err: document.getElementById("sh-err"), btn: go });
    }
    go.addEventListener("click", function(){
      var email = (document.getElementById("sh-email") || {}).value || "";
      var pass = (document.getElementById("sh-pass") || {}).value || "";
      var nameEl = document.getElementById("sh-name");
      var name = nameEl ? nameEl.value : "";
      var err = document.getElementById("sh-err");
      email = email.trim(); pass = pass; name = (name || "").trim();
      function bad(m){ if (err) err.textContent = m; }
      if (window.EMAIL){
        var em = window.EMAIL.check(email);
        if (!em.ok){ return bad(em.error + (em.suggest ? " " + em.suggest : "")); }
        email = em.value;
      } else if (!/^\S+@\S+\.\S+$/.test(email)) return bad(L("ईमेल सही नहीं लग रहा", "That email does not look right"));
      if (pass.length < 6) return bad(L("पासवर्ड कम से कम 6 अक्षर", "Password needs at least 6 characters"));
      if (MODE === "up" && name.length < 2) return bad(L("अपना नाम लिखो", "Write your name"));
      if (!ready()) return bad(L("अभी ऑनलाइन हिस्सा बंद है", "The online part is off right now"));
      bad(""); go.disabled = true;
      go.textContent = L("रुको…", "Wait…");
      var pr = MODE === "up"
        ? SB().signUp(email, pass, { naam: name })
        : SB().signIn(email, pass);
      pr.then(function(){
        reset();
        return prof(true);
      }).then(function(){ after(); })
        .catch(function(e){
          go.disabled = false;
          go.textContent = MODE === "up" ? L("अकाउंट बनाओ", "Create account") : L("लॉगिन करो", "Log in");
          var m = (e && e.message) || "";
          if (/already registered|already exists/i.test(m)) m = L("यह ईमेल पहले से है — लॉगिन करो", "This email is already registered — log in");
          else if (/invalid login|Invalid login credentials/i.test(m)) m = L("ईमेल या पासवर्ड गलत है", "Email or password is wrong");
          else if (/Password should be/i.test(m)) m = L("पासवर्ड कम से कम 6 अक्षर", "Password needs at least 6 characters");
          bad(m || L("कुछ गड़बड़ हुई — फिर कोशिश करो", "Something went wrong — try again"));
        });
    });
  }

  function whoBar(p){
    var nm = (p && p.naam) ? p.naam : L("तुम", "You");
    var em = (SB().user() || {}).email || "";
    return '<div class="sh-who"><div class="sh-av">' + esc(nm.trim().slice(0, 1).toUpperCase() || "T") + '</div>'
      + '<div><div class="n">' + esc(nm) + '</div><div class="e">' + esc(em) + '</div></div>'
      + '<button class="sh-out" data-sh-out="1">' + esc(L("लॉगआउट", "Log out")) + '</button></div>';
  }

  /* ---------- UPI QR ---------- */
  function upiLink(amount, note, vpa){
    var d = D();
    return "upi://pay?pa=" + encodeURIComponent(vpa || d.upiVpa || "")
      + "&pn=" + encodeURIComponent(d.payee || "Topper Notes")
      + "&am=" + amount + "&cu=INR&tn=" + encodeURIComponent(note);
  }
  function qrHtml(amount, note, vpa){
    var d = D();
    if (!((vpa || d.upiVpa || "")).trim()) return "";
    try {
      if (window.qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) {
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      }
      var q = qrcode(0, "M");
      q.addData(upiLink(amount, note, vpa));
      q.make();
      return '<div class="qrbox">' + q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) + '</div>';
    } catch(e){ return ""; }
  }

  /* ---------- buy page ---------- */
  function page(ctx, inner, crumb){
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-bottom:130px">'
      +   '<a class="crumb" href="' + (crumb ? crumb[1] : "#/explore") + '">' + ctx.I.back + ' ' + esc(crumb ? crumb[0] : ctx.t("market")) + '</a>'
      +   inner
      + '</div>' + ctx.foot() + ctx.tabs("market");
  }

  function sumRow(p){
    var title = E() ? (p.t.en || p.t.hi) : (p.t.hi || p.t.en);
    return '<div class="sh-sum"><div class="ic">' + (S.ctx.I.doc || "") + '</div>'
      + '<div><div class="t">' + esc(title) + '</div>'
      + '<div class="s">' + esc([placeText(p), p.pages ? p.pages + " " + L("पन्ने", "pages") : ""].filter(Boolean).join(" · ")) + '</div></div>'
      + '<div class="p">' + (p.free ? esc(L("फ्री", "Free")) : money(p.price)) + '</div></div>';
  }

  function buyPage(ctx, id){
    S.ctx = ctx; css();
    function render(){
      getOne(id).then(function(p){
        if (!p){
          page(ctx, '<h1 class="ptitle">' + esc(L("यह नोट नहीं मिला", "Note not found")) + '</h1>'
            + '<p class="sh-lead">' + esc(L("मार्केटप्लेस पर वापस जाओ।", "Go back to the marketplace.")) + '</p>');
          return;
        }
        if (p.isSample){ payUI(ctx, p, null); return; }
        if (!SB() || !SB().ready() || !SB().signedIn()){
          page(ctx, '<h1 class="ptitle">' + esc(L("लॉगिन करो", "Log in")) + '</h1>'
            + '<p class="sh-lead">' + esc(L("खरीदने से पहले एक छोटा अकाउंट। इससे तुम्हारी खरीदी PDF तुम्हारे नाम पर रहेगी।", "A small account before you buy. It keeps your PDF tied to you.")) + '</p>'
            + sumRow(p)
            + authCard(ctx, function(){ render(); }), [L("मार्केटप्लेस", "Marketplace"), "#/explore"]);
          bindAuth(ctx, function(){ render(); });
          return;
        }
        prof().then(function(pr){
          var uid = (SB().user() || {}).id;
          SB().select("purchases", "select=status,code&product_id=eq." + encodeURIComponent(p.id) + "&user_id=eq." + encodeURIComponent(uid))
            .then(function(rows){
              var row = rows && rows[0];
              if (row && row.status === "paid") return paid(ctx, p);
              return payUI(ctx, p, pr);
            }).catch(function(){ payUI(ctx, p, pr); });
        });
      });
    }
    render();
  }

  function paid(ctx, p){
    page(ctx, whoBar(S.prof)
      + '<div class="card"><div class="sh-big">'
      +   '<div class="ic">✓</div>'
      +   '<b>' + esc(L("यह नोट तुम्हारा है", "This note is yours")) + '</b>'
      +   '<span>' + esc(L("PDF कभी भी मेरे नोट्स → मेरी लाइब्रेरी से खोल सकते हो।", "Open the PDF any time from My Notes → My Library.")) + '</span>'
      +   '<button class="btn btn-accent" data-sh-open="' + esc(p.id) + '">' + esc(L("पढ़ो", "Read")) + '</button>'
      +   '<div style="height:10px"></div>'
      +   '<a class="btn btn-soft" href="#/library">' + esc(L("मेरी लाइब्रेरी", "My Library")) + '</a>'
      + '</div></div>'
      + sumRow(p), [L("मार्केटप्लेस", "Marketplace"), "#/explore"]);
  }

  function platformUpi(){
    return SB().select("settings", "select=value&key=eq.platform_upi").then(function(r){
      return ((r && r[0] && r[0].value) || "").trim();
    }).catch(function(){ return ""; });
  }

  function buyWarn(){
    return '<div class="sh-warn">' + esc(L("खरीदने से पहले ठीक से देख लो — रिफंड नहीं होता।", "Look properly before you buy — there are no refunds.")) + '</div>'
      + '<div class="sh-warn2"><a href="#/help">' + esc(L("फाइल न खुले तो Help से मदद लो।", "If the file does not open, get help from Help.")) + '</a></div>';
  }

  function payUI(ctx, p, pr){
    var d = D();
    var vpa = (d.upiVpa || "").trim();
    var qr = p.free ? "" : qrHtml(p.price, (p.t.hi || p.t.en));
    var body;
    if (p.isSample){
      var smpUrl = p.samplePath ? SB().publicUrl("samples", p.samplePath) : "";
      body = '<div class="card"><h3>' + esc(L("फ्री सैंपल", "Free sample")) + '</h3>'
        + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(L("पूरा सैंपल बिना लॉगिन पढ़ सकते हो।", "Read the whole sample without logging in.")) + '</p>'
        + (smpUrl
            ? '<a class="btn btn-accent" id="sh-smp" href="' + esc(smpUrl) + '" target="_blank" rel="noopener" style="min-height:50px">' + esc(L("सैंपल पढ़ो", "Read the sample")) + '</a>'
            : '<button class="btn btn-accent" id="sh-smp" style="min-height:50px">' + esc(L("सैंपल पढ़ो", "Read the sample")) + '</button>')
        + '</div>';
    } else if (p.free){
      body = '<div class="card"><h3>' + esc(L("फ्री नोट", "Free note")) + '</h3>'
        + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(L("लाइब्रेरी में जोड़ लो, फिर कभी भी खोलो।", "Add it to your library and open it any time.")) + '</p>'
        + '<button class="btn btn-accent" id="sh-free">' + esc(L("लाइब्रेरी में जोड़ो", "Add to library")) + '</button>'
        + '<div class="sh-err" id="sh-e"></div></div>';
    } else {
      body = buyWarn()
        + '<div class="card"><div id="sh-paybox"><p style="margin:0;font-size:13px;color:var(--muted)">' + esc(L("UPI देख रहे हैं…", "Checking UPI…")) + '</p></div></div>'
        + '<div class="card"><h3>' + esc(L("पैसा भेज दिया?", "Sent the money?")) + '</h3>'
        + '<div class="sh-note" style="margin:0 0 12px">' + esc(L("पैसा जाँचा जा रहा है — 10 मिनट में नोट तुम्हारी लाइब्रेरी में खुल जाएगा। कुछ टाइप करने की ज़रूरत नहीं।", "We are checking the payment — your note opens in your library within 10 minutes. Nothing to type.")) + '</div>'
        + '<a class="btn btn-soft" href="#/help">' + esc(L("मदद चाहिए?", "Need help?")) + '</a>'
        + '</div>';
    }
    page(ctx, whoBar(pr) + sumRow(p) + body, [L("मार्केटप्लेस", "Marketplace"), "#/explore"]);

    var smpBtn = document.getElementById("sh-smp");
    if (smpBtn && smpBtn.tagName !== "A") smpBtn.addEventListener("click", function(){ openPdf(p.id); });
    var freeBtn = document.getElementById("sh-free");
    if (freeBtn) freeBtn.addEventListener("click", function(){
      freeBtn.disabled = true;
      SB().rpc("claim_free", { p_product: p.id }).then(function(ok){
        if (ok) paid(ctx, p);
        else { document.getElementById("sh-e").textContent = L("नहीं हो पाया — फिर कोशिश करो", "Could not do it — try again"); freeBtn.disabled = false; }
      }).catch(function(e){
        document.getElementById("sh-e").textContent = etext(e);
        freeBtn.disabled = false;
      });
    });

    var paybox = document.getElementById("sh-paybox");
    if (paybox) platformUpi().then(function(pvpa){
      var title = (p.t && (p.t.hi || p.t.en)) || p.id;
      if (!pvpa){
        paybox.innerHTML = '<div class="nopa"><b>' + esc(L("UPI सेट नहीं हुआ", "UPI is not set up")) + '</b>'
          + '<span>' + esc(L("टीचर से पूछो — अभी पैसे भेजने की जगह नहीं है।", "Ask the teacher — there is nowhere to send money right now.")) + '</span></div>';
        return;
      }
      paybox.innerHTML = '<div class="amount">' + money(p.price) + '</div>'
        + '<div class="amountNote">' + esc(L("QR स्कैन करके पैसे भेजो", "Scan the QR and pay")) + '</div>'
        + qrHtml(p.price, title, pvpa)
        + '<button class="btn btn-accent" id="sh-scan" style="width:100%;min-height:50px;margin:0 0 9px;font-size:14.5px">' + esc(L("QR स्कैन करो / UPI ऐप खोलो", "Scan QR / open UPI app")) + '</button>'
        + '<button class="btn btn-soft" id="sh-copy" style="width:100%;min-height:46px;margin:0 0 9px">' + esc(L("UPI ID कॉपी करो", "Copy UPI ID")) + '</button>'
        + '<button class="btn btn-soft" id="sh-open" style="width:100%;min-height:46px;margin:0 0 9px">' + esc(L("UPI ऐप खोलो", "Open UPI app")) + '</button>'
        + '<button class="btn btn-accent" id="sh-sent" style="width:100%;min-height:50px;margin:0 0 10px;font-size:14.5px">' + esc(L("मैंने पैसे भेज दिए", "I have paid")) + '</button>'
        + '<div class="sh-note" style="margin:0 0 8px">' + esc(L("पैसे भेजने के बाद हम जाँच करके 10 मिनट में नोट खोल देंगे।", "After you pay we check it and open the note within 10 minutes.")) + '</div>'
        + '<a href="#/help" style="display:block;text-align:center;font-size:12.5px;font-weight:800;color:var(--muted);padding:10px 0">' + esc(L("दिक्कत आ रही है? मदद", "Something wrong? Get help")) + '</a>'
        + '<div class="sh-err" id="sh-e2"></div>';
      var copy = document.getElementById("sh-copy");
      if (copy) copy.addEventListener("click", function(){
        try { navigator.clipboard.writeText(pvpa); } catch(e){}
        copy.textContent = L("कॉपी हो गया: ", "Copied: ") + pvpa;
      });
      var scan = document.getElementById("sh-scan");
      if (scan) scan.addEventListener("click", function(){ location.href = upiLink(p.price, title, pvpa); });
      var open = document.getElementById("sh-open");
      if (open) open.addEventListener("click", function(){ location.href = upiLink(p.price, title, pvpa); });
      var sent = document.getElementById("sh-sent");
      if (sent) sent.addEventListener("click", function(){
        var u = SB().user() || {};
        sent.disabled = true;
        SB().insert("orders", {
          student_id: u.id,
          teacher_id: p.teacher_id || (p.raw && p.raw.teacher_id) || null,
          product_id: p.id,
          bundle_id: "",
          title: title,
          amount: p.price,
          student_name: (pr && pr.naam) || "",
          student_email: u.email || "",
          item_type: "note"
        }).then(function(){
          paybox.innerHTML = '<div class="nopa" style="border-color:var(--accent)"><b>' + esc(L("ऑर्डर दर्ज हो गया", "Order placed")) + '</b>'
            + '<span>' + esc(L("पैसा जाँचा जा रहा है — 10 मिनट में नोट तुम्हारी लाइब्रेरी (मेरे नोट्स) में खुल जाएगा। कुछ टाइप करने की ज़रूरत नहीं।", "We are checking the payment — the note opens in My Notes within 10 minutes. Nothing to type.")) + '</span></div>';
        }).catch(function(e){
          sent.disabled = false;
          var e2 = document.getElementById("sh-e2");
          if (e2) e2.textContent = etext(e);
        });
      });
    });

    var claim = document.getElementById("sh-claim");
    if (claim) claim.addEventListener("click", function(){
      var el = document.getElementById("sh-code");
      var code = ((el && el.value) || "").trim();
      var e = document.getElementById("sh-e");
      if (code.length < 3){ if (e) e.textContent = L("code डालो", "Enter the code"); return; }
      claim.disabled = true;
      SB().rpc("claim_code", { p_product: p.id, p_code: code }).then(function(ok){
        claim.disabled = false;
        if (ok) paid(ctx, p);
        else if (e) e.textContent = L("code गलत है — फिर देखो", "That code is wrong — check again");
      }).catch(function(err){
        claim.disabled = false;
        if (e) e.textContent = etext(err);
      });
    });
  }

  var PDFJS_VER = "3.11.174";
  var PDFJS_BASE = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/" + PDFJS_VER + "/";
  var pdfjsReady = null;
  function loadPdfJs(){
    if (pdfjsReady) return pdfjsReady;
    pdfjsReady = new Promise(function(res, rej){
      if (window.pdfjsLib) { res(window.pdfjsLib); return; }
      var sc = document.createElement("script");
      sc.src = PDFJS_BASE + "pdf.min.js";
      sc.onload = function(){
        if (!window.pdfjsLib) { rej(new Error("no pdfjs")); return; }
        try { window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_BASE + "pdf.worker.min.js"; } catch(e){}
        res(window.pdfjsLib);
      };
      sc.onerror = function(){ rej(new Error("pdfjs load")); };
      document.head.appendChild(sc);
    });
    return pdfjsReady;
  }

  function readerCss(){
    if (document.getElementById("rd-css")) return;
    var st = document.createElement("style");
    st.id = "rd-css";
    st.textContent = [
      "#tn-reader{position:fixed;inset:0;z-index:9999;background:#0b0b0f;display:flex;flex-direction:column}",
      ".rd-top{display:flex;align-items:center;gap:10px;padding:10px 12px;background:#12121a;color:#fff;font-size:13px;font-weight:800;position:sticky;top:0;z-index:2}",
      ".rd-top button{background:#242433;color:#fff;border:0;border-radius:10px;padding:8px 12px;font:inherit;font-size:12.5px;font-weight:800}",
      "#rd-x{margin-left:auto}",
      "#rd-in,#rd-out{min-width:44px}",
      ".rd-body{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:10px 8px 40px;display:flex;flex-direction:column;align-items:center;gap:10px}",
      ".rd-body canvas{max-width:100%;background:#fff;border-radius:6px;box-shadow:0 2px 10px rgba(0,0,0,.4);image-rendering:auto;display:block}",
      ".rd-msg{color:#ddd;font-size:13.5px;line-height:1.6;text-align:center;padding:40px 18px;max-width:420px}",
      ".rd-msg a{color:#a9aaff;font-weight:800}"
    ].join("");
    document.head.appendChild(st);
  }

  function openPdf(id, win, smpUrl){
    if (smpUrl){
      var pu = SB().publicUrl("samples", smpUrl);
      if (win && !win.closed){ try { win.location.href = pu; } catch(e){ window.open(pu, "_blank"); } }
      else { window.open(pu, "_blank"); }
      return;
    }
    readerCss();
    var ov = document.createElement("div");
    ov.id = "tn-reader";
    ov.innerHTML = '<div class="rd-top"><span id="rd-title">' + esc(L("पढ़ रहे हो", "Reading")) + '</span>'
      + '<span id="rd-pg"></span>'
      + '<button id="rd-out">−</button><button id="rd-in">+</button>'
      + '<button id="rd-x">' + esc(L("बंद करो", "Close")) + '</button></div>'
      + '<div class="rd-body" id="rd-body"><div class="rd-msg">' + esc(L("PDF खुल रही है…", "Opening the PDF…")) + '</div></div>';
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";

    var pdfDoc = null, zoom = 1, total = 0, shown = 1, curPage = 1;
    var ASPECT = {}, ro = null, scrollTimer = null, resizeTimer = null, started = false;

    function bodyEl(){ return ov.querySelector("#rd-body"); }
    function pageList(){ var b = bodyEl(); return b ? b.querySelectorAll("canvas") : []; }
    function baseCssWidth(){
      var b = bodyEl();
      var w = (b && b.clientWidth) ? b.clientWidth : window.innerWidth;
      return Math.max(220, Math.min(w - 18, 900));
    }
    function cssW(){ return baseCssWidth() * zoom; }
    function scale(){ return Math.max(3, (window.devicePixelRatio || 1) * 2); }
    function setPg(n){ if (n !== shown){ shown = n; var pg = ov.querySelector("#rd-pg"); if (pg) pg.textContent = L("पन्ना " + n + " / " + total, "Page " + n + " / " + total); } }

    function layout(){
      var w = cssW();
      Array.prototype.forEach.call(pageList(), function(cv){
        var n = Number(cv.getAttribute("data-page"));
        cv.style.width = Math.floor(w) + "px";
        if (ASPECT[n]) cv.style.height = Math.floor(w * ASPECT[n]) + "px";
      });
    }

    function paintPage(cv, n){
      if (cv.getAttribute("data-painting")) return Promise.resolve();
      cv.setAttribute("data-painting", "1");
      var w = cssW(), s = scale();
      return pdfDoc.getPage(n).then(function(page){
        var vp1 = page.getViewport({ scale: 1 });
        ASPECT[n] = vp1.height / vp1.width;
        var vp = page.getViewport({ scale: (w / vp1.width) * s });
        cv.width = Math.floor(vp.width);
        cv.height = Math.floor(vp.height);
        cv.style.width = Math.floor(w) + "px";
        cv.style.height = Math.floor(w * ASPECT[n]) + "px";
        return page.render({ canvasContext: cv.getContext("2d"), viewport: vp }).promise
          .then(function(){ cv.setAttribute("data-painted", "1"); cv.removeAttribute("data-painting"); })
          .catch(function(){ cv.removeAttribute("data-painting"); });
      }).catch(function(){ cv.removeAttribute("data-painting"); });
    }

    function release(cv){
      if (cv.getAttribute("data-painted")){
        cv.width = 1; cv.height = 1;
        cv.removeAttribute("data-painted");
      }
    }

    function paintVisible(){
      if (!pdfDoc) return;
      var keep = [curPage - 1, curPage, curPage + 1];
      Array.prototype.forEach.call(pageList(), function(cv){
        var n = Number(cv.getAttribute("data-page"));
        if (keep.indexOf(n) >= 0){
          if (!cv.getAttribute("data-painted")) paintPage(cv, n);
        } else release(cv);
      });
    }

    function currentFromScroll(){
      var b = bodyEl(); if (!b) return 1;
      var bt = b.getBoundingClientRect().top;
      var list = pageList(), cur = 1;
      for (var k = 0; k < list.length; k++){
        if (list[k].getBoundingClientRect().bottom > bt + 40){ cur = k + 1; break; }
      }
      return cur;
    }

    function build(){
      if (!pdfDoc) return;
      var b = bodyEl(); if (!b) return;
      if ((b.clientWidth || 0) < 160){ requestAnimationFrame(build); return; }
      var w = cssW();
      b.innerHTML = "";
      for (var n = 1; n <= pdfDoc.numPages; n++){
        var cv = document.createElement("canvas");
        cv.setAttribute("data-page", n);
        cv.style.width = Math.floor(w) + "px";
        cv.style.height = Math.floor(w * (ASPECT[n] || 1.414)) + "px";
        b.appendChild(cv);
      }
      var got = 0;
      for (var m = 1; m <= pdfDoc.numPages; m++){
        (function(pn){
          pdfDoc.getPage(pn).then(function(page){
            var vp1 = page.getViewport({ scale: 1 });
            ASPECT[pn] = vp1.height / vp1.width;
            var cv = pageList()[pn - 1];
            if (cv) cv.style.height = Math.floor(cssW() * ASPECT[pn]) + "px";
          }).catch(function(){}).then(function(){
            got++;
            if (got === pdfDoc.numPages){ curPage = 1; setPg(1); paintVisible(); }
          });
        })(m);
      }
    }

    function relayout(){
      Array.prototype.forEach.call(pageList(), release);
      layout();
      setTimeout(paintVisible, 60);
      setTimeout(function(){
        Array.prototype.forEach.call(pageList(), function(cv){
          if (!cv.getAttribute("data-painting")) cv.removeAttribute("data-painted");
        });
        paintVisible();
      }, 520);
    }

    function redrawSoon(){ clearTimeout(resizeTimer); resizeTimer = setTimeout(relayout, 220); }
    function onResize(){ redrawSoon(); }

    function close(){
      try { if (ro) ro.disconnect(); } catch(e){}
      try { ov.remove(); } catch(e){}
      document.body.style.overflow = "";
      window.removeEventListener("resize", onResize);
      if (window.visualViewport) { try { window.visualViewport.removeEventListener("resize", onResize); } catch(e){} }
    }
    ov.querySelector("#rd-x").addEventListener("click", close);
    ov.querySelector("#rd-in").addEventListener("click", function(){
      zoom = Math.min(3, Math.round(zoom * 1.25 * 100) / 100);
      curPage = currentFromScroll();
      relayout();
      setTimeout(function(){ curPage = currentFromScroll(); setPg(curPage); paintVisible(); }, 260);
    });
    ov.querySelector("#rd-out").addEventListener("click", function(){
      zoom = Math.max(0.6, Math.round(zoom / 1.25 * 100) / 100);
      curPage = currentFromScroll();
      relayout();
      setTimeout(function(){ curPage = currentFromScroll(); setPg(curPage); paintVisible(); }, 260);
    });
    window.addEventListener("resize", onResize);
    if (window.visualViewport) { try { window.visualViewport.addEventListener("resize", onResize); } catch(e){} }

    function fail(msg){
      var b = bodyEl();
      b.innerHTML = '<div class="rd-msg"><b>' + esc(L("PDF नहीं खुल पाई", "The PDF did not open")) + '</b><br>'
        + esc(msg || L("फाइल नहीं मिली या नेट नहीं है।", "The file was not found or the network is down.")) + '<br><br>'
        + '<a href="#/help">' + esc(L("Help से मदद लो", "Get help from Help")) + '</a></div>';
    }

    getOne(id).then(function(p){
      var isSmp = !!(p && p.isSample);
      var sp = (p && (p.samplePath || (p.raw && p.raw.sample_path))) || "";
      if (isSmp && sp){
        var purl = SB().publicUrl("samples", sp);
        var bb = bodyEl();
        if (bb){
          bb.innerHTML = '<iframe src="' + purl + '" title="sample" style="width:100%;height:calc(100vh - 62px);border:0;background:#fff;border-radius:8px"></iframe>';
          var pg = ov.querySelector("#rd-pg"); if (pg) pg.textContent = L("सैंपल · फ्री", "Sample · free");
        }
        return;
      }
      if (!p || !p.raw.pdf_path){ fail(L("इस नोट की PDF अभी अपलोड नहीं हुई।", "This note has no PDF uploaded yet.")); return; }
      var t = (p.t && (p.t.hi || p.t.en)) || "";
      var tl = ov.querySelector("#rd-title"); if (tl && t) tl.textContent = t;
      Promise.all([loadPdfJs(), SB().sign("notes-pdf", p.raw.pdf_path, 900)]).then(openWith).catch(function(){ fail(); });
      function openWith(r){
        var pdfjsLib = r[0], url = r[1];
        if (!url) { fail(); return; }
        return pdfjsLib.getDocument(typeof url === "string" ? { url: url } : url).promise.then(function(pdf){
          pdfDoc = pdf; total = pdf.numPages;
          requestAnimationFrame(function(){ requestAnimationFrame(function(){ build(); }); });
          try {
            if (window.ResizeObserver){
              ro = new ResizeObserver(function(){ if (started) redrawSoon(); });
              ro.observe(bodyEl());
            }
          } catch(e){}
          bodyEl().addEventListener("scroll", function(){
            var cur = currentFromScroll();
            curPage = cur; setPg(cur);
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(paintVisible, 160);
          });
          setTimeout(function(){ started = true; }, 600);
        });
      }
    }).catch(function(){ fail(); });
  }

  /* ---------- my library (cloud) ---------- */
  function library(ctx, slot){
    S.ctx = ctx; css();
    if (!SB() || !SB().signedIn()){
      slot.innerHTML = '<div class="sh-empty">' + esc(L("खरीदी हुई चीज़ें देखने के लिए लॉगिन करो।", "Log in to see what you bought.")) + '</div>'
        + authCard(ctx, function(){ routeAgain(); });
      bindAuth(ctx, function(){ routeAgain(); });
      return;
    }
    prof().then(function(pr){
      var uid = (SB().user() || {}).id;
      SB().select("purchases", "select=*,products(id,title_hi,title_en,subject,price,is_free,pdf_path,pages)&user_id=eq." + encodeURIComponent(uid) + "&status=eq.paid&order=paid_at.desc&limit=50")
        .then(function(rows){
          if (!rows || !rows.length){
            slot.innerHTML = '<div class="sh-empty">' + esc(L("अभी कुछ नहीं खरीदा। मार्केटप्लेस से नोट्स लो — वो यहीं दिखेंगे।", "Nothing bought yet. Get notes from the marketplace and they show up here.")) + '</div>';
          } else {
          var le = document.getElementById("lib-empty-local");
          if (le) le.remove();   /* cloud me kharida hua hai to "kuch nahi kharida" na dikhe */
          slot.innerHTML = rows.map(function(r){
            var p = r.products || {};
            var t = E() ? (p.title_en || p.title_hi) : (p.title_hi || p.title_en);
            return '<div class="sh-li"><div class="m"><div class="l1">' + esc(t || "") + '</div>'
              + '<div class="l2">' + esc([p.subject, p.price ? money(p.price) : L("फ्री", "Free")].filter(Boolean).join(" · ")) + '</div></div>'
              + '<button class="sh-mini on" data-sh-open="' + esc(p.id) + '">' + esc(L("PDF", "PDF")) + '</button></div>';
          }).join("");
          }
          SB().select("orders", "select=*&student_id=eq." + encodeURIComponent(uid) + "&order=created_at.desc&limit=100").then(function(ords){
            ords = ords || [];
            var pids = [], bids = [];
            ords.forEach(function(o){
              if (o.product_id && pids.indexOf(o.product_id) < 0) pids.push(o.product_id);
              if (o.bundle_id && bids.indexOf(o.bundle_id) < 0) bids.push(o.bundle_id);
            });
            var nameP = Promise.all([
              pids.length ? SB().select("products", "select=id,teacher_name&id=in.(" + pids.join(",") + ")").catch(function(){ return []; }) : Promise.resolve([]),
              bids.length ? SB().select("bundles", "select=id,teacher_name&id=in.(" + bids.join(",") + ")").catch(function(){ return []; }) : Promise.resolve([])
            ]);
            nameP.then(function(res){
              var nm = {};
              ((res && res[0]) || []).forEach(function(x){ if (x.teacher_name) nm["p:" + x.id] = x.teacher_name; });
              ((res && res[1]) || []).forEach(function(x){ if (x.teacher_name) nm["b:" + x.id] = x.teacher_name; });
              var items = ords.map(function(o){
                return {
                  title: o.title || "",
                  sub: [nm["p:" + o.product_id] || nm["b:" + o.bundle_id] || L("टीचर", "Teacher"), o.item_type === "set" ? L("सेट", "Set") : L("नोट", "Note"), new Date(o.created_at).toLocaleDateString()].join(" · "),
                  amount: o.amount || 0,
                  st: ordStatus(o.status)
                };
              });
              var seen = {};
              ords.forEach(function(o){ if (o.product_id) seen[o.product_id] = 1; });
              (rows || []).forEach(function(r){
                var p = r.products || {};
                if (p.id && seen[p.id]) return;
                items.push({
                  title: (E() ? (p.title_en || p.title_hi) : (p.title_hi || p.title_en)) || "",
                  sub: [(p.teacher_name || L("टीचर", "Teacher")), L("फ्री", "Free"), new Date(r.paid_at || r.created_at || Date.now()).toLocaleDateString()].join(" · "),
                  amount: r.amount || 0,
                  st: { t: L("मिल गया", "Received"), c: "var(--good)" }
                });
              });
              var pend = ords.filter(function(o){ return String(o.status || "").toLowerCase() !== "paid"; });
              if (pend.length){
                slot.insertAdjacentHTML("afterbegin", '<div class="sh-sec"><div class="sh-secT">' + esc(L("पैसा जाँचा जा रहा है", "Payment being checked")) + '</div><div class="card">'
                  + pend.map(function(o){
                      return '<div class="sh-li"><div class="m"><div class="l1">' + esc(o.title || "") + '</div>'
                        + '<div class="l2">' + esc(L("10 मिनट में यह नोट यहीं खुल जाएगा", "This note opens here within 10 minutes")) + '</div></div>'
                        + '<div style="font-weight:800;font-size:13px">' + money(o.amount || 0) + '</div></div>';
                    }).join("") + '</div></div>');
              }
              if (!items.length) return;
              var hist = '<div class="sh-sec"><div class="sh-secT">' + esc(L("इतिहास", "History")) + '</div><div class="card">'
                + items.map(function(x){
                    return '<div class="sh-li"><div class="m"><div class="l1">' + esc(x.title) + '</div>'
                      + '<div class="l2">' + esc(x.sub) + '</div></div>'
                      + '<div style="text-align:right;margin-right:6px"><div style="font-weight:800;font-size:13px">' + money(x.amount) + '</div>'
                      + '<div style="font-size:11px;font-weight:800;color:' + x.st.c + '">' + esc(x.st.t) + '</div></div></div>';
                  }).join("") + '</div></div>';
              slot.insertAdjacentHTML("beforeend", hist);
            });
          }).catch(function(){});
        }).catch(function(){
          slot.innerHTML = '<div class="sh-empty">' + esc(L("लोड नहीं हो पाया — फिर कोशिश करो।", "Could not load — try again.")) + '</div>';
        });
    });
  }

  /* ---------- admin ---------- */
  function admin(ctx){
    S.ctx = ctx; css();
    function wrap(inner){
      page(ctx, inner, [L("मेरा खाता", "My account"), "#/mine"]);
    }
    if (!SB() || !SB().signedIn()){
      wrap('<h1 class="ptitle">' + esc(L("एडमिन", "Admin")) + '</h1>' + authCard(ctx, function(){ admin(ctx); }));
      bindAuth(ctx, function(){ admin(ctx); });
      return;
    }
    prof(true).then(function(pr){
      if (!pr || pr.role !== "admin"){
        wrap('<h1 class="ptitle">' + esc(L("एडमिन", "Admin")) + '</h1>'
          + '<div class="sh-note">' + esc(L("यह हिस्सा सिर्फ़ एडमिन के लिए है।", "This part is for the admin only.")) + '</div>');
        return;
      }
      SB().rpc("admin_stats", {}).catch(function(){ return null; }).then(function(stats){
      Promise.all([
        SB().select("purchases", "select=amount,status,created_at,product_id,teacher:products(teacher_id,teacher_name,title_hi,title_en,price),payout_id&status=eq.paid&order=paid_at.desc&limit=200"),
        SB().select("products", "select=id,title_hi,title_en,price,is_free,status,teacher_name,created_at,subject,pdf_path,cover_path&order=created_at.desc&limit=100"),
        SB().select("profiles", "select=id,naam,role,blocked,upi_id,payout_qr,created_at&order=created_at.desc&limit=100"),
        SB().select("payouts", "select=*,profiles(naam)&order=created_at.desc&limit=50"),
        SB().select("bundles", "select=id,title_hi,title_en,price,is_free,status,teacher_name,created_at&order=created_at.desc&limit=100").catch(function(){ return []; }),
        SB().select("bundle_items", "select=bundle_id&limit=1000").catch(function(){ return []; })
      ]).then(function(res){
        var buys = res[0] || [], prods = res[1] || [], users = res[2] || [], outs = res[3] || [];
        var sets = res[4] || [], setItems = res[5] || [];
        var total = 0, today = 0, t0 = new Date(); t0.setHours(0,0,0,0);
        buys.forEach(function(b){
          total += b.amount || 0;
          if (new Date(b.created_at) >= t0) today += b.amount || 0;
        });
        var kpi = '<div class="sh-adm">'
          + '<div class="sh-kpi"><div class="v">' + money(total) + '</div><div class="k">' + esc(L("कुल बिक्री", "Total sales")) + '</div></div>'
          + '<div class="sh-kpi"><div class="v">' + money(today) + '</div><div class="k">' + esc(L("आज की बिक्री", "Today")) + '</div></div>'
          + '<div class="sh-kpi"><div class="v">' + buys.length + '</div><div class="k">' + esc(L("कुल खरीद", "Purchases")) + '</div></div>'
          + '<div class="sh-kpi"><div class="v">' + prods.length + '</div><div class="k">' + esc(L("नोट्स", "Notes")) + '</div></div>'
          + '</div>';

        var sales = buys.length ? buys.slice(0, 20).map(function(b){
          var p = b.teacher || {};
          var t = E() ? (p.title_en || p.title_hi) : (p.title_hi || p.title_en);
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(t || b.product_id) + '</div>'
            + '<div class="l2">' + esc((p.teacher_name || "") + " · " + new Date(b.created_at).toLocaleDateString()) + '</div></div>'
            + '<div style="font-weight:800;font-size:13px">' + money(b.amount || 0) + '</div></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("अभी कोई बिक्री नहीं।", "No sales yet.")) + '</div>';

        var plist = prods.length ? prods.map(function(p){
          var t = p.title_hi || p.title_en || p.id;
          var live = p.status === "live";
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(t) + '</div>'
            + '<div class="l2">' + esc([p.teacher_name, p.price ? money(p.price) : L("फ्री", "Free"), p.status].filter(Boolean).join(" · ")) + '</div></div>'
            + '<button class="sh-mini" data-sh-edit="' + esc(p.id) + '">' + esc(L("बदलो", "Edit")) + '</button>'
            + '<button class="sh-mini' + (live ? " on" : "") + '" data-sh-hide="' + esc(p.id) + '" data-sh-status="' + esc(p.status) + '">'
            + esc(live ? L("छिपाओ", "Hide") : L("दिखाओ", "Show")) + '</button>'
            + '<button class="sh-mini" data-sh-del="' + esc(p.id) + '" data-sh-pdf="' + esc(p.pdf_path || "") + '" data-sh-cover="' + esc(p.cover_path || "") + '" data-sh-title="' + esc(t) + '">'
            + esc(L("हटाओ", "Delete")) + '</button></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("कोई नोट्स नहीं।", "No notes.")) + '</div>';

        var setCount = {};
        (setItems || []).forEach(function(x){ setCount[x.bundle_id] = (setCount[x.bundle_id] || 0) + 1; });
        var slist = sets.length ? sets.map(function(b){
          var t = b.title_hi || b.title_en || b.id;
          var live = b.status === "live";
          var n = setCount[b.id] || 0;
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(t) + '</div>'
            + '<div class="l2">' + esc([b.teacher_name, b.price ? money(b.price) : L("फ्री", "Free"), n + " " + L("नोट", "notes"), b.status].filter(Boolean).join(" · ")) + '</div></div>'
            + '<button class="sh-mini' + (live ? " on" : "") + '" data-sh-bhide="' + esc(b.id) + '" data-sh-bstatus="' + esc(b.status) + '">'
            + esc(live ? L("छिपाओ", "Hide") : L("दिखाओ", "Show")) + '</button>'
            + '<button class="sh-mini" data-sh-bdel="' + esc(b.id) + '" data-sh-btitle="' + esc(t) + '">'
            + esc(L("हटाओ", "Delete")) + '</button></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("कोई सेट नहीं।", "No sets.")) + '</div>';

        var ulist = users.length ? users.map(function(u){
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(u.naam || L("बिना नाम", "No name")) + '</div>'
            + '<div class="l2">' + esc(u.role + (u.blocked ? " · " + L("ब्लॉक", "blocked") : "")) + '</div></div>'
            + '<button class="sh-mini' + (u.blocked ? "" : " on") + '" data-sh-block="' + esc(u.id) + '" data-sh-b="' + (u.blocked ? "1" : "0") + '">'
            + esc(u.blocked ? L("खोलो", "Unblock") : L("रोको", "Block")) + '</button></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("कोई यूज़र नहीं।", "No users.")) + '</div>';

        var byTeacher = {};
        buys.forEach(function(b){
          if (b.payout_id) return;
          var p = b.teacher || {};
          var tid = p.teacher_id || "?";
          if (!byTeacher[tid]) byTeacher[tid] = { name: p.teacher_name || L("अज्ञात", "Unknown"), gross: 0, share: 0, n: 0 };
          var amt = b.amount || 0;
          var mine = p.teacher_name && /karan/i.test(p.teacher_name);
          var cut = mine ? 0 : Math.round(amt * COMMISSION / 100);
          byTeacher[tid].gross += amt; byTeacher[tid].share += (amt - cut); byTeacher[tid].n++;
        });
        var tids = Object.keys(byTeacher);
        var byId = {};
        users.forEach(function(u){ byId[u.id] = u; });
        var payout = tids.length ? tids.map(function(tid){
          var x = byTeacher[tid];
          var u = byId[tid] || {};
          var upi = (u.upi_id || "").trim();
          var qr = (u.payout_qr || "").trim();
          var where = upi
            ? '<a href="#" data-sh-qr="' + esc(upi) + '" data-sh-kind="upi" style="color:var(--accent);font-weight:800">' + esc(upi) + '</a>'
            : (qr
                ? '<a href="#" data-sh-qr="' + esc(qr) + '" data-sh-kind="qr" style="color:var(--accent);font-weight:800">' + esc(L("QR देखो", "See QR")) + '</a>'
                : '<span style="color:var(--bad);font-weight:800">' + esc(L("UPI/QR नहीं है", "No UPI/QR")) + '</span>');
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(x.name) + '</div>'
            + '<div class="l2">' + esc(x.n + " " + L("बिक्री · कुल ", "sales · gross ") + money(x.gross)) + ' · ' + where + '</div></div>'
            + '<div style="font-weight:800;font-size:13px;margin-right:6px">' + money(x.share) + '</div>'
            + '<button class="sh-mini" data-sh-payout="' + esc(tid) + '" data-sh-amt="' + x.share + '" data-sh-nm="' + esc(x.name) + '">'
            + esc(L("दे दिया", "Paid out")) + '</button></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("कुछ बाकी नहीं।", "Nothing pending.")) + '</div>';

        var past = outs.length ? outs.map(function(o){
          var nm = (o.profiles && o.profiles.naam) || "";
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(nm || L("टीचर", "Teacher")) + '</div>'
            + '<div class="l2">' + esc(new Date(o.created_at).toLocaleDateString()) + '</div></div>'
            + '<div style="font-weight:800;font-size:13px">' + money(o.amount || 0) + '</div></div>';
        }).join("") : '<div class="sh-empty">' + esc(L("अभी कोई पेआउट नहीं।", "No payouts yet.")) + '</div>';

        var meter = "";
        if (stats){
          var mb = function(b){
            b = b || 0;
            if (b === 0) return "0 KB";
            if (b < 1024) return b + " B";
            if (b < 1048576) return Math.round(b / 1024) + " KB";
            return (Math.round(b / 1048576 * 10) / 10) + " MB";
          };
          var dbUsed = stats.db_bytes || 0, fileUsed = (stats.pdf_bytes || 0) + (stats.cover_bytes || 0);
          var dbPct = Math.min(100, Math.round(dbUsed / (500 * 1048576) * 100));
          var filePct = Math.min(100, Math.round(fileUsed / (1024 * 1048576) * 100));
          var warn = (dbPct >= 80 || filePct >= 80);
          var top = (stats.top || []).map(function(t){
            return '<div class="sh-li"><div class="m"><div class="l1">' + esc(t.name.split("/").pop()) + '</div>'
              + '<div class="l2">' + esc(t.name.split("/")[0]) + '</div></div>'
              + '<div style="font-size:12px;font-weight:800">' + mb(t.size) + '</div></div>';
          }).join("");
          meter = '<div class="sh-sec"><div class="sh-secT">' + esc(L("जगह", "Space")) + '</div>'
            + '<div class="card">'
            + (warn ? '<div class="sh-err" style="margin:0 0 10px;font-weight:800">' + esc(L("जगह 80% भर गई है — बड़ी PDF हटाओ या प्लान बदलो।", "Space is 80% full — remove big PDFs or upgrade.")) + '</div>' : '')
            + '<div class="sh-li"><div class="m"><div class="l1">' + esc(L("डेटाबेस", "Database")) + '</div>'
            + '<div class="l2">' + esc(mb(dbUsed) + " / 500 MB") + '</div></div><div style="font-weight:800;font-size:12px">' + dbPct + '%</div></div>'
            + '<div class="sh-li"><div class="m"><div class="l1">' + esc(L("PDF + कवर फाइलें", "PDF + covers")) + '</div>'
            + '<div class="l2">' + esc(mb(fileUsed) + " / 1 GB · " + (stats.pdf_count || 0) + " PDF, " + (stats.cover_count || 0) + " cover") + '</div></div>'
            + '<div style="font-weight:800;font-size:12px">' + filePct + '%</div></div>'
            + (top ? '<div class="sh-secT" style="margin:12px 0 4px">' + esc(L("सबसे भारी 5 PDF", "5 biggest PDFs")) + '</div>' + top : '')
            + '</div></div>';
        }
        wrap('<h1 class="ptitle">' + esc(L("एडमिन", "Admin")) + '</h1>'
          + '<p class="sh-lead">' + esc(L("पूरा हिसाब — बिक्री, नोट्स, यूज़र और पेआउट।", "The whole picture — sales, notes, users and payouts.")) + '</p>'
          + '<a class="btn btn-accent" href="#/creator/new" style="margin:0 0 12px">+ ' + esc(L("नया नोट अपलोड करो", "Upload a note")) + '</a>'
          + kpi
          + meter
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("बिक्री", "Sales")) + '</div><div class="card">' + sales + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("नोट्स", "Notes")) + '</div><div class="card">' + plist + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("सेट (पूरा सेमेस्टर)", "Sets (full semester)")) + '</div><div class="card">' + slist + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("यूज़र", "Users")) + '</div><div class="card">' + ulist + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("पेआउट बाकी", "Payouts pending")) + '</div><div class="card">' + payout + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("पेआउट हो गए", "Payouts done")) + '</div><div class="card">' + past + '</div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("प्लेटफ़ॉर्म UPI (यहाँ खरीदार के पैसे आते हैं)", "Platform UPI (buyers pay here)")) + '</div><div class="card" id="adm-upi-card"><div class="sh-empty">…</div></div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("नए ऑर्डर — पैसा आने का इंतज़ार", "New orders — waiting for money")) + '</div><div class="card" id="adm-orders"><div class="sh-empty">…</div></div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("निकालने की रिक्वेस्ट", "Withdraw requests")) + '</div><div class="card" id="adm-wd"><div class="sh-empty">…</div></div></div>'
          + '<div class="sh-sec"><div class="sh-secT">' + esc(L("सारे ऑर्डर (इतिहास)", "All orders (history)")) + '</div><div class="card" id="adm-hist"><div class="sh-empty">…</div></div></div>'
          + '<div class="sh-err" id="sh-e"></div>');
        adminUpi(); adminOrders(); adminWithdraws(); adminHistory();
      }).catch(function(e){
        wrap('<h1 class="ptitle">' + esc(L("एडमिन", "Admin")) + '</h1>'
          + '<div class="sh-note">' + esc(etext(e)) + '</div>');
      });
      });
    });
  }

  function adminUpi(){
    var card = document.getElementById("adm-upi-card");
    if (!card) return;
    platformUpi().then(function(v){
      card.innerHTML = '<div class="sh-f"><label>' + esc(L("UPI ID जिस पर खरीदार के पैसे आएँ", "The UPI ID that receives buyers' money")) + '</label>'
        + '<input class="sh-in" id="adm-vpa" placeholder="jaise karan@upi" value="' + esc(v) + '"></div>'
        + '<div class="sh-note">' + esc(L("यही UPI और इसका QR हर खरीदार को checkout पर दिखेगा। खाली हो तो खरीदार को साफ़ लिखा दिखेगा कि UPI सेट नहीं हुआ।", "Buyers see this UPI and its QR at checkout. While it is empty, buyers are told clearly that UPI is not set up.")) + '</div>'
        + '<button class="btn btn-accent" id="adm-vpa-save">' + esc(L("सेव करो", "Save")) + '</button>'
        + '<div class="sh-err" id="adm-vpa-e"></div>';
      card.querySelector("#adm-vpa-save").addEventListener("click", function(){
        var btn = this;
        var val = (card.querySelector("#adm-vpa").value || "").trim();
        var er = card.querySelector("#adm-vpa-e");
        if (val && val.indexOf("@") < 0){ er.textContent = L("UPI ID में @ होना चाहिए", "A UPI ID needs an @"); return; }
        btn.disabled = true; er.textContent = "";
        SB().del("settings", "key=eq.platform_upi")
          .then(function(){ return SB().insert("settings", { key: "platform_upi", value: val }); })
          .then(function(){ btn.disabled = false; er.style.color = "var(--good)"; er.textContent = L("सेव हो गया", "Saved"); })
          .catch(function(e){ btn.disabled = false; er.textContent = etext(e); });
      });
    });
  }

  function adminOrders(){
    var box = document.getElementById("adm-orders");
    if (!box) return;
    SB().select("orders", "select=*&status=eq.pending&order=created_at.desc&limit=50").then(function(rows){
      if (!rows || !rows.length){ box.innerHTML = '<div class="sh-empty">' + esc(L("कोई नया ऑर्डर नहीं।", "No new orders.")) + '</div>'; return; }
      box.innerHTML = rows.map(function(o){
        return '<div class="sh-li"><div class="m"><div class="l1">' + esc(o.title || o.product_id || "") + '</div>'
          + '<div class="l2">' + esc([o.student_name, o.student_email, new Date(o.created_at).toLocaleDateString()].filter(Boolean).join(" · ")) + '</div></div>'
          + '<div style="font-weight:800;font-size:13px;margin-right:6px">' + money(o.amount || 0) + '</div>'
          + '<button class="sh-mini on" data-sh-confirm="' + esc(o.id) + '">' + esc(L("पैसा आ गया", "Money came")) + '</button></div>';
      }).join("");
      Array.prototype.forEach.call(box.querySelectorAll("[data-sh-confirm]"), function(b){
        b.addEventListener("click", function(){
          if (!window.confirm(L("पैसा आ गया? कोड बनेगा और 85% टीचर की कमाई में जुड़ेगा।", "Money received? A code is made and 85% goes to the teacher."))) return;
          b.disabled = true;
          SB().rpc("confirm_order", { p_order: b.getAttribute("data-sh-confirm") }).then(function(code){
            var row = b.parentNode;
            row.innerHTML = '<div class="m"><div class="l1">✓ ' + esc(L("पैसा मिल गया", "Money received")) + '</div>'
              + '<div class="l2">' + esc(L("बच्चे को भेजने वाला कोड: ", "Code to send the student: ")) + '<b>' + esc(code || "") + '</b></div></div>';
          }).catch(function(e){ b.disabled = false; alert(etext(e)); });
        });
      });
    }).catch(function(e){ box.innerHTML = '<div class="sh-empty">' + esc(etext(e)) + '</div>'; });
  }

  function ordStatus(s){
    var v = String(s || "").toLowerCase();
    if (v === "paid") return { t: L("पूरा हुआ", "Completed"), c: "var(--good)" };
    if (v === "pending") return { t: L("पैसा आने का इंतज़ार", "Waiting for money"), c: "var(--accent)" };
    if (v === "cancel" || v === "canceled" || v === "cancelled") return { t: L("रद्द", "Canceled"), c: "var(--bad)" };
    return { t: v ? v : L("अधूरा", "Incomplete"), c: "var(--bad)" };
  }

  function adminHistory(){
    var box = document.getElementById("adm-hist");
    if (!box) return;
    SB().select("orders", "select=*&order=created_at.desc&limit=200").then(function(rows){
      rows = rows || [];
      if (!rows.length){ box.innerHTML = '<div class="sh-empty">' + esc(L("अभी कोई ऑर्डर नहीं।", "No orders yet.")) + '</div>'; return; }
      var n = rows.length, wait = 0, done = 0;
      rows.forEach(function(o){ if (String(o.status||"").toLowerCase() === "paid") done++; else wait++; });
      box.innerHTML = '<div class="sh-note" style="margin:0 0 10px">' + esc(L("कुल " + n + " ऑर्डर — " + done + " पूरे, " + wait + " बाकी।", n + " orders in all — " + done + " completed, " + wait + " still open.")) + '</div>'
        + rows.map(function(o){
          var st = ordStatus(o.status);
          var when = o.created_at ? new Date(o.created_at).toLocaleString() : "";
          var kind = o.item_type === "set" ? L("सेट", "Set") : L("नोट", "Note");
          return '<div class="sh-li"><div class="m"><div class="l1">' + esc(o.title || o.product_id || o.bundle_id || "") + '</div>'
            + '<div class="l2">' + esc([kind, o.student_name, o.student_email, when].filter(Boolean).join(" · ")) + '</div></div>'
            + '<div style="text-align:right;margin-right:6px"><div style="font-weight:800;font-size:13px">' + money(o.amount || 0) + '</div>'
            + '<div style="font-size:11px;font-weight:800;color:' + st.c + '">' + esc(st.t) + '</div></div></div>';
        }).join("");
    }).catch(function(e){ box.innerHTML = '<div class="sh-empty">' + esc(etext(e)) + '</div>'; });
  }

  function adminWithdraws(){
    var box = document.getElementById("adm-wd");
    if (!box) return;
    Promise.all([
      SB().select("withdraws", "select=*&status=eq.pending&order=created_at.desc&limit=50"),
      SB().select("profiles", "select=id,naam,upi_id&limit=200").catch(function(){ return []; })
    ]).then(function(res){
      var rows = res[0] || [], users = res[1] || [];
      var byId = {}; users.forEach(function(u){ byId[u.id] = u; });
      if (!rows.length){ box.innerHTML = '<div class="sh-empty">' + esc(L("कोई रिक्वेस्ट नहीं।", "No requests.")) + '</div>'; return; }
      box.innerHTML = rows.map(function(w){
        var nm = (byId[w.teacher_id] || {}).naam || L("टीचर", "Teacher");
        return '<div class="sh-li"><div class="m"><div class="l1">' + esc(nm) + '</div>'
          + '<div class="l2">' + esc([(w.upi_id || L("UPI नहीं दिया", "no UPI")), new Date(w.created_at).toLocaleDateString()].join(" · ")) + '</div></div>'
          + '<div style="font-weight:800;font-size:13px;margin-right:6px">' + money(w.amount || 0) + '</div>'
          + '<button class="sh-mini on" data-sh-wsent="' + esc(w.id) + '">' + esc(L("भेज दिया", "Sent")) + '</button></div>';
      }).join("");
      Array.prototype.forEach.call(box.querySelectorAll("[data-sh-wsent]"), function(b){
        b.addEventListener("click", function(){
          if (!window.confirm(L("UPI से पैसे भेज दिए? यह बैलेंस से कट जाएगा।", "Money sent by UPI? This will come off the balance."))) return;
          b.disabled = true;
          SB().update("withdraws", "id=eq." + encodeURIComponent(b.getAttribute("data-sh-wsent")), { status: "sent", sent_at: new Date().toISOString() })
            .then(function(){ var row = b.parentNode; row.innerHTML = '<div class="m"><div class="l1">✓ ' + esc(L("भेज दिया", "Sent")) + '</div></div>'; })
            .catch(function(e){ b.disabled = false; alert(etext(e)); });
        });
      });
    }).catch(function(e){ box.innerHTML = '<div class="sh-empty">' + esc(etext(e)) + '</div>'; });
  }

  function sheet(inner){
    var el = document.createElement("div");
    el.id = "sh-sheet";
    el.innerHTML = '<div class="sh-sheet-in">' + inner + '</div>';
    document.body.appendChild(el);
    el.addEventListener("click", function(e){ if (e.target === el) el.remove(); });
    return el;
  }

  function editProduct(id){
    SB().select("products", "select=id,title_hi,title_en,subject,price,is_free,category,board,class_level,university,course,semester,paper&id=eq." + encodeURIComponent(id)).then(function(rows){
      var p = rows && rows[0];
      if (!p) return;
      var el = sheet('<b style="display:block;font-size:15px;margin:0 0 12px">' + esc(L("नोट बदलो", "Edit note")) + '</b>'
        + '<div class="sh-f"><label>' + esc(L("नाम (हिंदी)", "Name (Hindi)")) + '</label><input class="sh-in" id="ed-hi" value="' + esc(p.title_hi || "") + '"></div>'
        + '<div class="sh-f"><label>' + esc(L("नाम (English)", "Name (English)")) + '</label><input class="sh-in" id="ed-en" value="' + esc(p.title_en || "") + '"></div>'
        + '<div class="sh-f"><label>' + esc(L("विषय", "Subject")) + '</label><input class="sh-in" id="ed-sub" value="' + esc(p.subject || "") + '"></div>'
        + (placeText(p) ? '<div class="sh-note">' + esc(L("जगह: ", "Placed in: ")) + esc(placeText(p)) + '</div>' : '')
        + '<div class="sh-f"><label>' + esc(L("दाम (₹)", "Price (₹)")) + '</label><input class="sh-in" id="ed-price" type="number" min="0" max="2999" value="' + (p.price || 0) + '"></div>'
        + '<div class="sh-err" id="ed-err"></div>'
        + '<div class="sh-row"><button class="btn btn-soft" id="ed-cancel">' + esc(L("रद्द", "Cancel")) + '</button>'
        + '<button class="btn btn-accent" id="ed-save">' + esc(L("सेव", "Save")) + '</button></div>');
      el.querySelector("#ed-cancel").addEventListener("click", function(){ el.remove(); });
      el.querySelector("#ed-save").addEventListener("click", function(){
        var hi = (el.querySelector("#ed-hi").value || "").trim();
        var en = (el.querySelector("#ed-en").value || "").trim();
        var sub = (el.querySelector("#ed-sub").value || "").trim();
        var pr = Number(el.querySelector("#ed-price").value || 0);
        var err = el.querySelector("#ed-err");
        if (!hi && !en){ err.textContent = L("नाम खाली नहीं हो सकता", "Name cannot be empty"); return; }
        if (isNaN(pr) || pr < 0 || pr > 2999){ err.textContent = L("दाम 0 से 2999 के बीच", "Price between 0 and 2999"); return; }
        this.disabled = true;
        SB().update("products", "id=eq." + encodeURIComponent(id), {
          title_hi: hi, title_en: en, subject: sub, price: pr, is_free: pr === 0
        }).then(function(){ el.remove(); S.items = null; routeAgain(); })
          .catch(function(e){ el.querySelector("#ed-save").disabled = false; err.textContent = etext(e); });
      });
    });
  }

  function deleteProduct(btn){
    var id = btn.getAttribute("data-sh-del");
    var pdf = btn.getAttribute("data-sh-pdf") || "";
    var cover = btn.getAttribute("data-sh-cover") || "";
    var title = btn.getAttribute("data-sh-title") || "";
    var ok = window.confirm(L("यह नोट और इसकी PDF हमेशा के लिए delete हो जाएगी — " + title + ". पक्का?", "This note and its PDF will be deleted for ever — " + title + ". Sure?"));
    if (!ok) return;
    btn.disabled = true;
    SB().remove("notes-pdf", [pdf]).catch(function(){})
      .then(function(){ return SB().remove("covers", [cover]).catch(function(){}); })
      .then(function(){ return SB().del("products", "id=eq." + encodeURIComponent(id)); })
      .then(function(){ S.items = null; routeAgain(); })
      .catch(function(e){ btn.disabled = false; alert(etext(e)); });
  }

  function deleteBundle(btn){
    var id = btn.getAttribute("data-sh-bdel");
    var title = btn.getAttribute("data-sh-btitle") || "";
    var ok = window.confirm(L("यह सेट हट जाएगा — " + title + ". अंदर के नोट्स बने रहेंगे, सिर्फ़ सेट खत्म होगा। पक्का?", "This set will be deleted — " + title + ". The notes inside stay; only the set goes. Sure?"));
    if (!ok) return;
    btn.disabled = true;
    SB().del("bundle_items", "bundle_id=eq." + encodeURIComponent(id))
      .then(function(){ return SB().del("bundles", "id=eq." + encodeURIComponent(id)); })
      .then(function(){ routeAgain(); })
      .catch(function(e){ btn.disabled = false; var e6 = document.getElementById("sh-e"); if (e6) e6.textContent = etext(e); });
  }

  function routeAgain(){ if (window.__route) window.__route(); }

  /* ---------- clicks ---------- */
  document.addEventListener("click", function(e){
    var t = e.target.closest ? e.target : null;
    if (!t) return;
    var out = t.closest("[data-sh-out]");
    if (out){ SB().signOut().then(function(){ reset(); routeAgain(); }); return; }
    var open = t.closest("[data-sh-open]");
    if (open){ openPdf(open.getAttribute("data-sh-open")); return; }
    var hide = t.closest("[data-sh-hide]");
    if (hide){
      var id = hide.getAttribute("data-sh-hide");
      var st = hide.getAttribute("data-sh-status");
      var next = st === "live" ? "hidden" : "live";
      hide.disabled = true;
      SB().update("products", "id=eq." + encodeURIComponent(id), { status: next }).then(function(){
        S.items = null; routeAgain();
      }).catch(function(err){
        hide.disabled = false;
        var e2 = document.getElementById("sh-e");
        if (e2) e2.textContent = etext(err);
      });
      return;
    }
    var ed = t.closest("[data-sh-edit]");
    if (ed){ editProduct(ed.getAttribute("data-sh-edit")); return; }
    var dl = t.closest("[data-sh-del]");
    if (dl){ deleteProduct(dl); return; }
    var setFree = t.closest("[data-set-free]");
    if (setFree){
      var sfId = setFree.getAttribute("data-set-free");
      var sfMsg = function(txt){ var el = document.getElementById("set-e"); if (el) el.textContent = txt; };
      if (!SB() || !SB().signedIn()){ sfMsg(L("पहले लॉगिन करो", "Log in first")); return; }
      setFree.disabled = true;
      SB().rpc("claim_free_bundle", { p_bundle: sfId }).then(function(ok){
        setFree.disabled = false;
        sfMsg(ok ? L("✓ सेट मेरे नोट्स में जुड़ गया", "✓ Set added to My Notes")
                 : L("नहीं हो पाया — फिर कोशिश करो", "Could not do it — try again"));
      }).catch(function(err){ setFree.disabled = false; sfMsg(etext(err)); });
      return;
    }
    var setOpen = t.closest("[data-set-code]");
    if (setOpen){
      var soId = setOpen.getAttribute("data-set-code");
      var soMsg = function(txt){ var el = document.getElementById("set-e"); if (el) el.textContent = txt; };
      var soInp = document.getElementById("set-code");
      var soCode = ((soInp && soInp.value) || "").trim();
      if (soCode.length < 3){ soMsg(L("code डालो", "Enter the code")); return; }
      if (!SB() || !SB().signedIn()){ soMsg(L("पहले लॉगिन करो", "Log in first")); return; }
      setOpen.disabled = true;
      SB().rpc("claim_code_bundle", { p_bundle: soId, p_code: soCode }).then(function(ok){
        setOpen.disabled = false;
        soMsg(ok ? L("✓ सेट खुल गया — मेरे नोट्स देखो", "✓ Set unlocked — see My Notes")
                 : L("code गलत है — फिर देखो", "That code is wrong — check again"));
      }).catch(function(err){ setOpen.disabled = false; soMsg(etext(err)); });
      return;
    }
    var bhide = t.closest("[data-sh-bhide]");
    if (bhide){
      var bid = bhide.getAttribute("data-sh-bhide");
      var bst = bhide.getAttribute("data-sh-bstatus");
      var bnext = bst === "live" ? "hidden" : "live";
      bhide.disabled = true;
      SB().update("bundles", "id=eq." + encodeURIComponent(bid), { status: bnext }).then(function(){ routeAgain(); })
        .catch(function(err){ bhide.disabled = false; var e5 = document.getElementById("sh-e"); if (e5) e5.textContent = etext(err); });
      return;
    }
    var bdel = t.closest("[data-sh-bdel]");
    if (bdel){ deleteBundle(bdel); return; }
    var blk = t.closest("[data-sh-block]");
    if (blk){
      var uid = blk.getAttribute("data-sh-block");
      var cur = blk.getAttribute("data-sh-b") === "1";
      blk.disabled = true;
      SB().rpc("admin_set_blocked", { p_user: uid, p_blocked: !cur }).then(function(){ routeAgain(); })
        .catch(function(err){ blk.disabled = false; var e3 = document.getElementById("sh-e"); if (e3) e3.textContent = etext(err); });
      return;
    }
    var qrl = t.closest("[data-sh-qr]");
    if (qrl){
      e.preventDefault();
      var val = qrl.getAttribute("data-sh-qr");
      var kind = qrl.getAttribute("data-sh-kind");
      if (kind === "upi"){
        try { navigator.clipboard.writeText(val); } catch(err){}
        qrl.textContent = L("कॉपी: ", "Copied: ") + val;
        return;
      }
      SB().sign("payout-qr", val, 600).then(function(u){
        if (u) window.open(u, "_blank");
        else alert(L("QR नहीं खुला", "Could not open the QR"));
      }).catch(function(){ alert(L("QR नहीं खुला", "Could not open the QR")); });
      return;
    }
    var pay = t.closest("[data-sh-payout]");
    if (pay){
      var tid = pay.getAttribute("data-sh-payout");
      var amt = Number(pay.getAttribute("data-sh-amt") || 0);
      var nm = pay.getAttribute("data-sh-nm") || "";
      if (!amt) return;
      pay.disabled = true;
      SB().insert("payouts", { teacher_id: tid, amount: amt, note: "manual" }).then(function(row){
        var pid = row && row.id;
        if (!pid) return;
        return SB().select("products", "select=id&teacher_id=eq." + encodeURIComponent(tid)).then(function(ps){
          var ids = (ps || []).map(function(x){ return x.id; });
          if (!ids.length) return;
          return SB().select("purchases", "select=id&payout_id=is.null&status=eq.paid&product_id=in.(" + ids.map(encodeURIComponent).join(",") + ")")
            .then(function(rows){
              var bids = (rows || []).map(function(r){ return r.id; });
              if (!bids.length) return;
              return SB().update("purchases", "id=in.(" + bids.join(",") + ")", { payout_id: pid });
            });
        });
      }).then(function(){ routeAgain(); })
        .catch(function(err){ pay.disabled = false; var e4 = document.getElementById("sh-e"); if (e4) e4.textContent = etext(err); });
      return;
    }
  });

  /* ---------- router ---------- */
  function handle(p, ctx){
    if (p[0] === "buy" && p[1]){ S.ctx = ctx; buyPage(ctx, p[1]); return true; }
    if (p[0] === "admin"){ S.ctx = ctx; admin(ctx); return true; }
    return false;
  }

  window.SHOP = {
    handle: handle, load: load, find: find, getOne: getOne,
    library: library, items: function(){ return S.items || []; },
    authCard: authCard, bindAuth: bindAuth, prof: prof, reset: reset,
    whoBar: whoBar, css: css, ready: ready, money: money,
    openPdf: openPdf, routeAgain: routeAgain,
    isAdmin: function(){ return !!(S.prof && S.prof.role === "admin"); }
  };
})();
