/* =====================================================================
   Topper Notes — Teacher section (route #/creator)
   Login (Supabase auth ka structure) + 3-step upload + saaf dashboard.
   Supabase key khaali ho to demo mode: ek demo teacher, demo bikri.
   Koi asli payment / Razorpay code nahi — payout sirf hisaab (dikhawa).
   ===================================================================== */
(function(){
  var SESS_KEY = "topperNotes.creator.v1";
  var PROD_KEY = "topperNotes.creatorProducts.v1";
  var CFG = window.MARKET_CONFIG || {};
  var C = null;

  function en(){ return !!(C && C.lang === "en"); }
  function L(hi, e){ return en() ? e : hi; }
  function esc(s){ return C.esc(String(s == null ? "" : s)); }
  function rd(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  function wr(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function cloud(){ return !!(CFG.supabaseUrl && CFG.supabaseAnonKey); }
  function sess(){ return rd(SESS_KEY, null); }
  function products(){ return rd(PROD_KEY, []); }
  function money(n){ return "₹" + n; }

  var COMMISSION = 15;

  /* own: true = Topper Notes (Karan) ka apna notes — uspar koi commission nahi.
     own: false = doosre teacher ka notes — 15% platform, 85% teacher. */
  var SALES = [];   /* asli bikri yahan aayegi (Supabase) */
  function cut(a, own){ return own ? 0 : Math.round(a * COMMISSION / 100); }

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
      ".cr-sale.paid .dot{background:var(--line)}",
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
      ".cr-in{width:100%;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:13px;padding:13px;font:inherit;font-size:14.5px;outline:none}",
      ".cr-in:focus{border-color:var(--accent)}",
      ".cr-in.bad{border-color:var(--bad)}",
      ".cr-err{font-size:11.5px;color:var(--bad);margin:5px 0 0}",
      ".cr-file{display:block;width:100%;font-size:12px;color:var(--muted);border:1px dashed var(--line);border-radius:13px;padding:12px;background:var(--card)}",
      ".cr-nav{display:flex;gap:8px;margin-top:4px}",
      ".cr-nav .btn{flex:1}",
      ".cr-ok{text-align:center;padding:26px 10px 6px}",
      ".cr-ok .ic{width:56px;height:56px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:24px}",
      ".cr-ok b{display:block;font-size:16px;margin-bottom:6px}",
      ".cr-ok span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".cr-pill{display:inline-block;font-size:9.5px;font-weight:800;border-radius:999px;padding:2px 8px;margin-left:6px;background:var(--soft);color:var(--accent);border:1px solid var(--soft-line);white-space:nowrap}",
      ".cr-pill.paid{background:var(--bg);color:var(--muted);border-color:var(--line)}",
      ".cr-empty{text-align:center;padding:22px 8px 8px}",
      ".cr-empty .cr-eic{width:52px;height:52px;margin:0 auto 10px;border-radius:16px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".cr-empty .cr-eic svg{width:24px;height:24px}",
      ".cr-empty b{display:block;font-size:14.5px;margin-bottom:5px}",
      ".cr-empty span{display:block;font-size:12px;color:var(--muted);line-height:1.6}",
      ".cr-tag{display:inline-block;font-size:9.5px;font-weight:800;letter-spacing:.2px;border-radius:999px;padding:2px 7px;background:var(--soft);color:var(--accent);border:1px solid var(--soft-line)}"
    ].join("");
    document.head.appendChild(st);
  }

  function who(name){
    return '<div class="cr-who"><div class="cr-av">' + esc((name || "T").trim().slice(0, 1).toUpperCase()) + '</div>'
      + '<div><div class="n">' + esc(name) + '</div><div class="e">' + esc(L("टीचर", "Teacher")) + '</div></div>'
      + '<button class="cr-out">' + esc(L("लॉगआउट", "Log out")) + '</button></div>';
  }

  /* ---------- login ---------- */
  function login(ctx){
    C = ctx; css();
    var demo = !cloud();
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/explore">' + ctx.I.back + ' ' + esc(ctx.t("market")) + '</a>'
      +   '<h1 class="ptitle">' + esc(L("टीचर", "Teacher")) + '</h1>'
      +   '<p class="cr-lead">' + esc(L("अपने नोट्स बेचो — यहाँ से नोट्स अपलोड करो और बिक्री का हिसाब देखो।", "Sell your notes — upload them here and see your sales.")) + '</p>'
      +   '<div class="card">'
      +     (demo
              ? '<div class="cr-f"><label>' + esc(L("तुम्हारा नाम", "Your name")) + '</label><input class="cr-in" id="cr-name" placeholder="' + esc(L("जैसे: राहुल कुमार", "e.g. Rahul Kumar")) + '" autocomplete="name"></div>'
                + '<div class="cr-f"><label>' + esc(L("ईमेल", "Email")) + '</label><input class="cr-in" id="cr-email" type="email" placeholder="teacher@email.com" autocomplete="email"></div>'
                + '<div class="cr-err" id="cr-logerr"></div>'
                + '<button class="btn btn-accent" id="cr-demo">' + esc(L("लॉगिन करो", "Log in")) + '</button>'
                + '<div class="cr-note" style="margin:12px 0 0">' + esc(L("लॉगिन अभी सिर्फ़ इस फोन में सेव होता है। ऑनलाइन अकाउंट (Supabase) जुड़ते ही सब जगह चलेगा।", "Login is saved on this phone only for now. When the online account (Supabase) is connected it works everywhere.")) + '</div>'
              : '<div class="cr-f"><label>' + esc(L("ईमेल", "Email")) + '</label><input class="cr-in" id="cr-email" type="email" autocomplete="email" placeholder="teacher@email.com"></div>'
                + '<div class="cr-f"><label>' + esc(L("पासवर्ड", "Password")) + '</label><input class="cr-in" id="cr-pass" type="password" autocomplete="current-password" placeholder="••••••••"></div>'
                + '<button class="btn btn-accent" id="cr-login">' + esc(L("लॉगिन", "Log in")) + '</button>')
      +   '</div>'
      +   '<div class="hint">' + esc(L("लॉगिन Supabase से होगा (ईमेल + पासवर्ड)।", "Login runs on Supabase (email + password).")) + '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");
    var d = document.getElementById("cr-demo");
    if (d) d.addEventListener("click", function(){
      var nm = (document.getElementById("cr-name") || {}).value || "";
      var em = (document.getElementById("cr-email") || {}).value || "";
      nm = nm.trim(); em = em.trim();
      var err = document.getElementById("cr-logerr");
      if (nm.length < 2){ if (err){ err.textContent = L("अपना नाम लिखो", "Write your name"); } return; }
      if (em && !/^\S+@\S+\.\S+$/.test(em)){ if (err){ err.textContent = L("ईमेल सही नहीं लग रहा", "That email does not look right"); } return; }
      wr(SESS_KEY, { name: nm, email: em, demo: false });
      location.hash = "#/creator"; if (window.__route) window.__route();
    });
  }

  /* ---------- dashboard ---------- */
  function dash(ctx){
    C = ctx; css();
    var s = sess() || { name: "", demo: false };
    var total = 0, commission = 0, pendingNet = 0, paidNet = 0;
    SALES.forEach(function(x){
      var c = cut(x.amt, x.own), net = x.amt - c;
      total += x.amt; commission += c;
      if (x.st === "paid") paidNet += net; else pendingNet += net;
    });
    var mine = products();

    var nums = '<div class="cr-3">'
      + '<div class="cr-num"><div class="v">' + money(total) + '</div><div class="k">' + esc(L("कुल बिक्री", "Total sales")) + '</div></div>'
      + '<div class="cr-num"><div class="v">' + money(commission) + '</div><div class="k">' + esc(L("कमीशन कटा", "Commission")) + '</div></div>'
      + '<div class="cr-num big"><div class="v">' + money(pendingNet) + '</div><div class="k">' + esc(L("मिलना बाकी", "Pending payout")) + '</div></div>'
      + '</div>'
      + '<div class="cr-hintline">' + esc(L("अपने नोट्स पर 100% तुम्हारा · दूसरे teachers के नोट्स पर " + COMMISSION + "% ऐप का। पेमेंट सिस्टम अभी बंद है — यह सिर्फ़ हिसाब है।", "Your own notes: 100% yours · other teachers' notes: " + COMMISSION + "% to the app. Payouts are off for now — this is only the calculation.")) + '</div>';

    rows = SALES.map(function(x){
      var c = cut(x.amt, x.own), net = x.amt - c;
      var paidRow = x.st === "paid";
      var share = x.own ? L("तुम्हारा 100%", "100% yours") : (L("तुम्हारा " + money(net) + " (" + money(c) + " कमीशन)", "your " + money(net) + " (" + money(c) + " commission)"));
      var line2 = (en()
        ? (x.d.en + " · sold for " + money(x.amt) + " · " + share + " · ")
        : (x.d.hi + " · " + money(x.amt) + " में बिका · " + share + " · "))
        + (paidRow ? L("मिल गया", "paid") : L("बाकी", "pending"));
      return '<div class="cr-sale' + (paidRow ? " paid" : "") + '">'
        + '<i class="dot"></i>'
        + '<div class="body"><div class="l1">' + esc((C && C.medium === "en") ? x.p.en : x.p.hi) + '</div>'
        + '<div class="l2">' + esc(line2.replace(/ · (pending|paid)$/, "")) + '<span class="cr-pill' + (paidRow ? " paid" : "") + '">' + esc(paidRow ? L("मिल गया", "paid") : L("बाकी", "pending")) + '</span></div></div>'
        + '<div class="amt">' + money(net) + '</div></div>';
    }).join("");

    if (!SALES.length){
      rows = '<div class="cr-empty">'
        + '<div class="cr-eic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 19V5m0 14h16"/><path d="M8 15l3-4 3 3 4-6"/></svg></div>'
        + '<b>' + esc(L("अभी कोई बिक्री नहीं", "No sales yet")) + '</b>'
        + '<span>' + esc(L("नोट्स अपलोड करो — बिक्री होते ही यहाँ हिसाब दिखेगा।", "Upload your notes — sales will show up here.")) + '</span>'
        + '</div>';
    }
    var plist = mine.length
      ? mine.map(function(p){
          return '<div class="cr-sale"><i class="dot"></i><div class="body"><div class="l1">' + esc(p.title) + '</div>'
            + '<div class="l2">' + esc([p.subject, p.exam, p.cls].filter(Boolean).join(" · ")) + '</div></div>'
            + '<div class="amt">' + (p.price ? money(p.price) : esc(L("फ्री", "Free"))) + '</div></div>';
        }).join("")
      : '<p style="margin:0;font-size:12.5px;color:var(--muted)">' + esc(L("अभी कोई नोट्स अपलोड नहीं किया।", "No notes uploaded yet.")) + '</p>';

    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/explore">' + ctx.I.back + ' ' + esc(ctx.t("market")) + '</a>'
      +   who(s.name)
      +   '<p class="cr-lead">' + esc(L("यहाँ तुम्हारे नोट्स और उनकी बिक्री का हिसाब है।", "Your notes and their sales, all in one place.")) + '</p>'
      +   ''
      +   nums
      +   '<a class="btn btn-accent" href="#/creator/new" style="margin:0 0 18px">+ ' + esc(L("नया नोट्स अपलोड करो", "Upload new notes")) + '</a>'
      +   '<div class="card"><h3>' + esc(L("कौन-कौन बिका", "Sales")) + '</h3>' + rows + '</div>'
      +   '<div class="card"><h3>' + esc(L("मेरे नोट्स", "My notes")) + '</h3>' + plist + '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");
  }

  /* ---------- 3-step upload ---------- */
  var SUBJECTS = ["Maths", "Physics", "Chemistry", "English", "Hindi", "GK/GS", "Computer", "Other"];
  var EXAMS = ["SSC CGL", "SSC GD", "JEE Main", "JEE Advanced", "NEET", "Board 10", "Board 12", "B.Com", "Other"];
  var CLASSES = ["Class 9", "Class 10", "Class 11", "Class 12", "Graduation", "Other"];

  function opts(arr){
    return '<option value="">' + esc(L("चुनो", "Select")) + '</option>' + arr.map(function(x){
      return '<option value="' + esc(x) + '">' + esc(x) + '</option>';
    }).join("");
  }

  var DRAFT = { step: 1, title: "", subject: "", exam: "", cls: "", price: "0", pdf: "", yt: "" };

  function stepsBar(n){
    return '<div class="cr-step"><span>' + n + '/3</span>'
      + '<i class="' + (n >= 1 ? "on" : "") + '"></i><i class="' + (n >= 2 ? "on" : "") + '"></i><i class="' + (n >= 3 ? "on" : "") + '"></i></div>';
  }

  function form(ctx, step){
    C = ctx; css();
    DRAFT.step = step || 1;
    var body = "";

    if (DRAFT.step === 1){
      body = '<div class="cr-f"><label for="cr-title">' + esc(L("नोट्स का नाम", "Notes name")) + ' *</label>'
        + '<input class="cr-in" id="cr-title" value="' + esc(DRAFT.title) + '" placeholder="' + esc(L("जैसे: SSC CGL Maths — पूरा कोर्स", "e.g. SSC CGL Maths — full course")) + '" autocomplete="off">'
        + '<div class="cr-err" id="e-title"></div></div>'
        + '<div class="cr-f"><label for="cr-subject">' + esc(L("विषय", "Subject")) + ' *</label><select class="cr-in" id="cr-subject">' + opts(SUBJECTS) + '</select><div class="cr-err" id="e-subject"></div></div>'
        + '<div class="cr-f"><label for="cr-exam">' + esc(L("परीक्षा", "Exam")) + '</label><select class="cr-in" id="cr-exam">' + opts(EXAMS) + '</select></div>'
        + '<div class="cr-f"><label for="cr-cls">' + esc(L("क्लास", "Class")) + '</label><select class="cr-in" id="cr-cls">' + opts(CLASSES) + '</select></div>'
        + '<div class="cr-f"><label for="cr-price">' + esc(L("दाम (₹)", "Price (₹)")) + '<span class="hint2">' + esc(L("0 = फ्री · 0 से 2999", "0 = free · 0 to 2999")) + '</span></label>'
        + '<input class="cr-in" id="cr-price" type="number" inputmode="numeric" min="0" max="2999" step="1" value="' + esc(DRAFT.price) + '">'
        + '<div class="cr-err" id="e-price"></div></div>';
    } else if (DRAFT.step === 2){
      body = '<div class="cr-f"><label for="cr-pdf">' + esc(L("PDF का लिंक", "PDF link")) + ' *</label>'
        + '<input class="cr-in" id="cr-pdf" value="' + esc(DRAFT.pdf) + '" placeholder="https://drive.google.com/…" autocomplete="off" inputmode="url">'
        + '<div class="cr-err" id="e-pdf"></div></div>'
        + '<div class="cr-f"><label>' + esc(L("या फाइल चुनो", "Or pick a file")) + '</label>'
        + '<input class="cr-file" id="cr-file" type="file" accept="application/pdf"></div>';
    } else {
      body = '<div class="cr-f"><label for="cr-yt">' + esc(L("YouTube लिंक", "YouTube link")) + '<span class="hint2">' + esc(L("1, वैकल्पिक", "1, optional")) + '</span></label>'
        + '<input class="cr-in" id="cr-yt" value="' + esc(DRAFT.yt) + '" placeholder="https://youtu.be/…" autocomplete="off" inputmode="url">'
        + '<div class="cr-err" id="e-yt"></div></div>'
        + '<div class="cr-note">' + esc(L("पब्लिश करने पर नोट्स सिर्फ़ इस फोन में सेव होगा।", "Publishing saves the notes on this phone only.")) + '</div>';
    }

    var nav = '<div class="cr-nav">'
      + (DRAFT.step > 1 ? '<button class="btn btn-soft" id="cr-back">' + esc(L("पीछे", "Back")) + '</button>' : '')
      + '<button class="btn btn-accent" id="cr-next">' + esc(DRAFT.step === 3 ? L("पब्लिश करो", "Publish") : L("आगे", "Next")) + '</button>'
      + '</div>';

    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/creator">' + ctx.I.back + ' ' + esc(L("टीचर", "Teacher")) + '</a>'
      +   '<h1 class="ptitle">' + esc(L("नया नोट्स", "New notes")) + '</h1>'
      +   '<p class="cr-lead">' + esc(L("तीन छोटे कदम — नाम और दाम, फिर PDF, फिर वीडियो।", "Three short steps — name and price, then PDF, then video.")) + '</p>'
      +   stepsBar(DRAFT.step)
      +   '<div class="card">' + body + nav + '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");

    function keep(){
      if (document.getElementById("cr-title")) DRAFT.title = document.getElementById("cr-title").value;
      if (document.getElementById("cr-subject")) DRAFT.subject = document.getElementById("cr-subject").value;
      if (document.getElementById("cr-exam")) DRAFT.exam = document.getElementById("cr-exam").value;
      if (document.getElementById("cr-cls")) DRAFT.cls = document.getElementById("cr-cls").value;
      if (document.getElementById("cr-price")) DRAFT.price = document.getElementById("cr-price").value;
      if (document.getElementById("cr-pdf")) DRAFT.pdf = document.getElementById("cr-pdf").value;
      if (document.getElementById("cr-yt")) DRAFT.yt = document.getElementById("cr-yt").value;
    }
    var back = document.getElementById("cr-back");
    if (back) back.addEventListener("click", function(){ keep(); form(ctx, DRAFT.step - 1); });
    /* step ka apna URL — phone ka back button bhi kaam karta hai */

    document.getElementById("cr-next").addEventListener("click", function(){
      keep();
      if (DRAFT.step === 1){
        var ok = true;
        var t = (DRAFT.title || "").trim();
        var pe = document.getElementById("e-title");
        if (t.length < 3){ pe.textContent = L("नाम लिखो (कम से कम 3 अक्षर)", "Write a name (at least 3 letters)"); document.getElementById("cr-title").classList.add("bad"); ok = false; }
        else pe.textContent = "";
        var se = document.getElementById("e-subject");
        if (!DRAFT.subject){ se.textContent = L("विषय चुनो", "Pick a subject"); document.getElementById("cr-subject").classList.add("bad"); ok = false; }
        else se.textContent = "";
        var pv = (DRAFT.price || "").trim(), price = Number(pv), pex = document.getElementById("e-price");
        if (pv === "" || isNaN(price)){ pex.textContent = L("दाम लिखो (0 से 2999)", "Enter a price (0 to 2999)"); ok = false; }
        else if (price < 0 || price > 2999){ pex.textContent = L("दाम 0 से 2999 के बीच रखो", "Price must be between 0 and 2999"); ok = false; }
        else if (Math.round(price) !== price){ pex.textContent = L("पूरे रुपये लिखो", "Use whole rupees"); ok = false; }
        else pex.textContent = "";
        if (!ok) return;
        DRAFT.title = t; form(ctx, 2);
        return;
      }
      if (DRAFT.step === 2){
        var file = document.getElementById("cr-file").files[0];
        var pdf = (DRAFT.pdf || "").trim();
        var e = document.getElementById("e-pdf");
        if (!pdf && !file){ e.textContent = L("PDF लिंक या फाइल डालो — इसके बिना पब्लिश नहीं होगा", "Add a PDF link or file — publishing needs one"); return; }
        if (pdf && !/^https?:\/\/\S+$/i.test(pdf)){ e.textContent = L("लिंक https:// से शुरू होना चाहिए", "Link must start with https://"); return; }
        e.textContent = ""; DRAFT.pdf = pdf; DRAFT.fileName = file ? file.name : ""; form(ctx, 3);
        return;
      }
      var yt = (DRAFT.yt || "").trim();
      var ey = document.getElementById("e-yt");
      if (yt && !/^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{6,}/i.test(yt)){
        ey.textContent = L("YouTube लिंक सही नहीं लग रहा", "That does not look like a YouTube link"); return;
      }
      ey.textContent = "";
      var l = products();
      l.push({
        id: "p" + Date.now(), title: DRAFT.title.trim(), subject: DRAFT.subject, exam: DRAFT.exam, cls: DRAFT.cls,
        price: Number(DRAFT.price), pdf: DRAFT.pdf || DRAFT.fileName || "", yt: yt, date: new Date().toISOString().slice(0, 10)
      });
      wr(PROD_KEY, l);
      DRAFT = { step: 1, title: "", subject: "", exam: "", cls: "", price: "0", pdf: "", yt: "" };
      ctx.app.innerHTML = ctx.head()
        + '<div class="wrap" style="padding-top:16px">'
        +   '<div class="cr-ok"><div class="ic">✓</div>'
        +     '<b>' + esc(L("नोट्स जुड़ गया", "Notes added")) + '</b>'
        +     '<span>' + esc(L("यह सिर्फ़ इस फोन में सेव हुआ है। Supabase जुड़ने पर सबको दिखेगा।", "Saved on this phone only. Once Supabase is connected it goes live for everyone.")) + '</span>'
        +     '<a class="btn btn-accent" href="#/creator">' + esc(L("डैशबोर्ड देखो", "See dashboard")) + '</a>'
        +     '<div style="height:10px"></div>'
        +     '<a class="btn btn-soft" href="#/creator/new">' + esc(L("एक और जोड़ो", "Add another")) + '</a>'
        +   '</div></div>' + ctx.foot() + ctx.tabs("market");
      window.scrollTo(0, 0);
    });
  }

  function handle(p, ctx){
    if (p[0] !== "creator") return false;
    if (p[1] === "new"){
      if (!sess()){ login(ctx); return true; }
      var st = Number(p[2]);
      form(ctx, (st >= 1 && st <= 3) ? st : (DRAFT.step || 1));
      return true;
    }
    if (sess()) dash(ctx); else login(ctx);
    return true;
  }

  document.addEventListener("click", function(e){
    var b = e.target.closest ? e.target.closest(".cr-out") : null;
    if (!b) return;
    try { localStorage.removeItem(SESS_KEY); } catch(err){}
    location.hash = "#/creator"; if (window.__route) window.__route();
  });

  window.CREATOR = { handle: handle };
})();
