/* =====================================================================
   Topper Notes — Screen 3: मेरी लाइब्रेरी / My Library
   Ek hi jagah: unlock-code se jude kharide papers + marketplace se liye
   ya save kiye notes. Group: exam / subject ke hisaab se.
   Koi demo/dummy file nahi — sirf asli items. Khaali ho to saaf empty state.
   ===================================================================== */
(function(){
  var LIB_KEY   = "topperNotes.library.v1";      /* marketplace se save kiye */
  var PURCH_KEY = "topperNotes.purchases.v1";    /* unlock code wale papers */
  var SAMPLE    = "jee-physics-sample.html";     /* demo file (asli PDF nahi) */
  var C = null;

  function en(){ return !!(C && C.lang === "en"); }
  function cEn(){ return !!(C && C.medium === "en"); }
  function L(hi, e){ return en() ? e : hi; }
  function esc(s){ return C.esc(String(s == null ? "" : s)); }
  function rd(k, d){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch(e){ return d; } }
  function wr(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }

  var DEMO = [];   /* koi demo file nahi */

  function paperTitle(p){ return cEn() ? (p.en || p.name) : p.name; }

  function items(){
    var out = [];
    var D = (C && C.D) || window.TOPPER || { papers: [], groups: [] };

    /* 1. unlock code se jude papers */
    rd(PURCH_KEY, []).forEach(function(id){
      var p = (D.papers || []).filter(function(x){ return x.id === id; })[0];
      if (!p) return;
      var g = (D.groups || [])[0] || {};
      out.push({
        key: "p-" + p.id, kind: "paper",
        title: { hi: p.name, en: p.en || p.name },
        subject: L("B.Com सेम 1", "B.Com Sem 1"),
        exam: (C && C.pick) ? C.pick(g.title) : "DU SOL",
        price: p.price, pdf: null, code: p.code || "",
        when: null, demo: false
      });
    });

    /* 2. marketplace se save kiye (free sample / download) */
    var seen = {};
    rd(LIB_KEY, []).forEach(function(it){
      if (!it || !it.key) return;
      if (seen[it.key]) return;
      seen[it.key] = 1;
      if (it.pid) seen["pid:" + it.pid] = 1;
      if (it.title) seen["t:" + (it.title.hi || it.title.en || "")] = 1;
      out.push(it);
    });

    /* 3. demo items — jo pehle se saved hai wo dobara nahi */


    return out;
  }

  function groupOf(it){
    var g = it.exam || it.subject || L("दूसरे", "Other");
    return g;
  }

  function dlLink(it){
    if (it.kind === "paper"){
      var msg = "नमस्ते! मुझे " + paperTitle(it) + " की PDF फिर से भेज दो।";
      return '<a class="lib-act" target="_blank" rel="noopener" href="' + C.wa(msg) + '">' + esc(L("PDF माँगो", "Get PDF")) + '</a>';
    }
    if (it.pdf){
      return '<a class="lib-act" target="_blank" rel="noopener" href="' + esc(it.pdf) + '">' + esc(L("डाउनलोड", "Download")) + '</a>';
    }
    return '<span class="lib-act off">' + esc(L("जल्द", "Soon")) + '</span>';
  }

  function row(it){
    var title = cEn() ? it.title.en : it.title.hi;
    var sub = [];
    if (it.subject) sub.push(it.subject);
    if (it.price === 0) sub.push(L("फ्री", "Free"));
    else if (it.price) sub.push("₹" + it.price);
    /* koi demo label nahi — sab asli */
    return '<div class="lib-row">'
      + '<div class="lib-ic">' + C.I.doc + '</div>'
      + '<div class="lib-mid"><div class="lib-t">' + esc(title) + '</div>'
      +   '<div class="lib-s">' + esc(sub.join(" · ")) + '</div></div>'
      + dlLink(it)
      + '</div>';
  }

  function body(){
    var list = items();
    if (!list.length){
      return '<div class="lib-empty">'
        + '<div class="lib-eic">' + C.I.doc + '</div>'
        + '<b>' + esc(L("अभी कुछ नहीं खरीदा", "Nothing bought yet")) + '</b>'
        + '<span>' + esc(L("जो नोट्स खरीदोगे या फ्री सैंपल सेव करोगे, वो यहीं दिखेंगे।", "Notes you buy or free samples you save will show up here.")) + '</span>'
        + '<a class="btn btn-accent" href="#/explore">' + esc(L("मार्केटप्लेस देखो", "Open marketplace")) + '</a>'
        + ''
        + '</div>';
    }
    var order = [], map = {};
    list.forEach(function(it){
      var g = groupOf(it);
      if (!map[g]){ map[g] = []; order.push(g); }
      map[g].push(it);
    });
    return order.map(function(g){
      return '<div class="lib-g">' + esc(g) + ' <span>' + map[g].length + '</span></div>'
        + '<div class="card" style="padding:6px 14px">' + map[g].map(row).join("") + '</div>';
    }).join("");
  }

  function page(ctx){
    C = ctx;
    css();
    var all = items();
    var n = all.length;
    var dcount = all.filter(function(x){ return x.demo; }).length;
    var cloudSlot = null;
    ctx.app.innerHTML = ctx.head()
      + '<div class="wrap" style="padding-top:16px">'
      +   '<a class="crumb" href="#/mine">' + ctx.I.back + ' ' + esc(ctx.t("mine")) + '</a>'
      +   '<h1 class="ptitle">' + esc(L("मेरी लाइब्रेरी", "My Library")) + '</h1>'
      +   '<div class="pmeta">' + esc(L("खरीदी और सेव की फाइलें — exam और subject के हिसाब से", "Files you bought and saved — grouped by exam and subject")) + '</div>'
      +   '<div style="height:14px"></div>'
      +   '<div id="lib-cloud"></div>'
      +   body()
      +   '<div style="height:16px"></div>'
      + '</div>' + ctx.foot() + ctx.tabs("mine");
    cloudSlot = document.getElementById("lib-cloud");
    if (cloudSlot && window.SHOP && window.SHOP.library){
      cloudSlot.innerHTML = '<div class="lib-g">' + esc(L("खरीदी हुई PDF", "Bought PDFs")) + '</div><div class="card" style="padding:4px 14px"><div class="lib-s" style="padding:10px 0">' + esc(L("लोड हो रहा है…", "Loading…")) + '</div></div>';
      window.SHOP.library(ctx, cloudSlot);
    }
  }

  function css(){
    if (document.getElementById("lib-css")) return;
    var st = document.createElement("style");
    st.id = "lib-css";
    st.textContent = [
      ".lib-note{margin:2px 0 0;background:var(--soft);border:1px solid var(--soft-line);color:var(--muted);border-radius:12px;padding:9px 12px;font-size:11.5px;line-height:1.5}",
      ".lib-link{border:0;background:transparent;color:var(--accent);font:inherit;font-size:11.5px;font-weight:800;padding:0 0 0 4px;text-decoration:underline;cursor:pointer}",
      ".lib-g{font-size:12px;font-weight:800;letter-spacing:.2px;color:var(--muted);margin:14px 0 8px;display:flex;align-items:center;gap:6px}",
      ".lib-g span{font-size:10.5px;background:var(--soft);border:1px solid var(--soft-line);color:var(--accent);border-radius:999px;padding:1px 7px;font-weight:700}",
      ".lib-row{display:flex;align-items:center;gap:11px;padding:11px 0;border-bottom:1px solid var(--line)}",
      ".lib-row:last-child{border-bottom:0}",
      ".lib-ic{flex:0 0 38px;width:38px;height:38px;border-radius:12px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".lib-ic svg{width:18px;height:18px}",
      ".lib-mid{min-width:0;flex:1}",
      ".lib-t{font-size:13.5px;font-weight:700;line-height:1.35}",
      ".lib-s{font-size:11px;color:var(--muted);margin-top:2px}",
      ".lib-act{flex:0 0 auto;border:1px solid var(--soft-line);background:var(--soft);color:var(--accent);border-radius:11px;padding:8px 12px;font-size:11.5px;font-weight:800;white-space:nowrap}",
      ".lib-act.off{color:var(--muted);border-color:var(--line);background:var(--bg)}",
      ".lib-empty{text-align:center;padding:26px 10px 8px}",
      ".lib-eic{width:56px;height:56px;margin:0 auto 12px;border-radius:18px;background:var(--soft);color:var(--accent);display:flex;align-items:center;justify-content:center}",
      ".lib-eic svg{width:26px;height:26px}",
      ".lib-empty b{display:block;font-size:16px;margin-bottom:6px}",
      ".lib-empty span{display:block;font-size:12.5px;color:var(--muted);line-height:1.6;margin-bottom:16px}",
      ".lib-empty .btn{max-width:280px;margin:0 auto}",
      ".lib-empty .lib-link{display:inline-block;margin-top:12px}"
    ].join("");
    document.head.appendChild(st);
  }

  /* marketplace item page se free sample save karne ke liye */
  function save(it){
    if (!it || !it.key) return;
    var l = rd(LIB_KEY, []);
    for (var i = 0; i < l.length; i++) if (l[i].key === it.key) return;
    l.push(it);
    wr(LIB_KEY, l);
  }

  function handle(p, ctx){
    if (p[0] !== "library") return false;
    page(ctx);
    return true;
  }

  window.LIB = { handle: handle, save: save, count: function(){ return items().length; }, DEMO: DEMO };
})();
