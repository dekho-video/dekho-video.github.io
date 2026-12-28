/* =====================================================================
   Topper Notes — Screen 4: क्रिएटर / Creator
   Login (Supabase auth ka structure) + notes upload form + sales dashboard.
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

  var COMMISSION = 15; /* percent — Topper Notes ka hissa */

  /* demo bikri — sirf dikhane ke liye */
  var DEMO_SALES = [
    { p: { hi: "SSC CGL Maths — पूरा कोर्स नोट्स", en: "SSC CGL Maths — full course notes" }, d: { hi: "26 दिसंबर", en: "26 Dec" }, amt: 199, st: "pending" },
    { p: { hi: "SSC English — Grammar + Vocab", en: "SSC English — grammar + vocab" }, d: { hi: "25 दिसंबर", en: "25 Dec" }, amt: 99, st: "pending" },
    { p: { hi: "SSC CGL Maths — पूरा कोर्स नोट्स", en: "SSC CGL Maths — full course notes" }, d: { hi: "22 दिसंबर", en: "22 Dec" }, amt: 199, st: "paid" },
    { p: { hi: "SSC GK/GS वन-लाइनर", en: "SSC GK/GS one-liners" }, d: { hi: "19 दिसंबर", en: "19 Dec" }, amt: 0, st: "paid" }
  ];

  function money(n){ return "₹" + n; }
  function cut(amt){ return Math.round(amt * COMMISSION / 100); }

  /* ---------- CSS ---------- */
  function css(){
    if (document.getElementById("cr-css")) return;
    var st = document.createElement("style");
    st.id = "cr-css";
    st.textContent = [
      ".cr-note{background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:9px 12px;font-size:11.5px;line-height:1.5;margin:0 0 12px}",
      ".cr-stats{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 12px}",
      ".cr-st{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px 14px;box-shadow:var(--sh-s)}",
      ".cr-st .k{font-size:11px;color:var(--muted);font-weight:700;line-height:1.3}",
      ".cr-st .v{font-size:21px;font-weight:800;letter-spacing:-.5px;margin-top:4px}",
      ".cr-st .s{font-size:10.5px;color:var(--muted);margin-top:1px}",
      ".cr-st.hi .v{color:var(--accent)}",
      ".cr-row{display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid var(--line);font-size:13px}",
      ".cr-row:last-child{border-bottom:0}",
      ".cr-row .l{flex:1;min-width:0;font-weight:600;line-height:1.35}",
      ".cr-row .d{font-size:10.5px;color:var(--muted);font-weight:500;margin-top:2px}",
      ".cr-row .a{font-weight:800;font-size:13.5px;white-space:nowrap}",
      ".cr-tag{font-size:9.5px;font-weight:800;letter-spacing:.2px;border-radius:999px;padding:3px 8px;white-space:nowrap}",
      ".cr-tag.pending{background:var(--soft);color:var(--accent);border:1px solid var(--soft-line)}",
      ".cr-tag.paid{background:var(--bg);color:var(--muted);border:1px solid var(--line)}",
      ".cr-f{margin:0 0 13px}",
      ".cr-f label{display:block;font-size:12px;font-weight:800;margin:0 0 6px}",
      ".cr-f .hint2{font-size:10.5px;color:var(--muted);font-weight:500;margin-left:4px}",
      ".cr-in{width:100%;border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:13px;padding:12px 13px;font:inherit;font-size:14px;outline:none}",
      ".cr-in:focus{border-color:var(--accent)}",
      ".cr-err{font-size:11.5px;color:var(--bad);margin:5px 0 0;min-height:0}",
      ".cr-in.bad{border-color:var(--bad)}",
      ".cr-file{display:block;width:100%;font-size:12px;color:var(--muted);border:1px dashed var(--line);border-radius:13px;padding:11px 12px;background:var(--bg)}",
      ".cr-ok{text-align:center;padding:26px 10px 6px}",
      ".cr-ok .ic{width:56px;height:56px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center;margin:0 auto 12px;font-size:24px}",
      ".cr-ok b{display:block;font-size:16px;margin-bottom:6px}",
      ".cr-ok span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".cr-who{display:flex;align-items:center;gap:11px;margin:0 0 14px}",
      ".cr-av{width:44px;height:44px;border-radius:14px;background:var(--accent);color:var(--bg);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:15px}",
      ".cr-who .n{font-weight:800;font-size:15px}",
      ".cr-who .e{font-size:11px;color:var(--muted)}",
      ".cr-out{margin-left:auto;border:1px solid var(--line);background:var(--card);color:var(--muted);border-radius:11px;padding:8px 11px;font:inherit;font-size:11.5px;font-weight:800;cursor:pointer}"
    ].join("");
    document.head.appendChild(st);
  }

  function who(name){
    var ini = (name || "T").trim().slice(0, 1).toUpperCase();
    return '<div class="cr-who"><div class="cr-av">' + esc(ini) + '</div>'
      + '<div><div class="n">' + esc(name) + '</div><div class="e">' + esc(L("क्रिएटर", "Creator")) + '</div></div>'
      + '<button class="cr-out">' + esc(L("लॉगआउट", "Log out")) + '</button></div>';
  }

  /* ---------- login ---------- */
  function login(ctx){
    C = ctx;
    css();
    var demo = !cloud();
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/">' + ctx.I.back + ' ' + esc(ctx.t("home")) + '</a>'
      +   '<h1 class="ptitle">' + esc(L("क्रिएटर", "Creator")) + '</h1>'
      +   '<div class="pmeta">' + esc(L("टीचर के तौर पर लॉगिन करो — नोट्स अपलोड करो, बिक्री देखो।", "Log in as a teacher — upload notes and see your sales.")) + '</div>'
      +   '<div class="card">'
      +     (demo
              ? '<div class="cr-note">' + esc(L("Supabase key नहीं जुड़ी है, इसलिए डेमो लॉगिन चालू है।", "Supabase key is not connected, so demo login is on.")) + '</div>'
                + '<button class="btn btn-accent" id="cr-demo">' + esc(L("डेमो लॉगिन करो (Rahul Sir)", "Demo login (Rahul Sir)")) + '</button>'
              : '<div class="cr-f"><label>' + esc(L("ईमेल", "Email")) + '</label><input class="cr-in" id="cr-email" type="email" autocomplete="email" placeholder="teacher@email.com"></div>'
                + '<div class="cr-f"><label>' + esc(L("पासवर्ड", "Password")) + '</label><input class="cr-in" id="cr-pass" type="password" autocomplete="current-password" placeholder="••••••••"></div>'
                + '<button class="btn btn-accent" id="cr-login">' + esc(L("लॉगिन", "Log in")) + '</button>'
                + '<div class="cr-err" id="cr-logerr"></div>')
      +   '</div>'
      +   '<div class="hint">' + esc(L("लॉगिन Supabase से होगा (ईमेल + पासवर्ड)।", "Login runs on Supabase (email + password).")) + '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");

    var d = document.getElementById("cr-demo");
    if (d) d.addEventListener("click", function(){
      wr(SESS_KEY, { name: "Rahul Sir", email: "rahul@demo.local", demo: true });
      location.hash = "#/creator"; if (window.__route) window.__route();
    });
  }

  /* ---------- dashboard ---------- */
  function dash(ctx){
    C = ctx;
    css();
    var s = sess() || { name: "Rahul Sir", demo: true };
    var total = 0, paid = 0, pending = 0;
    DEMO_SALES.forEach(function(x){
      total += x.amt;
      if (x.st === "paid") paid += x.amt; else pending += x.amt;
    });
    var mine = products();

    var stats = '<div class="cr-stats">'
      + '<div class="cr-st"><div class="k">' + esc(L("कुल बिक्री", "Total sales")) + '</div><div class="v">' + money(total) + '</div><div class="s">' + DEMO_SALES.length + ' ' + esc(L("बिक्री", "sales")) + '</div></div>'
      + '<div class="cr-st"><div class="k">' + esc(L("कमीशन " + COMMISSION + "%", COMMISSION + "% commission")) + '</div><div class="v">' + money(cut(total)) + '</div><div class="s">' + esc(L("Topper Notes का हिस्सा", "Topper Notes share")) + '</div></div>'
      + '<div class="cr-st hi"><div class="k">' + esc(L("मिलना बाकी", "Pending payout")) + '</div><div class="v">' + money(pending - cut(pending)) + '</div><div class="s">' + esc(L("अगले हफ्ते", "next week")) + '</div></div>'
      + '<div class="cr-st"><div class="k">' + esc(L("मिल चुका", "Paid out")) + '</div><div class="v">' + money(paid - cut(paid)) + '</div><div class="s">' + esc(L("अब तक", "so far")) + '</div></div>'
      + '</div>';

    var rows = DEMO_SALES.map(function(x){
      var net = x.amt - cut(x.amt);
      return '<div class="cr-row"><div class="l">' + esc((C && C.medium === "en") ? x.p.en : x.p.hi)
        + '<div class="d">' + esc(en() ? x.d.en : x.d.hi) + ' · ' + esc(L("कमीशन", "commission")) + ' ' + money(cut(x.amt)) + '</div></div>'
        + '<div class="a">' + money(net) + '</div>'
        + '<span class="cr-tag ' + x.st + '">' + esc(x.st === "paid" ? L("मिल गया", "Paid") : L("बाकी", "Pending")) + '</span></div>';
    }).join("");

    var plist = mine.length
      ? mine.map(function(p){
          return '<div class="cr-row"><div class="l">' + esc(p.title) + '<div class="d">' + esc([p.subject, p.exam, p.cls].filter(Boolean).join(" · ")) + '</div></div>'
            + '<div class="a">' + (p.price ? money(p.price) : esc(L("फ्री", "Free"))) + '</div>'
            + '<span class="cr-tag pending">' + esc(L("डेमो", "Demo")) + '</span></div>';
        }).join("")
      : '<p style="margin:0;font-size:12.5px;color:var(--muted)">' + esc(L("अभी कोई नोट्स अपलोड नहीं किया।", "No notes uploaded yet.")) + '</p>';

    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/explore">' + ctx.I.back + ' ' + esc(ctx.t("market")) + '</a>'
      +   who(s.name)
      +   (s.demo ? '<div class="cr-note">' + esc(L("डेमो अकाउंट — बिक्री और पेमेंट नमूना है, असली पैसा नहीं।", "Demo account — sales and payouts are samples, not real money.")) + '</div>' : "")
      +   stats
      +   '<div class="card"><h3>' + esc(L("मिलना बाकी", "Pending payout")) + ' — ' + money(pending - cut(pending)) + '</h3>'
      +     '<p style="margin:0 0 12px;font-size:12.5px;color:var(--muted)">' + esc(L("कमीशन कटने के बाद। पेमेंट सिस्टम अभी बंद है — यह सिर्फ़ हिसाब है।", "After commission. The payout system is off for now — this is only the calculation.")) + '</p>'
      +     '<button class="btn btn-soft" disabled>' + esc(L("पेमेंट जल्द", "Payout soon")) + '</button></div>'
      +   '<a class="btn btn-accent" href="#/creator/new" style="margin:0 0 18px">+ ' + esc(L("नया नोट्स अपलोड करो", "Upload new notes")) + '</a>'
      +   '<div class="card"><h3>' + esc(L("बिक्री का हिसाब", "Sales history")) + '</h3>' + rows + '</div>'
      +   '<div class="card"><h3>' + esc(L("मेरे नोट्स", "My notes")) + '</h3>' + plist + '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");
  }

  /* ---------- upload form ---------- */
  var SUBJECTS = ["Maths", "Physics", "Chemistry", "English", "Hindi", "GK/GS", "Computer", "Other"];
  var EXAMS = ["SSC CGL", "SSC GD", "JEE Main", "JEE Advanced", "NEET", "Board 10", "Board 12", "B.Com", "Other"];
  var CLASSES = ["Class 9", "Class 10", "Class 11", "Class 12", "Graduation", "Other"];

  function opts(arr, cur){
    return '<option value="">' + esc(L("चुनो", "Select")) + '</option>' + arr.map(function(x){
      return '<option value="' + esc(x) + '"' + (cur === x ? " selected" : "") + '>' + esc(x) + '</option>';
    }).join("");
  }

  function form(ctx){
    C = ctx;
    css();
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/creator">' + ctx.I.back + ' ' + esc(L("क्रिएटर", "Creator")) + '</a>'
      +   '<h1 class="ptitle">' + esc(L("नया नोट्स", "New notes")) + '</h1>'
      +   '<div class="pmeta">' + esc(L("जो भरना ज़रूरी है उसके आगे * है", "Fields marked * are required")) + '</div>'
      +   '<div class="cr-note">' + esc(L("डेमो — पब्लिश करने पर नोट्स सिर्फ़ इस फोन में सेव होगा।", "Demo — publishing saves the notes on this phone only.")) + '</div>'
      +   '<div class="card">'
      +     '<div class="cr-f"><label for="cr-title">' + esc(L("शीर्षक", "Title")) + ' *</label>'
      +       '<input class="cr-in" id="cr-title" placeholder="' + esc(L("जैसे: SSC CGL Maths — पूरा कोर्स", "e.g. SSC CGL Maths — full course")) + '" autocomplete="off">'
      +       '<div class="cr-err" id="e-title"></div></div>'
      +     '<div class="cr-f"><label for="cr-subject">' + esc(L("विषय", "Subject")) + ' *</label>'
      +       '<select class="cr-in" id="cr-subject">' + opts(SUBJECTS) + '</select><div class="cr-err" id="e-subject"></div></div>'
      +     '<div class="cr-f"><label for="cr-exam">' + esc(L("परीक्षा", "Exam")) + '</label>'
      +       '<select class="cr-in" id="cr-exam">' + opts(EXAMS) + '</select></div>'
      +     '<div class="cr-f"><label for="cr-cls">' + esc(L("क्लास", "Class")) + '</label>'
      +       '<select class="cr-in" id="cr-cls">' + opts(CLASSES) + '</select></div>'
      +     '<div class="cr-f"><label for="cr-price">' + esc(L("दाम (₹)", "Price (₹)")) + '<span class="hint2">' + esc(L("0 = फ्री · 0 से 2999", "0 = free · 0 to 2999")) + '</span></label>'
      +       '<input class="cr-in" id="cr-price" type="number" inputmode="numeric" min="0" max="2999" step="1" value="0">'
      +       '<div class="cr-err" id="e-price"></div></div>'
      +     '<div class="cr-f"><label for="cr-pdf">' + esc(L("PDF लिंक", "PDF link")) + ' *</label>'
      +       '<input class="cr-in" id="cr-pdf" placeholder="https://drive.google.com/…" autocomplete="off" inputmode="url">'
      +       '<div class="cr-err" id="e-pdf"></div></div>'
      +     '<div class="cr-f"><label>' + esc(L("या PDF फाइल चुनो", "Or pick a PDF file")) + '</label>'
      +       '<input class="cr-file" id="cr-file" type="file" accept="application/pdf"></div>'
      +     '<div class="cr-f"><label for="cr-yt">' + esc(L("YouTube लिंक (1, वैकल्पिक)", "YouTube link (1, optional)")) + '</label>'
      +       '<input class="cr-in" id="cr-yt" placeholder="https://youtu.be/…" autocomplete="off" inputmode="url">'
      +       '<div class="cr-err" id="e-yt"></div></div>'
      +     '<button class="btn btn-accent" id="cr-pub">' + esc(L("पब्लिश करो", "Publish")) + '</button>'
      +   '</div>'
      + '</div>' + ctx.foot() + ctx.tabs("market");

    var errs = {
      title: document.getElementById("e-title"),
      subject: document.getElementById("e-subject"),
      price: document.getElementById("e-price"),
      pdf: document.getElementById("e-pdf"),
      yt: document.getElementById("e-yt")
    };
    function setErr(k, msg){
      errs[k].textContent = msg || "";
      var f = document.getElementById(k === "title" ? "cr-title" : k === "subject" ? "cr-subject" : k === "price" ? "cr-price" : k === "pdf" ? "cr-pdf" : "cr-yt");
      if (f) f.classList.toggle("bad", !!msg);
      return !msg;
    }
    function ytOk(v){
      return /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)[\w-]{6,}/i.test(v);
    }

    document.getElementById("cr-pub").addEventListener("click", function(){
      var title = (document.getElementById("cr-title").value || "").trim();
      var subject = document.getElementById("cr-subject").value;
      var exam = document.getElementById("cr-exam").value;
      var cls = document.getElementById("cr-cls").value;
      var pv = (document.getElementById("cr-price").value || "").trim();
      var price = Number(pv);
      var pdf = (document.getElementById("cr-pdf").value || "").trim();
      var file = document.getElementById("cr-file").files[0];
      var yt = (document.getElementById("cr-yt").value || "").trim();
      var ok = true;

      ok = setErr("title", title.length < 3 ? L("शीर्षक लिखो (कम से कम 3 अक्षर)", "Write a title (at least 3 letters)") : "") && ok;
      ok = setErr("subject", !subject ? L("विषय चुनो", "Pick a subject") : "") && ok;
      if (pv === "" || isNaN(price)) ok = setErr("price", L("दाम लिखो (0 से 2999)", "Enter a price (0 to 2999)")) && ok;
      else if (price < 0 || price > 2999) ok = setErr("price", L("दाम 0 से 2999 के बीच रखो", "Price must be between 0 and 2999")) && ok;
      else if (Math.round(price) !== price) ok = setErr("price", L("पूरे रुपये लिखो", "Use whole rupees")) && ok;
      else ok = setErr("price", "") && ok;
      if (!pdf && !file) ok = setErr("pdf", L("PDF लिंक या फाइल डालो — इसके बिना पब्लिश नहीं होगा", "Add a PDF link or file — publishing needs one")) && ok;
      else if (pdf && !/^https?:\/\/\S+\.\S+/i.test(pdf) && !/^https?:\/\/\S+$/i.test(pdf)) ok = setErr("pdf", L("लिंक https:// से शुरू होना चाहिए", "Link must start with https://")) && ok;
      else ok = setErr("pdf", "") && ok;
      ok = setErr("yt", yt && !ytOk(yt) ? L("YouTube लिंक सही नहीं लग रहा", "That does not look like a YouTube link") : "") && ok;

      if (!ok){
        var first = document.querySelector(".cr-in.bad");
        if (first && first.scrollIntoView) first.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }

      var l = products();
      l.push({
        id: "p" + Date.now(), title: title, subject: subject, exam: exam, cls: cls,
        price: price, pdf: pdf || (file ? file.name : ""), yt: yt, date: new Date().toISOString().slice(0, 10)
      });
      wr(PROD_KEY, l);

      ctx.app.innerHTML = ctx.head()
        + '<div class="wrap" style="padding-top:16px">'
        +   '<div class="cr-ok"><div class="ic">✓</div>'
        +     '<b>' + esc(L("नोट्स जुड़ गया", "Notes added")) + '</b>'
        +     '<span>' + esc(L("डेमो में यह सिर्फ़ इस फोन में सेव हुआ है। Supabase जुड़ने पर सबको दिखेगा।", "In demo this is saved on this phone only. Once Supabase is connected it goes live for everyone.")) + '</span>'
        +     '<a class="btn btn-accent" href="#/creator">' + esc(L("डैशबोर्ड देखो", "See dashboard")) + '</a>'
        +     '<div style="height:10px"></div>'
        +     '<a class="btn btn-soft" href="#/creator/new">' + esc(L("एक और जोड़ो", "Add another")) + '</a>'
        +   '</div>'
        + '</div>' + ctx.foot() + ctx.tabs("market");
      window.scrollTo(0, 0);
    });
  }

  function handle(p, ctx){
    if (p[0] !== "creator") return false;
    if (p[1] === "new"){
      if (!sess()){ login(ctx); return true; }
      form(ctx);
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
