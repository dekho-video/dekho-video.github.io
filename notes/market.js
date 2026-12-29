/* =====================================================================
   Topper Notes — Marketplace (screen 1: Explore)
   Alag file hai taaki purana app chhue bina chale.
   Data: agar config.js me Supabase URL+key hain to wahan se, warna demo.
   Koi Supabase key na ho to bhi screen khali/crash nahi hoti.
   ===================================================================== */
(function(){
  var CFG = window.MARKET_CONFIG || {};
  function SB(){ return window.SB; }
  var S = { q: "", cat: "all", board: "", uni: "", sem: "", pay: "all", items: null, medium: "hi", lang: "en", ctx: null, loading: false };

  /* ---------- demo products (jab tak Supabase nahi) ---------- */
  var DEMO = [];   /* koi demo product nahi — sirf asli */

  /* detail fields — screen 2 ke liye (demo) */
  var DETAIL = {};
  var SETS = [];
  var SETPAGE = null;   /* abhi khula set — document-level click se claim */
  var SETCOUNT = {};  /* asli products ka detail yahan aayega */
  function detail(id){
    var base = { desc:{hi:"",en:""}, bullets:[], sample:null, pdf:null, video:null };
    var d = DETAIL[id];
    if (!d) return base;
    for (var k in d) base[k] = d[k];
    return base;
  }

  var CATS = [["all","सब","All"],["school","स्कूल","School"],["grad","ग्रेजुएशन","Graduation"],["ssc","SSC","SSC"],["jee","JEE","JEE"],["coding","Coding","Coding"],["skills","Skills","Skills"]];
  function edu(){ return (window.TOPPER && window.TOPPER.edu) || null; }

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
      ".mk-chip{flex:0 0 auto;border:1px solid var(--line);background:var(--card);color:var(--ink);border-radius:999px;padding:7px 13px;font:inherit;font-size:12.5px;font-weight:600;white-space:nowrap;min-height:44px}",
      ".mk-chip.on{background:var(--ink);color:var(--bg);border-color:var(--ink)}",
      ".mk-pays{display:flex;gap:7px;padding:9px 18px 0}",
      ".mk-pays .mk-chip{flex:1;text-align:center;padding:8px 10px;justify-content:center}",
      ".mk-semrow{display:flex;padding:9px 18px 0}",
      ".mk-semrow select{flex:1;min-height:44px;padding:8px 12px;appearance:none;-webkit-appearance:none;background:var(--card);text-align:left}",
      ".mk-note{margin:12px 18px 0;background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:8px 11px;font-size:11.5px;line-height:1.45}",
      ".sh-warn{background:#fff4e5;border:1px solid #f0c48a;color:#7a4a00;border-radius:12px;padding:11px 13px;font-size:12.5px;font-weight:800;line-height:1.55;margin:0 0 8px}",
      ".sh-warn2{font-size:11.5px;color:var(--muted);margin:0 0 14px;padding:0 2px}",
      ".sh-warn2 a{color:var(--accent);font-weight:800;text-decoration:none}",
      ".mk-list{padding:12px 18px 130px;display:flex;flex-direction:column;gap:10px}",
      ".mk-card{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:13px 14px;box-shadow:var(--sh-s)}",
      ".mk-t{font-size:15px;font-weight:700;line-height:1.3;margin:0 0 3px;color:var(--ink)}",
      ".mk-who{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--muted);margin:0 0 9px}",
      ".mk-av{width:22px;height:22px;border-radius:50%;background:var(--soft);border:1px solid var(--soft-line);color:var(--accent);display:inline-flex;align-items:center;justify-content:center;font-size:10.5px;font-weight:800}",
      ".mk-meta{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 11px}",
      ".mk-setcard{border:1.5px solid var(--accent)}",
      ".mk-settag{display:inline-block;font-size:10px;font-weight:900;letter-spacing:.6px;background:var(--accent);color:var(--bg);border-radius:7px;padding:3px 8px;margin:0 0 8px}",
      ".mk-sets{margin:0 0 6px}",
      ".mk-tag{font-size:10.5px;font-weight:700;letter-spacing:.2px;border-radius:7px;padding:4px 8px;background:var(--soft);color:var(--muted);border:1px solid var(--soft-line)}",
      ".mk-row{display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".mk-price{font-size:16px;font-weight:800;color:var(--ink)}",
      ".mk-price small{font-size:10.5px;font-weight:600;color:var(--muted);display:block;margin-top:1px}",
      ".mk-free{color:var(--accent)}",
      ".mk-buy{border:1px solid var(--line);background:var(--soft);color:var(--muted);border-radius:11px;padding:9px 13px;font:inherit;font-size:12.5px;font-weight:700;min-height:44px}",
      ".mk-empty{text-align:center;color:var(--muted);font-size:13.5px;padding:40px 20px;line-height:1.6}",
      ".mk-emptybox{text-align:center;padding:34px 18px 10px}",
      ".mk-emptybox .mk-eic{width:56px;height:56px;margin:0 auto 12px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".mk-emptybox .mk-eic svg{width:26px;height:26px}",
      ".mk-emptybox b{display:block;font-size:16px;margin-bottom:6px;color:var(--ink)}",
      ".mk-emptybox span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".mk-emptybox .btn{max-width:280px;margin:0 auto}",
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
      ".mk-creator{display:inline-block;font-size:12px;font-weight:800;color:var(--accent);margin:-8px 0 12px}",
      ".mk-subjcard{display:block;text-decoration:none;color:inherit}",
      ".mk-unit{display:flex;align-items:center;gap:11px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 12px;margin:0 0 9px;box-shadow:var(--sh-s)}",
      ".mk-unit.lock .mk-un{background:var(--soft);color:var(--muted)}",
      ".mk-un{flex:0 0 42px;height:42px;border-radius:13px;background:var(--soft);border:1px solid var(--soft-line);color:var(--accent);display:flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800}",
      ".mk-um{flex:1;min-width:0}",
      ".mk-ut{font-size:13.5px;font-weight:700;color:var(--ink);line-height:1.3}",
      ".mk-us{font-size:11.5px;color:var(--muted);margin-top:3px}",
      ".mk-ub{flex:0 0 auto;border-radius:11px;padding:10px 15px;font:inherit;font-size:12.5px;font-weight:800;text-decoration:none;min-height:44px;display:inline-flex;align-items:center;background:var(--accent);color:var(--bg);border:1px solid var(--accent)}",
      ".mk-ub.own{background:var(--soft);color:var(--accent);border-color:var(--soft-line)}",
      ".mk-subj{padding:14px 18px 130px}"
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
      board: r.board || "",
      class_level: r.class_level || "",
      university: r.university || "",
      course: r.course || "",
      semester: r.semester || "",
      paper: r.paper || "",
      t: { hi: r.title_hi || r.title_en || "", en: r.title_en || r.title_hi || "" },
      teacher: r.creator_name || r.teacher || "",
      price: r.is_free ? 0 : pr,
      pages: r.pages || 0,
      unit: Number(r.unit_no) || 0,
      unitName: r.unit_name || "",
      isSample: !!r.is_sample,
      raw: r
    };
  }
  function fetchRemote(){
    if (S.loading) return;
    S.loading = true;
    var url = CFG.supabaseUrl.replace(/\/$/, "") + "/rest/v1/products_pub?select=*&limit=60";
    fetch(url, { headers: { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey } })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        S.loading = false;
        if (rows && rows.length){ S.items = rows.map(normalize); }
        loadSets();
        renderList();
      })
      .catch(function(){ S.loading = false; });
  }

  /* ---------- view ---------- */
  function tagList(p, esc){
    var ed = edu();
    var tags = [];
    var names = ed ? ed.tags(p, en() ? "en" : "hi") : [p.subject].filter(Boolean);
    names.forEach(function(n){ tags.push('<span class="mk-tag">' + esc(n) + '</span>'); });
    if (p.pages) tags.push('<span class="mk-tag">' + p.pages + " " + L("पन्ने", "pages") + '</span>');
    return tags;
  }

  function productCard(p, esc){
    var title = (p.t && (en() ? (p.t.en || p.t.hi) : (p.t.hi || p.t.en))) || "";
    var tags = tagList(p, esc);
    var price = p.price === 0
      ? '<div class="mk-price mk-free">' + L("फ्री", "Free") + '</div>'
      : '<div class="mk-price">₹' + p.price + '<small>' + L("एक बार", "one time") + '</small></div>';
    return '<div class="mk-card">'
      + '<div class="mk-t"><a href="#/m/' + esc(p.id) + '">' + esc(title) + '</a></div>'
      + (p.teacher ? '<div class="mk-who"><span class="mk-av">' + esc(p.teacher.trim().slice(0, 1).toUpperCase()) + '</span>' + esc(p.teacher) + '</div>' : '')
      + (tags.length ? '<div class="mk-meta">' + tags.join("") + '</div>' : '')
      + '<div class="mk-row">' + price
      + '<a class="mk-buy" href="#/buy/' + esc(p.id) + '">' + (p.price === 0 ? L("फ्री में लो", "Get free") : L("खरीदो", "Buy")) + '</a>'
      + '</div></div>';
  }

  /* ---------- subject grouping (subject cards) ---------- */
  function unitOf(p){ return Number(p.unit || (p.raw && p.raw.unit_no) || 0) || 0; }
  function unitNameOf(p){ return p.unitName || (p.raw && p.raw.unit_name) || ""; }
  function subjName(p){
    return String((p.subject || p.paper || "")).trim();
  }
  function subjKey(p){
    return encodeURIComponent(String(p.cat || "") + "~" + subjName(p));
  }
  function groupSubjects(rows){
    var map = {}, out = [];
    (rows || []).forEach(function(p){
      var nm = subjName(p);
      var k = String(p.cat || "") + "~" + nm;
      if (!map[k]){
        map[k] = { key: encodeURIComponent(k), name: nm || L("बाकी नोट्स", "Other notes"), cat: String(p.cat || ""), items: [] };
        out.push(map[k]);
      }
      map[k].items.push(p);
    });
    out.forEach(function(g){
      g.items.sort(function(a, b){ return (unitOf(a) || 99) - (unitOf(b) || 99); });
      var mn = null;
      g.items.forEach(function(x){ if (mn === null || x.price < mn) mn = x.price; });
      g.min = mn === null ? 0 : mn;
      g.units = g.items.filter(function(x){ return unitOf(x) > 0; }).length;
    });
    out.sort(function(a, b){ return b.items.length - a.items.length; });
    return out;
  }
  function subjectCard(g, esc){
    var n = g.items.length;
    var smpN = g.items.filter(function(x){ return x.isSample || (x.raw && x.raw.is_sample); }).length;
    var meta = (g.units ? g.units + " " + L("unit", "units") + " · " : "") + n + " " + (n === 1 ? L("नोट", "note") : L("नोट्स", "notes")) + (smpN ? " · " + smpN + " " + L("सैंपल", "sample") : "");
    var price = g.min === 0
      ? '<div class="mk-price mk-free">' + L("फ्री", "Free") + '</div>'
      : '<div class="mk-price">₹' + g.min + '<small>' + L("से शुरू", "onwards") + '</small></div>';
    return '<a class="mk-card mk-subjcard" href="#/sub/' + g.key + '">'
      + '<div class="mk-t">' + esc(g.name) + '</div>'
      + '<div class="mk-meta"><span class="mk-tag">' + esc(meta) + '</span></div>'
      + '<div class="mk-row">' + price + '<span class="mk-buy">' + L("देखो", "Open") + '</span></div></a>';
  }

  function filtered(){
    var items = S.items || DEMO;
    var q = S.q.trim().toLowerCase();
    return items.filter(function(p){
      if (S.cat !== "all" && p.cat !== S.cat) return false;
      if (S.cat === "school" && S.board && p.board !== S.board) return false;
      if (S.cat === "grad" && S.uni && p.university !== S.uni) return false;
      if (S.cat === "grad" && S.sem && String(p.semester) !== String(S.sem)) return false;
      if (S.pay === "free" && p.price !== 0) return false;
      if (S.pay === "paid" && p.price === 0) return false;
      if (!q) return true;
      var ed = edu();
      var extra = ed ? ed.tags(p, "en").join(" ") + " " + ed.tags(p, "hi").join(" ") : "";
      var hay = [p.t.hi, p.t.en, p.subject, p.exam, p.teacher, extra].join(" ").toLowerCase();
      return hay.indexOf(q) > -1;
    });
  }

  function renderList(){
    var box = document.getElementById("mk-list");
    var cnt = document.getElementById("mk-count");
    if (!box || !S.ctx) return;
    var esc = S.ctx.esc;
    var rows = filtered();
    if (!rows.length && !(S.items && S.items.length)){
      box.innerHTML = '<div class="mk-emptybox">'
        + '<div class="mk-eic">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="4.5" y="3" width="15" height="18" rx="3"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/></svg>' + '</div>'
        + '<b>' + esc(L("अभी कोई नोट नहीं है", "No notes yet")) + '</b>'
        + '<span>' + esc(L("पहला नोट तुम डाल सकते हो — नाम, दाम, PDF, बस।", "You can add the first one — name, price, PDF.")) + '</span>'
        + '<a class="btn btn-accent" href="#/creator/new">' + esc(L("पहला नोट डालो", "Add the first note")) + '</a></div>';
      if (cnt) cnt.textContent = "";
      return;
    }
    var plain = SETS.filter(function(b){ return String(b.id).indexOf("subj-") !== 0; });
    var setHtml = plain.length ? '<div class="mk-sets">' + plain.map(function(b){ return setCard(b, esc); }).join("") + '</div>' : "";
    var subs = groupSubjects(rows);
    box.innerHTML = setHtml + (subs.length
      ? subs.map(function(g){ return subjectCard(g, esc); }).join("")
      : '<div class="mk-empty">' + L("इस फ़िल्टर पर कुछ नहीं मिला।<br>दूसरा नाम या फ़िल्टर आज़माओ।",
          "Nothing matched this filter.<br>Try another word or filter.") + '</div>');
    if (cnt) cnt.textContent = subs.length + " " + L("विषय", "subjects") + " · " + rows.length + " " + (rows.length === 1 ? L("नोट", "note") : L("नोट्स", "notes")) + (plain.length ? " · " + plain.length + " " + L("सेट", "sets") : "");
  }

  function chipRow(){
    var out = CATS.map(function(c){
      return '<button class="mk-chip' + (S.cat === c[0] ? " on" : "") + '" data-mk-cat="' + c[0] + '">' + (en() ? c[2] : c[1]) + '</button>';
    });
    var pay = [["free", L("फ्री", "Free")], ["paid", L("पैसे वाले", "Paid")]].map(function(x){
      return '<button class="mk-chip' + (S.pay === x[0] ? " on" : "") + '" data-mk-pay="' + x[0] + '">' + x[1] + '</button>';
    });
    /* school me board, graduation me university */
    var sub = "";
    var ed = edu();
    if (ed && S.cat === "school"){
      sub = '<div class="mk-chips mk-sub-chips">'
        + '<button class="mk-chip' + (S.board === "" ? " on" : "") + '" data-mk-board="">' + L("सब बोर्ड", "All boards") + '</button>'
        + ed.boards().map(function(b){
            var nm = (b.name && (en() ? (b.name.en || b.name.hi) : (b.name.hi || b.name.en))) || b.id;
            return '<button class="mk-chip' + (S.board === b.id ? " on" : "") + '" data-mk-board="' + b.id + '">' + (S.ctx ? S.ctx.esc(nm) : nm) + '</button>';
          }).join("")
        + '</div>';
    } else if (ed && S.cat === "grad"){
      sub = '<div class="mk-chips mk-sub-chips">'
        + '<button class="mk-chip' + (S.uni === "" ? " on" : "") + '" data-mk-uni="">' + L("सब university", "All universities") + '</button>'
        + ed.unis().map(function(u){
            var nm = (u.name && (en() ? (u.name.en || u.name.hi) : (u.name.hi || u.name.en))) || u.id;
            return '<button class="mk-chip' + (S.uni === u.id ? " on" : "") + '" data-mk-uni="' + u.id + '">' + (S.ctx ? S.ctx.esc(nm) : nm) + '</button>';
          }).join("")
        + '</div>'
        + '<div class="mk-semrow"><select id="mk-sem" class="mk-chip">'
        + '<option value="">' + L("सब सेमेस्टर", "All semesters") + '</option>'
        + [1,2,3,4,5,6,7,8].map(function(n){
            return '<option value="' + n + '"' + (String(S.sem) === String(n) ? " selected" : "") + '>' + L("सेमेस्टर " + n, "Semester " + n) + '</option>';
          }).join("")
        + '</select></div>';
    }
    return '<div id="mk-filters">'
      + '<div class="mk-chips">' + out.join("") + '</div>'
      + sub
      + '<div class="mk-pays">' + pay.join("") + '</div>'
      + '</div>';
  }

  function bindFilters(){
    var sel = document.getElementById("mk-sem");
    if (sel && !sel.__mk){
      sel.__mk = 1;
      sel.addEventListener("change", function(){ S.sem = sel.value; renderList(); });
    }
  }

  function explore(ctx){
    S.ctx = ctx;
    css();
    var esc = ctx.esc;
    var demo = false;
    ctx.app.innerHTML = ctx.head()
      + '<div class="mk-top">'
      +   '<a class="crumb" href="#/">' + ctx.I.back + ' ' + esc(L("होम", "Home")) + '</a>'
      +   '<h1 class="mk-h">' + esc(L("मार्केटप्लेस", "Marketplace")) + '</h1>'
      +   '<p class="mk-sub">' + esc(L("सब टीचर्स के नोट्स — विषय और पेपर से चुनो", "Notes from every teacher — pick by subject and exam")) + '</p>'
      +   '<a class="mk-creator" href="#/creator">' + esc(L("टीचर हैं? अपने नोट्स बेचिए →", "Teacher? Sell your notes →")) + '</a>'
      +   '<div class="mk-search">' + ctx.I.search + '<input id="mk-q" placeholder="' + esc(L("विषय, पेपर या टीचर खोजो", "Search subject, exam or teacher")) + '" value="' + esc(S.q) + '" autocomplete="off"></div>'
      + '</div>'
      + chipRow()
      + ''
      + '<div class="mk-count" id="mk-count"></div>'
      + '<div class="mk-list" id="mk-list"></div>'
      + ctx.foot()
      + ctx.tabs("market");
    renderList();
    var inp = document.getElementById("mk-q");
    if (inp){
      inp.addEventListener("input", function(){ S.q = inp.value; renderList(); });
    }
    bindFilters();
    loadSets();
    if (window.SHOP && SHOP.ready()){
      SHOP.load().then(function(){ S.items = SHOP.items(); renderList(); });
    }
  }

  /* ---------- home card ---------- */
  function curMedium(med){
    if (med === "en" || med === "hi") return med;
    try { return (localStorage.getItem("tn_medium") === "en") ? "en" : "hi"; } catch(e){ return "hi"; }
  }
  function homeCard(med){
    var e = (curMedium(med) === "en");
    var t = e ? "Marketplace — notes from every teacher" : "मार्केटप्लेस — सब teachers के नोट्स";
    var s = e ? "School, Graduation, SSC, JEE — one place" : "स्कूल, ग्रेजुएशन, SSC, JEE — एक जगह";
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
    var title = (p.t && (en() ? (p.t.en || p.t.hi) : (p.t.hi || p.t.en))) || "";
    var free = (p.price === 0);
    var tags = tagList(p, esc);

    var cta = free
      ? '<a class="mk-cta" href="#/buy/' + esc(p.id) + '">' + esc(L("फ्री में लो", "Get it free")) + '</a>'
        + '<div class="mk-ctaNote">' + esc(L("लॉगिन करके लाइब्रेरी में जुड़ जाएगा।", "Log in once and it lands in your library.")) + '</div>'
      : '<a class="mk-cta" href="#/buy/' + esc(p.id) + '">' + esc(L("खरीदो — UPI", "Buy — UPI")) + ' ₹' + p.price + '</a>'
        + '<div class="mk-ctaNote">' + esc(L("पैसे सीधे टीचर के UPI पर। PDF खरीदने के बाद ही खुलेगी।", "You pay the teacher's UPI directly. The PDF opens only after you buy.")) + '</div>';

    var priceRow = free
      ? '<div class="mk-price mk-free">' + esc(L("फ्री", "Free")) + '</div>'
      : '<div class="mk-price">₹' + p.price + '<small>' + esc(L("एक बार", "one time")) + '</small></div>';

    var bullets = (d.bullets || []).map(function(b){
      return '<div class="mk-li"><i></i><span>' + esc(cEn() ? b.en : b.hi) + '</span></div>';
    }).join("");

    var sample = "";
    if (d.sample){
      sample = '<div class="mk-sec"><div class="mk-secT">' + esc(L("नमूना", "Sample")) + '</div>'
        + '<div class="mk-page"><span class="mk-tagline">' + esc(L("नमूना", "SAMPLE")) + '</span>'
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


  /* ---------- subject page: units + whole subject ---------- */
  function sbOk(){ return !!(window.SB && window.SB.ready && window.SB.ready()); }
  function ownedMap(){
    if (!sbOk() || !window.SB.signedIn()) return Promise.resolve({});
    var uid = (window.SB.user() || {}).id;
    return window.SB.select("purchases", "select=product_id&user_id=eq." + encodeURIComponent(uid) + "&status=eq.paid")
      .then(function(rows){ var m = {}; (rows || []).forEach(function(r){ m[r.product_id] = 1; }); return m; })
      .catch(function(){ return {}; });
  }
  function subjectPage(ctx, key){
    S.ctx = ctx; css();
    var esc = ctx.esc;
    var parts = String(key).split("~");
    var cat = parts[0] || "";
    var name = parts.slice(1).join("~");
    function draw(rows, own, bundleId){
      var rows2 = rows.slice();
      rows2.sort(function(a, b){ return (unitOf(a) || 99) - (unitOf(b) || 99); });
      var total = 0, anyNull = false;
      rows2.forEach(function(x){ if (x.price === null || x.price === undefined || x.price === "") { anyNull = true; } else { total += (x.price || 0); } });
      var units = rows2.filter(function(x){ return unitOf(x) > 0; }).length;
      var big = "";
      if (bundleId && rows2.length > 0){
        big = '<a class="mk-cta" href="#/set/' + esc(bundleId) + '">'
          + esc(L("पूरा सब्जेक्ट लो", "Get the whole subject")) + (anyNull ? ' — ' + L("दाम बाद में", "price soon") : (total ? ' ₹' + total : ' ' + L("फ्री", "Free"))) + '</a>'
          + '<div class="mk-ctaNote">' + esc(L("एक ही unlock code से सारे units खुलेंगे।", "One unlock code opens every unit.")) + '</div>';
      }
      var list = rows2.map(function(p){
        var isOwn = !!own[p.id];
        var uNo = unitOf(p);
        var ttl = uNo ? ("Unit " + uNo) : L("पूरा सब्जेक्ट", "Whole subject");
        var sub = unitNameOf(p) || (p.t && (en() ? (p.t.en || p.t.hi) : (p.t.hi || p.t.en))) || "";
        var price = (p.price === 0 || isSmp) ? L("फ्री", "Free") : ((p.price === null || p.price === undefined || p.price === "") ? L("दाम बाद में", "price soon") : '₹' + p.price);
        var isSmp = !!(p.isSample || (p.raw && p.raw.is_sample));
        var smp = isSmp ? '<span class="mk-tag" style="background:var(--accent);color:var(--bg);border-color:var(--accent);margin-left:6px">' + esc(L("सैंपल", "Sample")) + '</span>' : '';
        return '<div class="mk-unit' + (isOwn ? '' : ' lock') + '">'
          + '<div class="mk-un">' + (uNo ? esc(uNo) : '★') + '</div>'
          + '<div class="mk-um"><div class="mk-ut">' + esc(ttl) + (sub ? ' · ' + esc(sub) : '') + smp + '</div>'
          + '<div class="mk-us">' + esc(price) + (isOwn ? ' · ' + esc(L("तुम्हारा", "yours")) : '') + '</div></div>'
          + '<a class="mk-ub' + (isOwn ? ' own' : '') + '" href="#/buy/' + esc(p.id) + '">'
          + esc(isOwn ? L("पढ़ो", "Read") : L("खरीदो", "Buy")) + '</a>'
          + '<span style="flex:0 0 auto;color:var(--muted);font-size:18px;font-weight:800;margin-left:2px">›</span></div>';
      }).join("");
      var meta = (units ? units + " " + L("unit", "units") + " · " : "") + rows2.length + " " + L("नोट्स", "notes");
      ctx.app.innerHTML = ctx.head()
        + '<div class="wrap">'
        +   '<a class="crumb" href="#/explore">' + ctx.I.back + ' ' + esc(L("मार्केटप्लेस", "Marketplace")) + '</a>'
        +   '<h1 class="mk-h">' + esc(name || L("नोट्स", "Notes")) + '</h1>'
        +   '<p class="mk-sub">' + esc(meta) + '</p>'
        +   big
        +   '<div class="mk-subj">' + (list || '<div class="mk-empty">' + esc(L("इस विषय में अभी नोट्स नहीं हैं।", "No notes in this subject yet.")) + '</div>') + '</div>'
        + '</div>' + ctx.foot() + ctx.tabs("market");
      window.scrollTo(0, 0);
    }
    function fromItems(items){
      var rows = (items || []).filter(function(p){
        return String(p.cat || "") === cat && subjName(p).toLowerCase() === name.toLowerCase();
      });
      var ownP = ownedMap();
      var bundleP = (window.SB && window.SB.rpc)
        ? window.SB.rpc("sync_subject_bundle", { p_category: cat, p_subject: name }).catch(function(){ return null; })
        : Promise.resolve(null);
      Promise.all([ownP, bundleP]).then(function(a){ draw(rows, a[0] || {}, a[1] || null); })
        .catch(function(){ draw(rows, {}, null); });
    }
    if (S.items && S.items.length){ fromItems(S.items); return; }
    if (window.SHOP && SHOP.ready()){
      SHOP.load().then(function(items){ S.items = items || []; fromItems(S.items); });
      return;
    }
    fromItems([]);
  }

  function loadSets(){
    var base = CFG.supabaseUrl.replace(/\/$/, "");
    var hdr = { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey };
    fetch(base + "/rest/v1/bundles?select=id,title_hi,title_en,price,is_free,teacher_name,teacher_id,category&status=eq.live&limit=60", { headers: hdr })
      .then(function(r){ return r.ok ? r.json() : null; })
      .then(function(rows){
        SETS = rows || [];
        if (!SETS.length){ SETCOUNT = {}; return; }
        return fetch(base + "/rest/v1/bundle_items?select=bundle_id&limit=2000", { headers: hdr })
          .then(function(r){ return r.ok ? r.json() : null; })
          .then(function(items){
            SETCOUNT = {};
            (items || []).forEach(function(it){ SETCOUNT[it.bundle_id] = (SETCOUNT[it.bundle_id] || 0) + 1; });
          });
      })
      .then(function(){ renderList(); })
      .catch(function(){});
  }

  function setCard(b, esc){
    var t = (en() ? (b.title_en || b.title_hi) : (b.title_hi || b.title_en)) || "";
    var n = SETCOUNT[b.id] || 0;
    var price = b.is_free
      ? '<div class="mk-price mk-free">' + L("फ्री", "Free") + '</div>'
      : '<div class="mk-price">₹' + b.price + '<small>' + L("पूरा सेट", "whole set") + '</small></div>';
    return '<div class="mk-card mk-setcard">'
      + '<div class="mk-settag">' + L("सेट", "SET") + ' · ' + n + ' ' + (n === 1 ? L("नोट", "note") : L("नोट्स", "notes")) + '</div>'
      + '<div class="mk-t"><a href="#/set/' + esc(b.id) + '">' + esc(t) + '</a></div>'
      + (b.teacher_name ? '<div class="mk-who"><span class="mk-av">' + esc(b.teacher_name.trim().slice(0, 1).toUpperCase()) + '</span>' + esc(b.teacher_name) + '</div>' : '')
      + '<div class="mk-row">' + price
      + '<a class="mk-buy" href="#/set/' + esc(b.id) + '">' + L("सेट देखो", "See set") + '</a>'
      + '</div></div>';
  }

  function setPage(ctx, id){
    S.ctx = ctx;
    var esc = ctx.esc;
    var base = CFG.supabaseUrl.replace(/\/$/, "");
    var hdr = { apikey: CFG.supabaseAnonKey, Authorization: "Bearer " + CFG.supabaseAnonKey };
    var b = SETS.filter(function(x){ return x.id === id; })[0];
    function draw(set, items, prods){
      var t = (en() ? (set.title_en || set.title_hi) : (set.title_hi || set.title_en)) || "";
      var list = (items || []).map(function(it){
        var pr = (prods || []).filter(function(x){ return x.id === it.product_id; })[0];
        if (!pr) return "";
        var nm = en() ? (pr.title_en || pr.title_hi) : (pr.title_hi || pr.title_en);
        return '<div class="sh-li"><div class="m"><div class="l1">' + esc(nm || pr.id) + '</div>'
          + '<div class="l2">' + esc([pr.subject, pr.paper].filter(Boolean).join(" · ")) + '</div></div></div>';
      }).join("");
      var body = '<div class="wrap">'
        + '<a class="crumb" href="#/explore">' + L("मार्केटप्लेस", "Marketplace") + '</a>'
        + '<h1 class="ptitle">' + esc(t) + '</h1>'
        + '<div class="sh-note">' + L("इस सेट में " + (items || []).length + " नोट हैं — एक ही unlock code से सब खुलेंगे।", "This set has " + (items || []).length + " notes — one unlock code opens all of them.") + '</div>'
        + '<div class="card">' + (list || '<div class="sh-empty">' + L("इस सेट में अभी कोई नोट नहीं है।", "No notes in this set yet.") + '</div>') + '</div>';
      if (set.is_free){
        body += '<button class="btn btn-accent" id="set-get" data-set-free="' + esc(set.id) + '">' + L("फ्री में लो", "Get free") + '</button>'
          + '<div class="sh-err" id="set-e"></div>';
      } else {
        body += '<div class="sh-warn">' + L("खरीदने से पहले ठीक से देख लो — रिफंड नहीं होता।", "Look properly before you buy — there are no refunds.") + '</div>'
          + '<div class="sh-warn2"><a href="#/help">' + L("फाइल न खुले तो Help से मदद लो।", "If the file does not open, get help from Help.") + '</a></div>'
          + '<div class="card"><div style="font-weight:800;margin-bottom:6px">₹' + set.price + '</div><div id="set-pay">'
          + L("UPI देख रहे हैं…", "Checking UPI…") + '</div></div>'
          + '<div class="card"><div style="font-weight:800;margin-bottom:6px">' + L("पैसा भेज दिया?", "Sent the money?") + '</div>'
          + '<div class="sh-note" style="margin:0">' + L("पैसा जाँचा जा रहा है — 10 मिनट में यह सेट तुम्हारी लाइब्रेरी (मेरे नोट्स) में खुल जाएगा। कुछ टाइप करने की ज़रूरत नहीं।", "We are checking the payment — this set opens in My Notes within 10 minutes. Nothing to type.") + '</div>'
          + '<a class="btn btn-soft" href="#/help" style="margin-top:10px">' + L("मदद चाहिए?", "Need help?") + '</a>'
          + '<div class="sh-err" id="set-e"></div></div>';
      }
      body += '</div>' + ctx.foot() + ctx.tabs("market");
      var app = document.getElementById("app");
      app.innerHTML = body;
      SETPAGE = set;
      if (!set.is_free) drawSetPay(set);
    }
    function drawSetPay(set){
      var box = document.getElementById("set-pay");
      if (!box || !SB() || !SB().ready()) return;
      SB().select("settings", "select=value&key=eq.platform_upi").then(function(r){
        var vpa = ((r && r[0] && r[0].value) || "").trim();
        if (!vpa){
          box.innerHTML = '<div class="sh-note" style="margin:0"><b>' + L("UPI सेट नहीं हुआ", "UPI is not set up") + '</b> — ' + L("टीचर से पूछो, अभी पैसे भेजने की जगह नहीं है।", "ask the teacher, there is nowhere to send money yet.") + '</div>';
          return;
        }
        var nm = (en() ? (set.title_en || set.title_hi) : (set.title_hi || set.title_en)) || "";
        var qr = "";
        try {
          if (window.qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
          var q = qrcode(0, "M");
          q.addData("upi://pay?pa=" + encodeURIComponent(vpa) + "&pn=" + encodeURIComponent("Topper Notes") + "&am=" + set.price + "&cu=INR&tn=" + encodeURIComponent(nm));
          q.make();
          qr = '<div class="qrbox">' + q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) + '</div>';
        } catch(e){ qr = ""; }
        box.innerHTML = qr
          + '<div class="sh-note" style="margin:0 0 10px">' + L("QR स्कैन करके ₹", "Scan the QR and pay ₹") + set.price + L(" भेजो।", ".") + '</div>'
          + '<div class="sh-row"><button class="btn btn-soft" id="set-copy">' + L("UPI ID कॉपी", "Copy UPI ID") + '</button>'
          + '<button class="btn btn-accent" id="set-sent">' + L("मैंने पैसे भेज दिए", "I have paid") + '</button></div>'
          + '<div class="sh-err" id="set-e2"></div>';
        var cp = document.getElementById("set-copy");
        if (cp) cp.addEventListener("click", function(){
          try { navigator.clipboard.writeText(vpa); } catch(e){}
          cp.textContent = L("कॉपी हो गया: ", "Copied: ") + vpa;
        });
        var sn = document.getElementById("set-sent");
        if (sn) sn.addEventListener("click", function(){
          if (!SB().signedIn()){ setMsg(L("पहले लॉगिन करो", "Log in first")); return; }
          var u = SB().user() || {};
          sn.disabled = true;
          SB().insert("orders", {
            student_id: u.id,
            teacher_id: set.teacher_id || (set.raw && set.raw.teacher_id) || null,
            product_id: "",
            bundle_id: set.id,
            title: nm,
            amount: set.price,
            student_name: "",
            student_email: u.email || "",
            item_type: "set"
          }).then(function(){
            box.innerHTML = '<div class="sh-note" style="margin:0;border-color:var(--accent)"><b>' + L("ऑर्डर दर्ज हो गया", "Order placed") + '</b><br>' + L("पैसा जाँचा जा रहा है — 10 मिनट में यह सेट तुम्हारी लाइब्रेरी में खुल जाएगा। कुछ टाइप करने की ज़रूरत नहीं।", "We are checking the payment — this set opens in My Notes within 10 minutes. Nothing to type.") + '</div>';
          }).catch(function(e){
            sn.disabled = false;
            var e2 = document.getElementById("set-e2");
            if (e2) e2.textContent = (e && e.message) || L("नहीं हो पाया", "Could not do it");
          });
        });
      }).catch(function(){
        box.innerHTML = '<div class="sh-note" style="margin:0">' + L("UPI की जानकारी नहीं मिली।", "Could not load the UPI details.") + '</div>';
      });
    }
    function loadAndDraw(set){
      fetch(base + "/rest/v1/bundle_items?select=bundle_id,product_id,position&bundle_id=eq." + encodeURIComponent(set.id), { headers: hdr })
        .then(function(r){ return r.ok ? r.json() : []; })
        .then(function(items){
          var ids = (items || []).map(function(x){ return x.product_id; });
          if (!ids.length) return draw(set, [], []);
          return fetch(base + "/rest/v1/products_pub?select=id,title_hi,title_en,subject,paper&id=in.(" + ids.map(encodeURIComponent).join(",") + ")", { headers: hdr })
            .then(function(r){ return r.ok ? r.json() : []; })
            .then(function(prods){ draw(set, items, prods || []); });
        }).catch(function(){ draw(set, [], []); });
    }
    if (b){ loadAndDraw(b); return; }
    fetch(base + "/rest/v1/bundles?select=id,title_hi,title_en,price,is_free,teacher_name,teacher_id,category&id=eq." + encodeURIComponent(id), { headers: hdr })
      .then(function(r){ return r.ok ? r.json() : []; })
      .then(function(rows){ if (rows && rows[0]){ loadAndDraw(rows[0]); } else { location.hash = "#/explore"; } })
      .catch(function(){ location.hash = "#/explore"; });
  }

  /* ---------- router hook ---------- */
  function handle(p, ctx){
    if (p[0] === "explore"){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      explore(ctx);
      return true;
    }
    if (p[0] === "set" && p[1]){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      setPage(ctx, p[1]);
      return true;
    }
    if (p[0] === "m" && p[1]){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      itemPage(ctx, p[1]);
      return true;
    }
    if (p[0] === "sub" && p[1]){
      S.medium = ctx.medium; S.lang = ctx.lang || "en";
      var k = p[1];
      if (k.indexOf("%") > -1){ try { k = decodeURIComponent(k); } catch(e){} }
      subjectPage(ctx, k);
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
          price: sp.price, pdf: sd.pdf || "", demo: false, when: null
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
    var c = e.target.closest ? e.target.closest("[data-mk-cat],[data-mk-pay],[data-mk-board],[data-mk-uni]") : null;
    if (!c) return;
    var cat = c.getAttribute("data-mk-cat");
    var pay = c.getAttribute("data-mk-pay");
    var brd = c.getAttribute("data-mk-board");
    var uni = c.getAttribute("data-mk-uni");
    if (cat !== null){ S.cat = cat; S.board = ""; S.uni = ""; S.sem = ""; }
    if (pay !== null){ S.pay = pay; }
    if (brd !== null){ S.board = brd; }
    if (uni !== null){ S.uni = uni; }
    var host = document.getElementById("mk-filters");
    if (host) host.innerHTML = chipRow();
    bindFilters();
    renderList();
  });

  /* set page ke button — document par ek hi listener (per-node listener par bharosa nahi) */
  function setMsg(txt){
    var el = document.getElementById("set-e");
    if (el) el.textContent = txt;
  }
  function claimFree(btn){
    var set = SETPAGE;
    if (!set) return;
    if (!SB() || !SB().signedIn()){ setMsg(L("पहले लॉगिन करो", "Log in first")); return; }
    btn.disabled = true;
    SB().rpc("claim_free_bundle", { p_bundle: set.id }).then(function(ok){
      btn.disabled = false;
      setMsg(ok ? L("✓ सेट मेरे नोट्स में जुड़ गया", "✓ Set added to My Notes")
                : L("नहीं हो पाया — फिर कोशिश करो", "Could not do it — try again"));
    }).catch(function(err){ btn.disabled = false; setMsg(etext(err)); });
  }
  function claimCode(btn){
    var set = SETPAGE;
    if (!set) return;
    var inp = document.getElementById("set-code");
    var code = ((inp && inp.value) || "").trim();
    if (code.length < 3){ setMsg(L("code डालो", "Enter the code")); return; }
    if (!SB() || !SB().signedIn()){ setMsg(L("पहले लॉगिन करो", "Log in first")); return; }
    btn.disabled = true;
    SB().rpc("claim_code_bundle", { p_bundle: set.id, p_code: code }).then(function(ok){
      btn.disabled = false;
      setMsg(ok ? L("✓ सेट खुल गया — मेरे नोट्स देखो", "✓ Set unlocked — see My Notes")
                : L("code गलत है — फिर देखो", "That code is wrong — check again"));
    }).catch(function(err){ btn.disabled = false; setMsg(etext(err)); });
  }
  document.addEventListener("click", function(ev){
    var t = ev.target;
    if (!t || !t.closest) return;
    var g = t.closest("#set-get");
    if (g){ claimFree(g); return; }
    var o = t.closest("#set-open");
    if (o){ claimCode(o); return; }
  });

  window.MARKET = { handle: handle, homeCard: homeCard, demo: DEMO };
})();
