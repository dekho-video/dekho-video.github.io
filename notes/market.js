/* =====================================================================
   Topper Notes — Marketplace (screen 1: Explore)
   Alag file hai taaki purana app chhue bina chale.
   Data: agar config.js me Supabase URL+key hain to wahan se, warna demo.
   Koi Supabase key na ho to bhi screen khali/crash nahi hoti.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  var S = { q: "", cat: "all", pay: "all", items: null, medium: "hi", lang: "en", ctx: null, loading: false };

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

  /* detail fields — screen 2 ke liye (demo) */
  var DETAIL = {
    d1: { desc:{hi:"SSC CGL Maths ka poora course — basic se advanced, Hindi me, example ke saath.",
                en:"Full SSC CGL Maths course — basics to advanced, in Hindi, with examples."},
          bullets:[{hi:"Poore 186 panne, chapter-wise",en:"All 186 pages, chapter-wise"},
                   {hi:"Har chapter me 10+ solved example",en:"10+ solved examples per chapter"},
                   {hi:"PYQ 2018–2025 include",en:"PYQs 2018–2025 included"}],
          sample:{t:{hi:"पन्ना 1 — Percentage",en:"Page 1 — Percentage"},
                  lines:["प्रतिशत = (भाग / पूरा) × 100","उदाहरण: 45/60 × 100 = 75%","ट्रिक: 1/8 = 12.5%, 1/6 = 16.67%"]} },
    d2: { desc:{hi:"SSC English — grammar rules Hindi me + 2000 words ki vocab list.",
                en:"SSC English — grammar rules explained in Hindi plus a 2000-word vocab list."},
          bullets:[{hi:"120 panne",en:"120 pages"},{hi:"Error spotting ke 300 sawal",en:"300 error-spotting questions"}],
          sample:{t:{hi:"पन्ना 1 — Subject-Verb Agreement",en:"Page 1 — Subject-Verb Agreement"},
                  lines:["Singular subject → singular verb","One of + plural noun → singular verb","उदाहरण: One of the boys is absent."]} },
    d4: { desc:{hi:"JEE ke liye 48 panne ka formula book — har chapter ke formula ek jagah.",
                en:"A 48-page formula book for JEE — every chapter's formulas in one place."},
          bullets:[{hi:"Mechanics se Modern Physics tak",en:"Mechanics to Modern Physics"},
                   {hi:"2 panne ka free demo sample",en:"Free 2-page demo sample"},
                   {hi:"Revision ke liye chhota rakha",en:"Kept short for revision"}],
          pdf:"jee-physics-sample.html",
          sample:{t:{hi:"पन्ना 1 — Motion",en:"Page 1 — Motion"},
                  lines:["v = u + at","s = ut + ½at²","v² = u² + 2as"]} },
    d8: { desc:{hi:"Interview ke liye 150 DSA sawal — Hindi explanation + code.",
                en:"150 DSA questions for interviews — Hindi explanation plus code."},
          bullets:[{hi:"Arrays se DP tak",en:"Arrays to DP"},{hi:"Har sawal ka code",en:"Code for every question"}],
          sample:{t:{hi:"सवाल 1 — Two Sum",en:"Question 1 — Two Sum"},
                  lines:["Array aur target do. Do numbers dhoondo jinka sum target ho.","Approach: hash map, O(n)","Code: Python + C++"]} }
  };
  function detail(id){
    var base = { desc:{hi:"",en:""}, bullets:[], sample:null, pdf:null, video:null };
    var d = DETAIL[id];
    if (!d) return base;
    for (var k in d) base[k] = d[k];
    return base;
  }

  var CATS = [["all","सब","All"],["ssc","SSC","SSC"],["jee","JEE","JEE"],["coding","Coding","Coding"],["skills","Skills","Skills"]];

  function en(){ return S.lang === "en"; }          /* UI text */
  function cEn(){ return S.medium === "en"; }        /* notes ka content */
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
      ".mk-chip{flex:0 0 auto;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:600;white-space:nowrap;min-height:40px}",
      ".mk-chip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}",
      ".mk-pays{display:flex;gap:7px;padding:9px 18px 0}",
      ".mk-pays .mk-chip{flex:1;text-align:center;padding:8px 10px}",
      ".mk-note{margin:12px 18px 0;background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:8px 11px;font-size:11.5px;line-height:1.45}",
      ".mk-list{padding:12px 18px 130px;display:flex;flex-direction:column;gap:10px}",
      ".mk-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px 14px;box-shadow:var(--sh-s)}",
      ".mk-t{font-size:15px;font-weight:700;line-height:1.3;margin:0 0 3px;color:var(--ink)}",
      ".mk-who{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);margin:0 0 9px}",
      ".mk-av{width:22px;height:22px;border-radius:50%;background:var(--soft);border:1px solid var(--soft-line);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800}",
      ".mk-meta{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 11px}",
      ".mk-tag{font-size:10.5px;font-weight:700;letter-spacing:.2px;border-radius:7px;padding:4px 8px;background:var(--soft);color:var(--muted);border:1px solid var(--soft-line)}",
      ".mk-row{display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".mk-price{font-size:16px;font-weight:800;color:var(--ink)}",
      ".mk-price small{font-size:10.5px;font-weight:600;color:var(--muted);display:block;margin-top:1px}",
      ".mk-free{color:var(--accent)}",
      ".mk-buy{border:1px solid var(--line);background:var(--soft);color:var(--muted);border-radius:11px;padding:9px 13px;font:inherit;font-size:12.5px;font-weight:700;min-height:44px}",
      ".mk-empty{text-align:center;color:var(--muted);font-size:13.5px;padding:40px 20px;line-height:1.6}",
      ".mk-count{font-size:11.5px;color:var(--muted);padding:10px 18px 0}",
      ".mk-t a{color:inherit;text-decoration:none}",
      ".mk-cta{display:block;box-sizing:border-box;width:calc(100% - 36px);text-align:center;background:var(--ink);color:var(--bg);border:0;border-radius:14px;padding:15px;font:inherit;font-size:15px;font-weight:800;margin:14px 18px 0;text-decoration:none}",
      ".mk-cta.off{background:var(--soft);color:var(--muted);border:1px solid var(--line)}",
      ".mk-ctaNote{text-align:center;color:var(--muted);font-size:11.5px;margin:7px 18px 0;line-height:1.5}",
      ".mk-sec{padding:20px 18px 0}",
      ".mk-secT{font-size:12px;font-weight:800;letter-spacing:.4px;text-transform:uppercase;color:var(--muted);margin:0 0 9px}",
      ".mk-li{display:flex;gap:8px;font-size:13.5px;line-height:1.5;margin:0 0 7px;color:var(--ink)}",
      ".mk-li i{flex:0 0 6px;height:6px;border-radius:50%;background:var(--accent);margin-top:7px}",
      ".mk-page{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:0 0 10px;box-shadow:var(--sh-s)}",
      ".mk-pageT{font-size:12.5px;font-weight:700;margin:0 0 8px;color:var(--ink)}",
      ".mk-pageL{font-size:12.5px;color:var(--muted);line-height:1.7;margin:0}",
      ".mk-tagline{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.4px;background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:6px;padding:3px 7px;margin:0 0 8px}",
      ".mk-video{display:flex;align-items:center;gap:12px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px;cursor:pointer}",
      ".mk-video .pl{flex:0 0 40px;height:40px;border-radius:12px;background:var(--accent);display:flex;align-items:center;justify-content:center;color:var(--bg);font-size:15px}",
      ".mk-videoT{font-size:13px;font-weight:700;color:var(--ink);line-height:1.35}",
      ".mk-videoS{font-size:11px;color:var(--muted);margin-top:2px}",
      ".mk-frame{position:relative;width:100%;padding-top:56.25%;border-radius:14px;overflow:hidden;background:#000}",
      ".mk-frame iframe{position:absolute;inset:0;width:100%;height:100%;border:0}",
      ".mk-creator{display:inline-block;font-size:12px;font-weight:800;color:var(--accent);margin:-8px 0 12px}"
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
    var title = (p.t && (cEn() ? p.t.en : p.t.hi)) || "";
    var tags = [];
    if (p.exam) tags.push('<span class="mk-tag">' + esc(p.exam) + '</span>');
    if (p.subject) tags.push('<span class="mk-tag">' + esc(p.subject) + '</span>');
    if (p.pages) tags.push('<span class="mk-tag">' + p.pages + " " + L("पन्ने", "pages") + '</span>');
    var price = p.price === 0
      ? '<div class="mk-price mk-free">' + L("फ्री", "Free") + '</div>'
      : '<div class="mk-price">₹' + p.price + '<small>' + L("एक बार", "one time") + '</small></div>';
    return '<div class="mk-card">'
      + '<div class="mk-t"><a href="#/m/' + esc(p.id) + '">' + esc(title) + '</a></div>'
      + (p.teacher ? '<div class="mk-who"><span class="mk-av">' + esc(p.teacher.trim().slice(0, 1).toUpperCase()) + '</span>' + esc(p.teacher) + '</div>' : '')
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
      +   '<a class="mk-creator" href="#/creator">' + esc(L("टीचर हो? अपने नोट्स बेचो →", "Teacher? Sell your notes →")) + '</a>'
      +   '<div class="mk-search">' + ctx.I.search + '<input id="mk-q" placeholder="' + esc(L("subject, exam या teacher खोजो", "Search subject, exam or teacher")) + '" value="' + esc(S.q) + '" autocomplete="off"></div>'
      + '</div>'
      + chipRow()
      + (demo ? '<div class="mk-note">' + esc(L("डेमो डेटा — असली teachers और नोट्स जल्द जुड़ेंगे। खरीदना अभी बंद है।",
          "Demo data — real teachers and notes are coming. Buying is off for now.")) + '</div>' : '')
      + '<div class="mk-count" id="mk-count"></div>'
      + '<div class="mk-list" id="mk-list"></div>'
      + ctx.foot()
      + ctx.tabs("market");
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

  /* ---------- screen 2: product detail ---------- */
  function findProduct(id){
    var items = (S.items && S.items.length) ? S.items : DEMO;
    for (var i = 0; i < items.length; i++) if (String(items[i].id) === String(id)) return items[i];
    return null;
  }

  function itemPage(ctx, id){
    S.ctx = ctx;
    css();
    var esc = ctx.esc;
    var p = findProduct(id);
    function wrap(html){
      ctx.app.innerHTML = ctx.head()
        + '<div class="wrap">'
        +   '<a class="crumb" href="#/explore">' + ctx.I.back + ' ' + esc(L("मार्केटप्लेस", "Marketplace")) + '</a>'
        +   html
        + '</div>' + ctx.foot() + ctx.tabs("market");
    }
    if (!p){
      wrap('<h1 class="mk-h">' + esc(L("यह नोट नहीं मिला", "Note not found")) + '</h1>'
        + '<p class="mk-sub">' + esc(L("मार्केटप्लेस पर वापस जाओ।", "Go back to the marketplace.")) + '</p>');
      return;
    }
    var d = detail(p.id);
    var title = (p.t && (cEn() ? p.t.en : p.t.hi)) || "";
    var free = (p.price === 0);
    var tags = [];
    if (p.exam) tags.push('<span class="mk-tag">' + esc(p.exam) + '</span>');
    if (p.subject) tags.push('<span class="mk-tag">' + esc(p.subject) + '</span>');
    if (p.pages) tags.push('<span class="mk-tag">' + p.pages + " " + L("पन्ने", "pages") + '</span>');

    var cta = free
      ? '<a class="mk-cta" href="' + esc(d.pdf || "#") + '" target="_blank" rel="noopener" data-mk-save="' + esc(p.id) + '">' + esc(L("फ्री सैंपल खोलो", "Open free sample")) + '</a>'
        + '<div class="mk-ctaNote" id="mk-saveNote">' + esc(L("डेमो सैंपल · 2 पन्ने · कोई कीमत नहीं", "Demo sample · 2 pages · no charge")) + '</div>'
      : '<button class="mk-cta off" disabled>' + esc(L("खरीदो (UPI) — जल्द", "Buy (UPI) — soon")) + '</button>'
        + '<div class="mk-ctaNote">' + esc(L("पेमेंट अभी बंद है। खुलते ही यहीं UPI QR आएगा।", "Payment is off for now. The UPI QR will appear here once it opens.")) + '</div>';

    var priceRow = free
      ? '<div class="mk-price mk-free">' + esc(L("फ्री", "Free")) + '</div>'
      : '<div class="mk-price">₹' + p.price + '<small>' + esc(L("एक बार", "one time")) + '</small></div>';

    var bullets = (d.bullets || []).map(function(b){
      return '<div class="mk-li"><i></i><span>' + esc(cEn() ? b.en : b.hi) + '</span></div>';
    }).join("");

    var sample = "";
    if (d.sample){
      sample = '<div class="mk-sec"><div class="mk-secT">' + esc(L("नमूना", "Sample")) + '</div>'
        + '<div class="mk-page"><span class="mk-tagline">' + esc(L("नमूना · डेमो", "SAMPLE · DEMO")) + '</span>'
        + '<div class="mk-pageT">' + esc(cEn() ? d.sample.t.en : d.sample.t.hi) + '</div>'
        + '<p class="mk-pageL">' + d.sample.lines.map(function(l){ return esc(l); }).join("<br>") + '</p></div></div>';
    }

    var video = "";
    if (d.video){
      video = '<div class="mk-sec"><div class="mk-secT">' + esc(L("वीडियो", "Video")) + '</div>'
        + '<div class="mk-video" data-mk-video="' + esc(d.video) + '">'
        + '<div class="pl">▶</div><div><div class="mk-videoT">' + esc(d.videoTitle || L("टीचर का वीडियो", "Teacher's video")) + '</div>'
        + '<div class="mk-videoS">' + esc(L("टैप करने पर चलेगा", "Tap to play")) + '</div></div></div></div>';
    }

    wrap('<div class="phead"><h1 class="mk-h">' + esc(title) + '</h1>'
      + (p.teacher ? '<p class="mk-sub" style="margin-bottom:10px">' + esc(p.teacher) + '</p>' : '')
      + '<div class="mk-meta">' + tags.join("") + '</div></div>'
      + '<div class="mk-row" style="padding:0 18px">' + priceRow + '</div>'
      + cta
      + (d.desc && (d.desc.hi || d.desc.en)
          ? '<div class="mk-sec"><div class="mk-secT">' + esc(L("नोट्स के बारे में", "About these notes")) + '</div>'
            + '<p class="mk-pageL">' + esc(cEn() ? d.desc.en : d.desc.hi) + '</p></div>' : '')
      + (bullets ? '<div class="mk-sec"><div class="mk-secT">' + esc(L("क्या मिलेगा", "What you get")) + '</div>' + bullets + '</div>' : '')
      + sample
      + video
      + '<div style="height:24px"></div>');
  }

  /* ---------- router hook ---------- */
  function handle(p, ctx){
    if (p[0] === "explore"){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      explore(ctx);
      return true;
    }
    if (p[0] === "m" && p[1]){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      itemPage(ctx, p[1]);
      return true;
    }
    return false;
  }

  document.addEventListener("click", function(e){
    var sv = e.target.closest ? e.target.closest("[data-mk-save]") : null;
    if (sv && window.LIB && window.LIB.save){
      var sid = sv.getAttribute("data-mk-save");
      var sp = findProduct(sid);
      if (sp){
        var sd = detail(sp.id);
        window.LIB.save({
          key: "m-" + sp.id, pid: sp.id, title: sp.t, subject: sp.subject, exam: sp.exam,
          price: sp.price, pdf: sd.pdf || "jee-physics-sample.html", demo: true, when: null
        });
        var note = document.getElementById("mk-saveNote");
        if (note) note.textContent = L("लाइब्रेरी में सेव हो गया — मेरे नोट्स → मेरी लाइब्रेरी", "Saved to your library — My Notes → My Library");
      }
    }
    var v = e.target.closest ? e.target.closest("[data-mk-video]") : null;
    if (v){
      var vid = v.getAttribute("data-mk-video");
      var f = document.createElement("div");
      f.className = "mk-frame";
      var ifr = document.createElement("iframe");
      ifr.src = "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(vid) + "?autoplay=1&rel=0";
      ifr.setAttribute("allow", "accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture");
      ifr.setAttribute("allowfullscreen", "");
      ifr.setAttribute("title", "video");
      f.appendChild(ifr);
      v.parentNode.replaceChild(f, v);
      return;
    }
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
