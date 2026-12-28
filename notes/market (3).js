/* =====================================================================
   Topper Notes — Marketplace (screen 1: Explore)
   Alag file hai taaki purana app chhue bina chale.
   Data: agar config.js me Supabase URL+key hain to wahan se, warna demo.
   Koi Supabase key na ho to bhi screen khali/crash nahi hoti.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var S = { q: "", cat: "all", pay: "all", items: null, medium: "hi", ctx: null, loading: false };

  /* ---------- demo products (jab tak Supabase nahi) ---------- */
  var DEMO = [
    { id:"d1", cat:"ssc",    subject:"Maths",   exam:"SSC CGL",   t:{hi:"SSC CGL Maths — पूरा कोर्स नोट्स", en:"SSC CGL Maths — full course notes"}, teacher:"Rahul Sir",  price:199, pages:186 },
    { id:"d2", cat:"ssc",    subject:"English", exam:"SSC CGL",   t:{hi:"SSC English — Grammar + Vocab", en:"SSC English — grammar + vocab"}, teacher:"Neha Ma'am", price:99,  pages:120 },
    { id:"d3", cat:"ssc",    subject:"GK/GS",   exam:"SSC GD",    t:{hi:"SSC GK/GS वन-लाइनर", en:"SSC GK/GS one-liners"}, teacher:"Rahul Sir", price:0, pages:64 },
    { id:"d4", cat:"jee",    subject:"Physics", exam:"JEE Main",  t:{hi:"JEE Physics फॉर्मूला बुक", en:"JEE Physics formula book"}, teacher:"Amit Sir", price:0, pages:48 },
    { id:"d5", cat:"jee",    subject:"Chemistry", exam:"JEE Main", t:{hi:"JEE Chemistry शॉर्ट नोट्स", en:"JEE Chemistry short notes"}, teacher:"Priya Ma'am", price:149, pages:140 },
    { id:"d6", cat:"jee",    subject:"Maths",   exam:"JEE Advanced", t:{hi:"JEE Maths PYQ हल के साथ", en:"JEE Maths PYQs with solutions"}, teacher:"Amit Sir", price:199, pages:210 },
    { id:"d7", cat:"coding", subject:"Python",  exam:"Beginner",  t:{hi:"Python हिंदी में — शुरू से", en:"Python in Hindi — from zero"}, teacher:"Dev Bhaiya", price:0, pages:92 },
    { id:"d8", cat:"coding", subject:"DSA",     exam:"Interview", t:{hi:"DSA इंटरव्यू शीट — 150 सवाल", en:"DSA interview sheet — 150 questions"}, teacher:"Dev Bhaiya", price:249, pages:160 },
    { id:"d9", cat:"skills", subject:"Excel",   exam:"Job skill", t:{hi:"Excel — ऑफिस के काम के लिए", en:"Excel for office work"}, teacher:"Sana Ma'am", price:79, pages:88 },
    { id:"d10",cat:"skills", subject:"Spoken English", exam:"Skill", t:{hi:"30 दिन में Spoken English", en:"Spoken English in 30 days"}, teacher:"Neha Ma'am", price:129, pages:110 }
  ];

  var CATS = [["all","सब","All"],["ssc","SSC","SSC"],["jee","JEE","JEE"],["coding","Coding","Coding"],["skills","Skills","Skills"]];

  function en(){ return S.medium === "en"; }
  function L(hi, e){ return en() ? e : hi; }

  /* ---------- CSS (ek hi baar) ---------- */
  function css(){
    if (document.getElementById("mk-css")) return;
    var st = document.createElement("style");
    st.id = "mk-css";
    st.textContent = [
      ".mk-top{padding:18px 18px 4px}",
      ".mk-h{font-size:26px;line-height:1.15;font-weight:800;letter-spacing:-.4px;margin:0 0 4px}",
      ".mk-sub{color:var(--muted);font-size:13.5px;margin:0 0 14px}",
      ".mk-search{display:flex;align-items:center;gap:9px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 14px;box-shadow:var(--sh-s)}",
      ".mk-search svg{width:17px;height:17px;flex:0 0 17px;color:var(--muted)}",
      ".mk-search input{flex:1;border:0;outline:0;background:transparent;color:var(--ink);font:inherit;font-size:14.5px;min-width:0}",
      ".mk-chips{display:flex;gap:7px;overflow-x:auto;padding:14px 18px 2px;scrollbar-width:none}",
      ".mk-chips::-webkit-scrollbar{display:none}",
      ".mk-chip{flex:0 0 auto;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:600;white-space:nowrap}",
      ".mk-chip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}",
      ".mk-pays{display:flex;gap:7px;padding:9px 18px 0}",
      ".mk-pays .mk-chip{flex:1;text-align:center;padding:8px 10px}",
      ".mk-note{margin:12px 18px 0;background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:8px 11px;font-size:11.5px;line-height:1.45}",
      ".mk-list{padding:12px 18px 130px;display:flex;flex-direction:column;gap:10px}",
      ".mk-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px 14px;box-shadow:var(--sh-s)}",
      ".mk-t{font-size:15px;font-weight:700;line-height:1.3;margin:0 0 3px;color:var(--ink)}",
      ".mk-who{font-size:12px;color:var(--muted);margin:0 0 9px}",
      ".mk-meta{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 11px}",
      ".mk-tag{font-size:10.5px;font-weight:700;letter-spacing:.2px;border-radius:7px;padding:4px 8px;background:var(--soft);color:var(--muted);border:1px solid var(--soft-line)}",
      ".mk-row{display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".mk-price{font-size:16px;font-weight:800;color:var(--ink)}",
      ".mk-price small{font-size:10.5px;font-weight:600;color:var(--muted);display:block;margin-top:1px}",
      ".mk-free{color:var(--accent)}",
      ".mk-buy{border:1px solid var(--line);background:var(--soft);color:var(--muted);border-radius:11px;padding:9px 13px;font:inherit;font-size:12.5px;font-weight:700}",
      ".mk-empty{text-align:center;color:var(--muted);font-size:13.5px;padding:40px 20px;line-height:1.6}",
      ".mk-count{font-size:11.5px;color:var(--muted);padding:10px 18px 0}"
    ].join("");
    document.head.appendChild(st);
  }

  /* ---------- data ---------- */
  function remoteReady(){
    return !!(CFG.supabaseUrl && CFG.supabaseAnonKey);
  }
  function normalize(r){
    var pr = (r.price_paise || 0) / 100;
    return {
      id: r.id,
      cat: (r.category || r.exam || "all").toString().toLowerCase(),
      subject: r.subject || "",
      exam: r.exam || "",
      t: { hi: r.title || "", en: r.title_en || r.title || "" },
      teacher: r.creator_name || r.teacher || "",
      price: r.is_free ? 0 : pr,
      pages: r.pages || 0
    };
  }
  function fetchRemote(){
    if (S.loading) return;
    S.loading = true;
    var url = CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/products?select=*&status=eq.published&limit=60";
    fetch(url, { headers: { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey } })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        S.loading = false;
        if (rows && rows.length){ S.items = rows.map(normalize); renderList(); }
      })
      .catch(function(){ S.loading = false; });
  }

  /* ---------- view ---------- */
  function productCard(p, esc){
    var title = (p.t && (en() ? p.t.en : p.t.hi)) || "";
    var tags = [];
    if (p.exam) tags.push('<span class="mk-tag">' + esc(p.exam) + '</span>');
    if (p.subject) tags.push('<span class="mk-tag">' + esc(p.subject) + '</span>');
    if (p.pages) tags.push('<span class="mk-tag">' + p.pages + " " + L("पन्ने", "pages") + '</span>');
    var price = p.price === 0
      ? '<div class="mk-price mk-free">' + L("फ्री", "Free") + '</div>'
      : '<div class="mk-price">₹' + p.price + '<small>' + L("एक बार", "one time") + '</small></div>';
    return '<div class="mk-card">'
      + '<div class="mk-t">' + esc(title) + '</div>'
      + (p.teacher ? '<div class="mk-who">' + esc(p.teacher) + '</div>' : '')
      + (tags.length ? '<div class="mk-meta">' + tags.join("") + '</div>' : '')
      + '<div class="mk-row">' + price
      + '<button class="mk-buy" disabled>' + L("खरीदो — जल्द", "Buy — soon") + '</button>'
      + '</div></div>';
  }

  function filtered(){
    var items = S.items || DEMO;
    var q = S.q.trim().toLowerCase();
    return items.filter(function(p){
      if (S.cat !== "all" && p.cat !== S.cat) return false;
      if (S.pay === "free" && p.price !== 0) return false;
      if (S.pay === "paid" && p.price === 0) return false;
      if (!q) return true;
      var hay = [p.t.hi, p.t.en, p.subject, p.exam, p.teacher].join(" ").toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function renderList(){
    var box = document.getElementById("mk-list");
    var cnt = document.getElementById("mk-count");
    if (!box || !S.ctx) return;
    var esc = S.ctx.esc;
    var rows = filtered();
    box.innerHTML = rows.length
      ? rows.map(function(p){ return productCard(p, esc); }).join("")
      : '<div class="mk-empty">' + L("इस फ़िल्टर पर कुछ नहीं मिला।<br>दूसरा नाम या फ़िल्टर आज़माओ।",
          "Nothing matched this filter.<br>Try another word or filter.") + '</div>';
    if (cnt) cnt.textContent = rows.length + " " + L("नोट्स", "notes");
  }

  function chipRow(){
    var out = CATS.map(function(c){
      return '<button class="mk-chip' + (S.cat === c[0] ? " on" : "") + '" data-mk-cat="' + c[0] + '">' + (en() ? c[2] : c[1]) + '</button>';
    });
    var pay = [["all", L("सब", "All")], ["free", L("फ्री", "Free")], ["paid", L("पैसे वाले", "Paid")]].map(function(x){
      return '<button class="mk-chip' + (S.pay === x[0] ? " on" : "") + '" data-mk-pay="' + x[0] + '">' + x[1] + '</button>';
    });
    return '<div class="mk-chips">' + out.join("") + '</div>'
      + '<div class="mk-pays">' + pay.join("") + '</div>';
  }

  function explore(ctx){
    S.ctx = ctx;
    css();
    var esc = ctx.esc;
    var demo = !remoteReady();
    ctx.app.innerHTML = ctx.head()
      + '<div class="mk-top">'
      +   '<a class="crumb" href="#/">' + ctx.I.back + ' ' + esc(L("होम", "Home")) + '</a>'
      +   '<h1 class="mk-h">' + esc(L("मार्केटप्लेस", "Marketplace")) + '</h1>'
      +   '<p class="mk-sub">' + esc(L("सब teachers के नोट्स — subject और exam से चुनो", "Notes from every teacher — pick by subject and exam")) + '</p>'
      +   '<div class="mk-search">' + ctx.I.search + '<input id="mk-q" placeholder="' + esc(L("subject, exam या teacher खोजो", "Search subject, exam or teacher")) + '" value="' + esc(S.q) + '" autocomplete="off"></div>'
      + '</div>'
      + chipRow()
      + (demo ? '<div class="mk-note">' + esc(L("डेमो डेटा — असली teachers और नोट्स जल्द जुड़ेंगे। खरीदना अभी बंद है।",
          "Demo data — real teachers and notes are coming. Buying is off for now.")) + '</div>' : '')
      + '<div class="mk-count" id="mk-count"></div>'
      + '<div class="mk-list" id="mk-list"></div>'
      + ctx.foot()
      + ctx.tabs("home");
    renderList();
    var inp = document.getElementById("mk-q");
    if (inp){
      inp.addEventListener("input", function(){ S.q = inp.value; renderList(); });
    }
    if (remoteReady()) fetchRemote();
  }

  /* ---------- home card ---------- */
  function curMedium(med){
    if (med === "en" || med === "hi") return med;
    try { return (localStorage.getItem("topperNotes.medium") === "en") ? "en" : "hi"; } catch(e){ return "hi"; }
  }
  function homeCard(med){
    var e = (curMedium(med) === "en");
    var t = e ? "Marketplace — notes from every teacher" : "मार्केटप्लेस — सब teachers के नोट्स";
    var s = e ? "SSC, JEE, Coding, Skills — one place" : "SSC, JEE, Coding, Skills — एक जगह";
    return '<a class="scard" href="#/explore"><div class="si">'
      + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>'
      + '<path d="M9 21v-6h6v6"/></svg></div>'
      + '<div class="st">' + t + '</div><div class="ss">' + s + '</div></a>';
  }

  /* ---------- router hook ---------- */
  function handle(p, ctx){
    if (p[0] === "explore"){
      S.medium = ctx.medium;
      explore(ctx);
      return true;
    }
    return false;
  }

  document.addEventListener("click", function(e){
    var c = e.target.closest ? e.target.closest("[data-mk-cat],[data-mk-pay]") : null;
    if (!c) return;
    var cat = c.getAttribute("data-mk-cat");
    var pay = c.getAttribute("data-mk-pay");
    if (cat !== null){ S.cat = cat; }
    if (pay !== null){ S.pay = pay; }
    var wrap = document.querySelector(".mk-pays");
    if (wrap && S.ctx){
      var host = wrap.previousElementSibling; /* .mk-chips */
      var tmp = document.createElement("div");
      tmp.innerHTML = chipRow();
      host.outerHTML = tmp.children[0].outerHTML;
      wrap.outerHTML = tmp.children[1].outerHTML;
    }
    renderList();
  });

  window.MARKET = { handle: handle, homeCard: homeCard, demo: DEMO };
})();
