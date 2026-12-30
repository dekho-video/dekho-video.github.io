(function(){
var D = window.TOPPER;
/* purane naam (topperNotes.*) se naye tn_* me — ek baar, chupchap */
(function(){
  var MAP = { "tn_purchases_v1":"topperNotes.purchases.v1", "tn_theme":"topperNotes.theme",
    "tn_medium":"topperNotes.medium", "tn_lang":"topperNotes.lang", "tn_apkbar_v1":"topperNotes.apkBar.v1",
    "tn_library_v1":"topperNotes.library.v1" };
  try {
    for (var k in MAP){
      var v = localStorage.getItem(MAP[k]);
      if (v !== null && localStorage.getItem(k) === null) localStorage.setItem(k, v);
      if (v !== null) localStorage.removeItem(MAP[k]);
    }
  } catch(e){}
})();
var KEY = "tn_purchases_v1";
var THEME_KEY = "tn_theme";
var MEDIUM_KEY = "tn_medium";
var LANG_KEY = "tn_lang";
var app = document.getElementById("app");
var board = D.boards[0];
var q = "";
var qrTimer = null;
var medium = (function(){ try { var m = localStorage.getItem(MEDIUM_KEY); return (m === "en") ? "en" : "hi"; } catch(e){ return "hi"; } })();
function setMedium(m){ medium = (m === "en") ? "en" : "hi"; try { localStorage.setItem(MEDIUM_KEY, medium); } catch(e){} }
/* UI ki bhasha (lang) aur notes ki bhasha (medium) alag-alag hain.
   lang = app ka text (buttons, headings, errors) — default Hindi.
   medium = notes/paper ka content. */
var lang = (function(){ try { var v = localStorage.getItem(LANG_KEY); return (v === "en") ? "en" : "hi"; } catch(e){ return "hi"; } })();
function setLang(l){ lang = (l === "hi") ? "hi" : "en"; try { localStorage.setItem(LANG_KEY, lang); } catch(e){} }
function isEn(){ return lang === "en"; }

var STR = {
  hi: {
    tag: "क्लास 5 से ग्रेजुएशन तक — साफ़ नोट्स",
    hello: "नमस्ते", hero1: "आज क्या पढ़ना है?", hero2: "नोट्स तैयार हैं।",
    search: "क्लास, पेपर या university खोजो",
    pill1: "फ्री सैंपल", pill2: "UPI से पेमेंट",
    medHi: "हिंदी मीडियम", medEn: "English Medium",
    home: "होम", market: "मार्केटप्लेस", mine: "मेरे नोट्स", help: "मदद",
    comboK: "पूरा सेमेस्टर", comboT: "कॉम्बो — सारे तैयार पेपर एक साथ", comboBtn: "अनलॉक करो",
    comboNote: "तैयार पेपर के हिसाब से दाम तय होगा",
    testT: "टेस्ट सीरीज़", testP: "परीक्षा से पहले पेपर-जैसा टेस्ट और उत्तर। अभी तैयार हो रहा है।", testBtn: "सहायता पेज देखो",
    soon: "जल्द आएगा", ready: "तैयार", readyNow: "अभी तैयार", comingSoon: "जल्द आ रहा है",
    back: "वापस", searchH: "खोज", results: "नतीजे",
    noRes: "इस नाम से कुछ नहीं मिला। सहायता पेज पर देख लो।",
    view: "देखो", ask: "पूछो",
    sample: "फ्री सैंपल", sampleSub: "फ्री नमूना", fullNotes: "पूरे पेपर के नोट्स", perPaper: "प्रति पेपर",
    sampleBtn: "सैंपल देखो (फ्री)", fullBtn: "पूरा पेपर लो", tapHint: "दबाओ",
    how: "कैसे मिलेगा", s1t: "पहले सैंपल देखो", s1p: "फ्री नमूना — देख लो कि लिखाई तुम्हारे काम की है।",
    s2t: "अनलॉक करो", s2p: "UPI QR स्कैन करो, पैसे भेजो।", s3t: "PDF तुरंत", s3p: "पैसा जाँचने के बाद नोट अपने आप तुम्हारी लाइब्रेरी में खुल जाएगा।",
    bullets: "क्या-क्या मिलेगा", faq: "सवाल",
    unlockT: "अनलॉक करो", scan: "QR को UPI ऐप से स्कैन करो",
    noVpaT: "UPI ID सेट नहीं है", noVpaP: "जल्द चालू होगा। तब तक सहायता पेज देखो।",
    afterPay: "पैसे भेजने के बाद", afterPayP: "पैसे जाँचने के बाद PDF अपने आप तुम्हारी लाइब्रेरी में खुल जाएगा।",
    paidBtn: "भेज दिया — सहायता से संपर्क करो",
    mineSub: "खरीदा हुआ पेपर लाइब्रेरी में खुलेगा", codeT: "कोड (सिर्फ़ पुराने के लिए)", open: "खोलो",
    myPapers: "मेरे पेपर", none: "अभी कुछ नहीं। मार्केटप्लेस से नोट्स लो।", news: "नया क्या आया", newTag: "नया", pdf: "PDF",
    helpSub: "ऑर्डर, पेमेंट या PDF — कुछ भी पूछो", helpBtn: "सहायता",
    order3: "3 कदम में ऑर्डर", payT: "पेमेंट", payP: "UPI से। पैसा जाँचने के बाद PDF अपने आप लाइब्रेरी में खुल जाएगा।",
    foot1: "Topper Notes · हिंदी और English नोट्स", foot2: "पेपर या सवाल: सहायता पेज",
    aiT: "उत्तर जाँच", ai1: "अपने लिखे जवाब की फोटो भेजो", ai2: "AI 2-3 बार पढ़कर नंबर और सुधार देगा", ai3: "शुरू में फ्री", aiBtn: "जाँच शुरू करो",
    soonNotes: "इस पेपर के नोट्स बन रहे हैं", soonNotesP: "तैयार होते ही यहीं दिख जाएंगे।",
    notifyBtn: "सहायता पेज देखो", classes: "क्लास चुनो", whatReady: "अभी क्या तैयार है", nothingYet: "अभी कुछ तैयार नहीं है",
    nothingYetP: "क्लास 5–12 के नोट्स पर काम शुरू होगा। अपनी क्लास बता दो, तैयार होते ही खबर कर देंगे।",
    noteMine: "खरीदे हुए पेपर और PDF",
    faq1q: "PDF हिंदी में है?", faq1a: "हाँ, हिंदी मीडियम में। ज़रूरी English शब्द ब्रैकेट में साथ हैं।",
    faq2q: "पैसे कैसे भेजूँ?", faq2a: "UPI से — QR स्कैन करके। पैसे आने पर PDF तुरंत।",
    faq3q: "उत्तर जाँच कब शुरू होगी?", faq3a: "जल्द। शुरू में फ्री रहेगी — फोटो भेजो, नंबर और सुधार मिलेगा।",
    back2paper: "पेपर", otherPaper: "दूसरा पेपर देखो", msgSent: "सैंपल", comboAll: "सारे तैयार पेपर कॉम्बो में",
    mine_t: "मेरे नोट्स", secMine: "मेरे नोट्स",
    qrValid: "QR की उम्र", qrExpired: "QR expire हो गया", qrExpiredP: "नया QR बनाओ और फिर स्कैन करो।", qrNew: "नया QR बनाओ",
    copyUpi: "UPI ID copy करो", copyAmt: "Amount copy करो", openUpi: "PhonePe / GPay / Paytm में खोलो", copied: "Copy हो गया"
  },
  en: {
    tag: "Class 5 to graduation — clean notes",
    hello: "Hi", hero1: "What do you want to study today?", hero2: "Notes are ready.",
    search: "Search class, paper or university",
    pill1: "Free sample", pill2: "Pay by UPI",
    medHi: "Hindi Medium", medEn: "English Medium",
    home: "Home", market: "Marketplace", mine: "My Notes", help: "Help",
    comboK: "FULL SEMESTER", comboT: "Combo — all ready papers together", comboBtn: "Unlock",
    comboNote: "Final price depends on ready papers",
    testT: "Test Series", testP: "Exam-style tests with answers before your paper. Coming soon.", testBtn: "See the Help page",
    soon: "जल्द आएगा", ready: "तैयार", readyNow: "अभी तैयार", comingSoon: "जल्द आ रहा है",
    back: "Back", searchH: "Search", results: "results",
    noRes: "Nothing matched that. Check the Help page.",
    view: "View", ask: "Ask",
    sample: "Free sample", sampleSub: "Free sample", fullNotes: "Full paper notes", perPaper: "per paper",
    sampleBtn: "See the free sample", fullBtn: "Get the full paper", tapHint: "Tap",
    how: "How you get it", s1t: "Check the sample", s1p: "A free sample — see if the notes work for you.",
    s2t: "Unlock it", s2p: "Scan the UPI QR and pay.", s3t: "PDF right away", s3p: "Once we check the payment, the note opens in your library by itself.",
    bullets: "What you get", faq: "Questions",
    unlockT: "Unlock", scan: "Scan the QR with any UPI app",
    noVpaT: "UPI ID not set yet", noVpaP: "Coming soon. For now, see the Help page.",
    afterPay: "After you pay", afterPayP: "Once we check the payment, the PDF opens in your library by itself.",
    paidBtn: "I've paid — contact support",
    mineSub: "A bought paper opens in your library", codeT: "Code (only for old papers)", open: "Open",
    myPapers: "My papers", none: "Nothing yet. Enter a code or see the Help page.", news: "What's new", newTag: "New", pdf: "PDF",
    helpSub: "Order, payment or PDF — ask anything", helpBtn: "Support",
    order3: "Order in 3 steps", payT: "Payment", payP: "By UPI. Once we check the payment, the PDF opens in your library by itself.",
    foot1: "Topper Notes · Hindi and English notes", foot2: "Papers or questions: see the Help page",
    aiT: "Answer checking", ai1: "Send a photo of your written answer", ai2: "AI reads it 2-3 times and gives marks plus fixes", ai3: "Free to start", aiBtn: "Start checking",
    soonNotes: "Notes for this paper are coming soon", soonNotesP: "They will appear right here as soon as they are ready.",
    notifyBtn: "See the Help page", classes: "CHOOSE A CLASS", whatReady: "WHAT IS READY", nothingYet: "Nothing yet",
    nothingYetP: "Class 5–12 notes are being written. Tell us your class and we will message you when they are ready.",
    noteMine: "Bought papers and PDFs",
    faq1q: "Are the notes in Hindi?", faq1a: "The Hindi medium notes are in Hindi, with key English terms in brackets.",
    faq2q: "How do I pay?", faq2a: "By UPI — scan the QR. The PDF follows as soon as payment lands.",
    faq3q: "When does answer checking start?", faq3a: "Soon, and free to start — send a photo, get marks and fixes.",
    back2paper: "Paper", otherPaper: "See another paper", msgSent: "Ask for the sample", comboAll: "All ready papers in one combo",
    mine_t: "My Notes", secMine: "My Notes",
    qrValid: "QR valid for", qrExpired: "QR expired", qrExpiredP: "Make a new one and scan again.", qrNew: "Make a new QR",
    copyUpi: "Copy UPI ID", copyAmt: "Copy amount", openUpi: "Open in PhonePe / GPay / Paytm", copied: "Copied"
  }
};
function t(k){ return (STR[lang] && STR[lang][k]) || STR.en[k] || STR.hi[k] || k; }
function pick(o){ return (typeof o === "string") ? o : ((o && (o[lang] || o.hi)) || ""); }

function esc(s){ return String(s).replace(/[&<>"]/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function money(n){ return "₹" + n; }
function pline(p){ if (!p.units) return isEn() ? "जल्द आएगा" : (p.line || ""); return isEn() ? (p.units + " units") : ((p.units + " यूनिट") + (p.price ? "" : "")); }
/* Public number nahi hai — har support request #/help par jaati hai.
   Number wapas chahiye to D.whatsapp me daal do, link wa.me ban jayega. */
function wa(msg){ return D.whatsapp ? ("https://wa.me/" + D.whatsapp + "?text=" + encodeURIComponent(msg)) : "#/help"; }
function get(){ try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch(e){ return []; } }
function set(l){ try { localStorage.setItem(KEY, JSON.stringify(l)); } catch(e){} }
function has(id){ return get().indexOf(id) > -1; }
function paper(id){ return D.papers.filter(function(p){ return p.id === id; })[0]; }
function group(id){ return D.groups.filter(function(g){ return g.id === id; })[0]; }
function section(id){ return D.sections.filter(function(s){ return s.id === id; })[0]; }

var I = {
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.6-3.6"/></svg>',
  wa:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 00-8.6 15L2 22l5.1-1.3A10 10 0 1012 2zm0 2a8 8 0 11-4.2 14.8l-.4-.2-2.8.7.8-2.7-.2-.4A8 8 0 0112 4zm-3 4c-.3 0-.6.1-.8.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.7 2.7 4.2 3.7 2 .8 2.5.7 2.9.6.5 0 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2 0-.1-.2-.2-.4-.3l-1.6-.8c-.2-.1-.4-.1-.5.1l-.7.9c-.1.2-.3.2-.5.1-.2-.1-.9-.3-1.7-1.1-.6-.6-1-1.3-1.1-1.5-.1-.2 0-.3.1-.4l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.6z"/></svg>',
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M15 5l-7 7 7 7"/></svg>',
  chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 5l7 7-7 7"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5.5 10v9.5h13V10"/></svg>',
  notes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="4.5" y="3" width="15" height="18" rx="3"/><path d="M8.5 8h7M8.5 12h7M8.5 16h4"/></svg>',
  help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 113.6 2.3c-.6.4-1 .9-1 1.7"/><circle cx="12" cy="16.8" r=".9" fill="currentColor" stroke="none"/></svg>',
  school:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M3 9l9-5 9 5-9 5z"/><path d="M6 11v6c0 1.5 2.7 2.7 6 2.7s6-1.2 6-2.7v-6"/></svg>',
  cap:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M2 8l10-4 10 4-10 4z"/><path d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5"/></svg>',
  target:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></svg>',
  book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H19v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M8 7h7"/></svg>',
  doc:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/></svg>',
  sun:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.2 5.2l1.4 1.4M17.4 17.4l1.4 1.4M18.8 5.2l-1.4 1.4M6.6 17.4l-1.4 1.4"/></svg>',
  moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z"/></svg>'
};

function isDark(){ return document.documentElement.getAttribute("data-theme") === "dark"; }

function head(){ return '<header class="top"><div class="bar">'
  + '<div class="mark">TN</div>'
  + '<div><div class="bname">' + esc(D.brand.name) + '</div><div class="btag">' + esc(t("tag")) + '</div></div>'
  + '<button class="tbtn" id="theme" aria-label="' + (isDark() ? 'Switch to light theme' : 'Switch to dark theme') + '">' + (isDark() ? I.sun : I.moon) + '</button>'
  + '</div></header>'; }

function tabs(active){
  var MKICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9"/><path d="M3 9h18v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 21v-6h6v6"/></svg>';
  var list = [["", t("home"), I.home, "home"], ["#/explore", t("market"), MKICON, "market"], ["#/mine", t("mine"), I.notes, "mine"], ["#/help", t("help"), I.help, "help"]];
  return '<nav class="tabs">' + list.map(function(x){
    var href = x[0] ? "#" + x[0].replace(/^#/, "") : "#/";
    return '<a href="' + href + '" class="' + (x[3] === active ? "on" : "") + '">' + x[2] + '<span>' + x[1] + '</span></a>';
  }).join("") + '</nav>';
}

function foot(){ return '<div class="foot">' + esc(t("foot1")) + '<br>' + esc(t("foot2")) + '</div>'; }

var SICON = { school: "school", grad: "cap", comp: "target" };

function scardHtml(c){
  return '<a class="scard" href="' + c.href + '"><div class="si">' + I[c.icon] + '</div>'
    + '<div class="st">' + esc(c.t) + '</div><div class="ss">' + esc(c.s) + '</div></a>';
}
function sectionCards(){
  var cards = D.sections.map(function(s){
    var href = (s.id === "school") ? "#/b" : (s.id === "grad") ? "#/u" : ("#/s/" + s.id);
    return { href: href, icon: SICON[s.id] || "school", t: pick(s.title), s: pick(s.sub) };
  });
  var html = cards.map(scardHtml).join("");
  html += scardHtml({ href: "#/mine", icon: "notes", t: t("mine"), s: t("noteMine") });
  return '<div class="sgrid">' + html + '</div>';
}

function comboBlock(){
  return '<div class="combo"><div class="k">' + esc(t("comboK")) + '</div><h3>' + esc(t("comboT")) + '</h3>'
    + '<div class="row2"><div class="big">' + money(D.combo.price) + '</div><div class="was">' + money(D.combo.was) + '</div></div>'
    + '<a class="btn btn-white" href="#/combo/pay">' + esc(t("comboBtn")) + ' — ' + money(D.combo.price) + '</a>'
    + '<div class="note">' + esc(t("comboNote")) + '</div></div>';
}

function testBlock(){
  return '<div class="sec"><div class="card"><h3>' + esc(t("testT")) + '<span class="tag">' + esc(t("soon")) + '</span></h3>'
    + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(t("testP")) + '</p>'
    + '<a class="btn btn-soft" target="_blank" rel="noopener" href="' + wa(isEn() ? "Hi! Tell me about the Test Series." : "नमस्ते! टेस्ट सीरीज़ के बारे में जानकारी चाहिए।") + '">' + esc(t("testBtn")) + '</a></div></div>';
}

function home(){
  app.innerHTML = head()
    + '<div class="hero"><div class="hello">' + esc(t("hello")) + '</div>'
    + '<h1>' + esc(t("hero1")) + '<br>' + esc(t("hero2")) + '</h1>'
    + '<div class="msw">'
    +   '<button class="mbtn' + (medium === "hi" ? " on" : "") + '" data-medium="hi">' + esc(t("medHi")) + '</button>'
    +   '<button class="mbtn' + (medium === "en" ? " on" : "") + '" data-medium="en">' + esc(t("medEn")) + '</button>'
    + '</div>'
    + '<div class="search">' + I.search + '<input id="q" placeholder="' + esc(t("search")) + '" value="' + esc(q) + '"></div>'
    + '<div class="trust"><span class="pill">' + esc(t("pill2")) + '</span><span class="pill">' + esc(isEn() ? "Unlock code" : "Unlock code से PDF") + '</span></div></div>'
    + '<div id="body">' + sectionCards() + testBlock() + '</div>'
    + '<div id="results" style="display:none"></div>'
    + foot() + tabs("home");
  var inp = document.getElementById("q");
  if (inp){
    inp.addEventListener("input", function(){ q = inp.value; doSearch(); });
    if (q) doSearch();
  }
}

function searchItems(){
  var out = [];
  D.sections.forEach(function(s){
    out.push({t: pick(s.title), n: pick(s.sub), hash: "#/s/" + s.id});
    if (s.kind === "classes"){
      s.classes.forEach(function(c){ out.push({t: pick(c.label), n: pick(s.title) + " · " + D.boards.join(" / "), wa: "नमस्ते! मुझे " + pick(c.label) + " (" + board + ") के नोट्स चाहिए।"}); });
    } else {
      (s.items || []).forEach(function(it){
        out.push({t: pick(it.label), n: pick(it.note) || pick(s.title), hash: it.group ? "#/g/" + it.group : null, wa: "नमस्ते! मुझे " + pick(it.label) + " के नोट्स चाहिए।"});
      });
    }
  });
  boards().forEach(function(b){
    out.push({t: pick(b.name), n: pick(b.sub), hash: "#/b/" + b.id});
    b.classes.forEach(function(c){
      out.push({t: pick(c.label), n: pick(b.name), hash: "#/b/" + b.id + "/" + c.id});
      if (c.streams){
        c.streams.forEach(function(st){
          out.push({t: pick(st.label), n: pick(b.name) + " · " + pick(c.label), hash: "#/b/" + b.id + "/" + c.id});
          st.subjects.forEach(function(sub){
            out.push({t: sub, n: pick(b.name) + " · " + pick(c.label) + " · " + pick(st.label), hash: "#/b/" + b.id + "/" + c.id + "/" + encodeURIComponent(sub)});
          });
        });
      } else {
        (c.subjects || []).forEach(function(sub){
          out.push({t: sub, n: pick(b.name) + " · " + pick(c.label), hash: "#/b/" + b.id + "/" + c.id + "/" + encodeURIComponent(sub)});
        });
      }
    });
  });
  unis().forEach(function(u){
    out.push({t: pick(u.name), n: pick(u.sub), hash: "#/u/" + u.id});
    u.courses.forEach(function(c){
      out.push({t: pick(c.label), n: pick(u.name), hash: "#/u/" + u.id + "/" + c.id});
    });
  });
  D.papers.filter(function(p){ return p.medium === medium; }).forEach(function(p){
    out.push({t: p.name, n: p.en + " · " + (p.ready ? money(p.price) : t("soon")), hash: p.ready ? "#/p/" + p.id : null, wa: "नमस्ते! मुझे " + p.name + " के नोट्स चाहिए।"});
  });
  return out;
}

function doSearch(){
  var box = document.getElementById("results"), body = document.getElementById("body");
  if (!box) return;
  var term = q.trim().toLowerCase();
  if (!term){ box.style.display = "none"; box.innerHTML = ""; if (body) body.style.display = ""; return; }
  if (body) body.style.display = "none";
  var terms = term.split(/\s+/).filter(Boolean);
  var hits = searchItems().filter(function(x){
    var hay = (x.t + " " + x.n).toLowerCase().replace(/\./g, "");
    return terms.every(function(w){ return hay.indexOf(w.replace(/\./g, "")) > -1; });
  });
  box.style.display = "";
  box.innerHTML = '<div class="sec"><div class="sec-head"><div><h2>' + esc(t("searchH")) + '</h2><div class="sub">' + hits.length + ' ' + esc(t("results")) + '</div></div></div>'
    + (hits.length ? hits.slice(0, 12).map(function(x){
        var href = x.hash ? x.hash : wa(x.wa), ext = x.hash ? "" : ' target="_blank" rel="noopener"';
        return '<a class="bcard"' + ext + ' href="' + href + '"><div class="ic">' + I.doc + '</div>'
          + '<div><div class="bt">' + esc(x.t) + '</div><div class="bs">' + esc(x.n) + '</div></div>'
          + '<div class="go">' + I.chev + '</div></a>';
      }).join("") : '<div class="card"><p style="margin:0;font-size:13.5px;color:var(--muted)">' + esc(t("noRes")) + '</p></div>')
    + '</div>';
}

function sectionPage(id){
  var s = section(id);
  if (!s) return home();
  var intro = pick(s.intro);
  var bodyHtml = "";
  if (s.kind === "classes"){
    bodyHtml = '<div class="boards">' + D.boards.map(function(b){
        return '<button class="bchip' + (b === board ? " on" : "") + '" data-board="' + esc(b) + '">' + esc(b) + '</button>';
      }).join("") + '</div>'
      + '<div class="subhead">' + esc(t("classes")) + '</div>'
      + '<div class="cgrid">' + s.classes.map(function(c){
        var label = pick(c.label);
        var msg = "नमस्ते! मुझे " + label + " (" + board + ") के नोट्स चाहिए। कब तक तैयार होंगे?";
        return '<a class="ccard" target="_blank" rel="noopener" href="' + wa(msg) + '"><div class="num">' + esc(String(label).replace(/[^0-9]/g, "")) + '</div>'
          + '<div><div class="cl">' + esc(label) + '</div><div class="cs">' + esc(board) + ' · ' + esc(t("soon")) + '</div></div></a>';
      }).join("") + '</div>'
      + '<div class="subhead">' + esc(t("whatReady")) + '</div>'
      + '<div class="card"><h3>' + esc(t("nothingYet")) + '</h3>'
      + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(t("nothingYetP")) + '</p>'
      + '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa("नमस्ते! मुझे स्कूल के नोट्स चाहिए (" + board + ")। तैयार होने पर बताइए।") + '">' + I.wa + ' ' + esc(t("notifyBtn")) + '</a></div>';
  } else {
    var items = (s.items || []);
    var readyItems = items.filter(function(it){ return it.ready; });
    var soonItems = items.filter(function(it){ return !it.ready; });
    var row = function(it){
      var href = it.group ? "#/g/" + it.group : wa("नमस्ते! मुझे " + pick(it.label) + " के नोट्स चाहिए।");
      var ext = it.group ? "" : ' target="_blank" rel="noopener"';
      return '<a class="bcard"' + ext + ' href="' + href + '"><div class="ic">' + (s.id === "grad" ? I.cap : I.target) + '</div>'
        + '<div><div class="bt">' + esc(pick(it.label)) + '</div><div class="bs">' + esc(pick(it.note)) + '</div></div>'
        + (it.ready ? '<span class="badge" style="margin-left:auto">' + esc(t("ready")) + '</span>' : '<span class="badge soon" style="margin-left:auto">' + esc(t("soon")) + '</span>')
        + '<div class="go">' + I.chev + '</div></a>';
    };
    bodyHtml = (readyItems.length ? '<div class="subhead">' + esc(t("readyNow")) + '</div>' + readyItems.map(row).join("") : '')
      + (soonItems.length ? '<div class="subhead">' + esc(t("comingSoon")) + '</div>' + soonItems.map(row).join("") : '');
  }
  app.innerHTML = head() + '<div class="wrap"><a class="crumb" href="#/">' + I.back + ' ' + esc(t("home")) + '</a>'
    + '<h1 class="ptitle">' + esc(pick(s.title)) + '</h1><div class="pmeta">' + esc(pick(s.sub)) + '</div>'
    + (intro ? '<p class="intro">' + esc(intro) + '</p>' : '')
    + bodyHtml + '</div>' + foot() + tabs("home");
}

function groupPage(id){
  var g = group(id);
  if (!g) return home();
  var ids = (g.papers && (g.papers[medium] || g.papers.hi)) || [];
  var gtitle = pick(g.title), gsub = pick(g.sub);
  var ready = ids.map(paper).filter(function(p){ return p && p.ready; });
  var soon = ids.map(paper).filter(function(p){ return p && !p.ready; });
  function tile(p, isReady){
    var href = isReady ? "#/p/" + p.id : wa(isEn() ? "Hi! When will " + p.name + " notes be ready?" : "नमस्ते! " + gtitle + " के " + p.name + " के नोट्स कब तक तैयार होंगे?");
    var ext = isReady ? "" : ' target="_blank" rel="noopener"';
    return '<a class="tile"' + ext + ' href="' + href + '"><div class="ic">' + I.book + '</div>'
      + '<div><div class="lt">' + esc(p.name) + '</div><div class="ls">' + esc(pline(p)) + '</div></div>'
      + '<div class="lp">' + ((isReady && p.price) ? money(p.price) + '<small>' + esc(t("perPaper")) + '</small>' : (isReady ? '<span class="badge">' + esc(t("ready")) + '</span>' : '<span class="badge soon">' + esc(t("soon")) + '</span>')) + '</div></a>';
  }
  app.innerHTML = head() + '<div class="wrap"><a class="crumb" href="#/s/grad">' + I.back + ' ' + esc(t("back")) + '</a>'
    + '<h1 class="ptitle">' + esc(gtitle) + '</h1><div class="pmeta">' + esc(gsub) + '</div>'
    + (ready.length ? '<div class="subhead">' + esc(t("readyNow")) + '</div>' + ready.map(function(p){ return tile(p, true); }).join("") : '')
    + (soon.length ? '<div class="subhead">' + esc(t("comingSoon")) + '</div>' + soon.map(function(p){ return tile(p, false); }).join("") : '')
    + (ready.length ? '<div class="card" style="margin-top:14px"><h3>' + esc(t("comboT")) + '</h3>'
        + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(t("comboAll")) + ' ' + money(D.combo.price) + '</p>'
        + '<a class="btn btn-accent" href="#/combo/pay">' + esc(t("comboBtn")) + ' — ' + money(D.combo.price) + '</a></div>' : '')
    + '</div>' + foot() + tabs("home");
}

function aiBlock(){
  return '<div class="ai"><h3>' + esc(t("aiT")) + '<span class="tag">' + esc(t("soon")) + '</span></h3><ul>'
    + '<li>' + esc(t("ai1")) + '</li><li>' + esc(t("ai2")) + '</li><li>' + esc(t("ai3")) + '</li></ul>'
    + '<a class="btn btn-soft" target="_blank" rel="noopener" href="' + wa(isEn() ? "Hi! I want to start answer checking. My paper: " : "नमस्ते! मुझे उत्तर जाँच शुरू करनी है। मेरा पेपर: ") + '">' + esc(t("aiBtn")) + '</a></div>';
}

function paperPage(p){
  if (!p) return home();
  if (!p.ready){
    app.innerHTML = head() + '<div class="wrap"><a class="crumb" href="#/">' + I.back + ' ' + esc(t("home")) + '</a>'
      + '<h1 class="ptitle">' + esc(p.name) + '</h1><div class="pmeta">' + esc(p.en) + ' <span class="tag">' + esc(t("soon")) + '</span></div>'
      + '<div class="card"><h3>' + esc(t("soonNotes")) + '</h3>'
      + '<p style="margin:0 0 14px;font-size:13.5px;color:var(--muted)">' + esc(t("soonNotesP")) + '</p>'
      + '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa("नमस्ते! मुझे " + p.name + " के नोट्स चाहिए। तैयार होने पर बताइए।") + '">' + I.wa + ' ' + esc(t("notifyBtn")) + '</a></div>'
      + '</div>' + foot() + tabs("home");
    return;
  }
  app.innerHTML = head() + '<div class="wrap"><a class="crumb" href="#/">' + I.back + ' ' + esc(t("home")) + '</a>'
    + '<h1 class="ptitle">' + esc(p.name) + '</h1><div class="pmeta">' + esc(p.en) + ' · ' + esc(pline(p)) + '</div>'
    + (p.sample
        ? '<a class="tile" href="#/p/' + p.id + '/sample"><div class="ic">' + I.doc + '</div>'
          + '<div><div class="lt">' + esc(t("sampleBtn")) + '</div><div class="ls">' + esc(t("sampleSub")) + '</div></div><div class="lp">' + I.chev + '</div></a>'
        : '')
    + '<div id="smpSlot"></div>'
    + '<div class="card" style="margin:0 0 14px">'
    +   '<div style="display:flex;align-items:baseline;gap:9px;margin:0 0 10px">'
    +     '<div style="font-size:22px;font-weight:800;letter-spacing:-.4px">' + (p.price ? money(p.price) : (lang === "en" ? "Price coming soon" : "दाम बाद में")) + '</div>'
    +     '<div style="font-size:11.5px;color:var(--muted)">' + (p.units ? esc(p.units + " " + (lang === "en" ? "units" : "यूनिट")) : '') + '</div>'
    +   '</div>'
    + (p.price
        ? '<a class="btn btn-accent" style="min-height:52px;font-size:15px" href="#/p/' + p.id + '/buy">' + esc(t("fullBtn")) + ' — ' + money(p.price) + '</a>'
        : '<div class="hint" style="margin:0">' + (lang === "en" ? "Price is not set yet — it will show here." : "दाम अभी सेट नहीं हुआ — यहीं दिखेगा।") + '</div>')
    + '</div>'
    + '<div class="card" style="margin-top:14px"><h3>' + esc(t("how")) + '</h3><ol class="steps">'
    +   '<li><b>' + esc(t("s1t")) + '</b><span>' + esc(t("s1p")) + '</span></li>'
    +   '<li><b>' + esc(t("s2t")) + '</b><span>' + esc(t("s2p")) + '</span></li>'
    +   '<li><b>' + esc(t("s3t")) + '</b><span>' + esc(t("s3p")) + '</span></li>'
    + '</ol></div>'
    + aiBlock()
    + '</div>' + foot() + tabs("home");
  sampleSlot(p);
}

function normSub(v){
  return String(v || "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}
function sampleSlot(p){
  var slot = document.getElementById("smpSlot");
  if (!slot || !window.SHOP || !window.SHOP.load) return;
  var want = normSub(p.en || p.name);
  window.SHOP.load().then(function(items){
    var hit = null;
    (items || []).forEach(function(it){
      if (hit) return;
      var isSmp = !!(it.isSample || (it.raw && it.raw.is_sample));
      if (!isSmp) return;
      var sub = it.subject || (it.raw && it.raw.subject) || "";
      var a = normSub(sub);
      if (a && want && (a === want || a.indexOf(want) === 0 || want.indexOf(a) === 0)) hit = it;
    });
    if (!hit) return;
    var ttl = (lang === "en") ? (hit.t.en || hit.t.hi) : (hit.t.hi || hit.t.en);
    slot.innerHTML = '<a class="tile" href="#/buy/' + esc(hit.id) + '"><div class="ic">' + I.doc + '</div>'
      + '<div><div class="lt">' + esc(t("sampleBtn")) + '</div><div class="ls">' + esc(ttl || "") + '</div></div>'
      + '<div class="lp">' + I.chev + '</div></a>';
  }).catch(function(){});
}

function buyPage(p){
  if (!p || !p.ready) return paperPage(p);
  app.innerHTML = head() + '<div class="wrap"><a class="crumb" href="#/p/' + p.id + '">' + I.back + ' ' + esc(t("back2paper")) + '</a>'
    + '<h1 class="ptitle">' + esc(t("fullNotes")) + '</h1><div class="pmeta">' + esc(p.name) + '</div>'
    + '<div class="card" style="display:flex;align-items:center;gap:14px">'
    +   '<div style="font-size:34px;font-weight:800;letter-spacing:-1px">' + money(p.price) + '</div>'
    +   '<div style="font-size:11.5px;color:var(--muted);line-height:1.5">' + esc(t("perPaper")) + '<br>UPI · PDF</div>'
    + '</div>'
    + '<a class="btn btn-accent" href="#/pay/' + p.id + '">' + esc(t("comboBtn")) + ' — ' + money(p.price) + '</a>'
    + '<div class="hint">' + esc(t("scan")) + '</div>'
    + '<div class="card" style="margin-top:16px"><h3>' + esc(t("bullets")) + '</h3><ul class="bul">'
    +   p.bullets.map(function(b){ return '<li>' + esc(b) + '</li>'; }).join("")
    + '</ul></div>'
    + aiBlock()
    + '<div class="card"><h3>' + esc(t("how")) + '</h3><ol class="steps">'
    +   '<li><b>' + esc(t("s1t")) + '</b><span>' + esc(t("s1p")) + '</span></li>'
    +   '<li><b>' + esc(t("s2t")) + '</b><span>' + esc(t("s2p")) + '</span></li>'
    +   '<li><b>' + esc(t("s3t")) + '</b><span>' + esc(t("s3p")) + '</span></li>'
    + '</ol></div>'
    + '<div class="card"><h3>' + esc(t("faq")) + '</h3>'
    + '<details><summary>' + esc(t("faq1q")) + '</summary><p>' + esc(t("faq1a")) + '</p></details>'
    + '<details><summary>' + esc(t("faq2q")) + '</summary><p>' + esc(t("faq2a")) + '</p></details>'
    + '<details><summary>' + esc(t("faq3q")) + '</summary><p>' + esc(t("faq3a")) + '</p></details>'
    + '</div>'
    + '<a class="btn btn-soft" href="#/s/grad">' + esc(t("otherPaper")) + '</a>'
    + '</div>' + foot() + tabs("home");
}

function samplePage(p){
  if (p && p.sample){
    app.innerHTML = head() + '<div class="wrap" style="padding-top:16px">'
      + '<a class="crumb" href="#/p/' + p.id + '">' + I.back + ' ' + esc(t("back2paper")) + '</a>'
      + '<h1 class="ptitle">' + esc(t("sample")) + '</h1><div class="pmeta">' + esc(p.name) + '</div>'
      + '<a class="btn btn-accent" target="_blank" rel="noopener" href="' + esc(p.sample) + '">' + esc(t("sample")) + '</a>'
      + '</div>' + foot() + tabs("home");
    return;
  }
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px">'
    + '<a class="crumb" href="#/p/' + (p ? p.id : "") + '">' + I.back + ' ' + esc(p ? p.name : "") + '</a>'
    + '<h1 class="ptitle">' + esc(t("sample")) + '</h1>'
    + '<div class="card"><h3>' + esc(isEn() ? "Sample coming soon" : "सैंपल जल्द आ रहा है") + '</h3>'
    + '<p style="margin:0;font-size:13px;color:var(--muted)">' + esc(isEn() ? "This paper does not have a free sample yet." : "इस पेपर का फ्री सैंपल अभी नहीं है।") + '</p></div>'
    + '</div>' + foot() + tabs("home");
}

function upiLink(amount, note){
  return "upi://pay?pa=" + encodeURIComponent(D.upiVpa || "")
    + "&pn=" + encodeURIComponent(D.payee || "Topper Notes")
    + "&am=" + amount + "&cu=INR&tn=" + encodeURIComponent(note);
}

function payPage(p){
  var amount = p ? p.price : D.combo.price;
  var label = p ? p.name : (isEn() ? "Full Sem 1 combo" : "पूरा सेम 1 कॉम्बो");
  var vpa = (D.upiVpa || "").trim();
  var link = upiLink(amount, label);
  var qr = "";
  if (vpa){
    try {
      if (window.qrcode && qrcode.stringToBytesFuncs && qrcode.stringToBytesFuncs["UTF-8"]) {
        qrcode.stringToBytes = qrcode.stringToBytesFuncs["UTF-8"];
      }
      var q = qrcode(0, "M");
      q.addData(link);
      q.make();
      qr = '<div class="qrbox">' + q.createSvgTag({ cellSize: 5, margin: 2, scalable: true }) + '</div>';
    } catch(e){ qr = ""; }
  }
  var msg = isEn()
    ? "Hi! I have paid " + money(amount) + " for " + label + ". Sending the screenshot — please send the PDF and unlock code."
    : "नमस्ते! मैंने " + label + " के लिए " + money(amount) + " भेज दिए हैं। स्क्रीनशॉट भेज रहा हूँ — PDF और unlock code भेज दीजिए।";
  app.innerHTML = head() + '<div class="wrap" style="padding-bottom:36px">'
    + '<a class="crumb" href="' + (p ? "#/p/" + p.id + "/buy" : "#/") + '">' + I.back + ' ' + esc(t("back")) + '</a>'
    + '<h1 class="ptitle">' + esc(t("unlockT")) + '</h1><div class="pmeta">' + esc(label) + '</div>'
    + '<div class="card">'
    + (qr
        ? '<div class="timerrow"><span class="timerlabel">' + esc(t("qrValid")) + '</span><span id="qrtimer" class="timer">3:00</span></div>'
          + '<div id="qrwrap">' + qr + '</div>'
          + '<div class="amount">' + money(amount) + '</div><div class="amountNote">' + esc(t("scan")) + '</div>'
        : '<div class="nopa"><b>' + esc(t("noVpaT")) + '</b><span>' + esc(t("noVpaP")) + '</span></div>')
    + (qr ? '<div id="qrexpired" style="display:none" class="expired"><b>' + esc(t("qrExpired")) + '</b><span>' + esc(t("qrExpiredP")) + '</span>'
          + '<button class="btn btn-accent" id="qrnew" style="margin-top:12px">' + esc(t("qrNew")) + '</button></div>' : '')
    + (qr ? '<div class="payacts">'
          + '<button class="btn btn-soft" id="copyupi">' + esc(t("copyUpi")) + ' <b>' + esc(vpa) + '</b></button>'
          + '<button class="btn btn-soft" id="copyamt">' + esc(t("copyAmt")) + ' <b>' + money(amount) + '</b></button>'
          + '<button class="btn btn-accent" id="openupi">' + esc(t("openUpi")) + '</button>'
          + '<div class="copied" id="copied"></div>'
          + '</div>' : '')
    + '</div>'
    + '<div class="card"><h3>' + esc(t("afterPay")) + '</h3>'
    + '<p style="margin:0 0 13px;font-size:13px;color:var(--muted)">' + esc(t("afterPayP")) + '</p>'
    + '<a class="btn btn-wa" target="_blank" rel="noopener" href="' + wa(msg) + '">' + I.wa + ' ' + esc(t("paidBtn")) + '</a>'
    + '</div>'
    + '</div>' + foot();

  if (!qr) return;

  function startTimer(){
    if (qrTimer) { clearInterval(qrTimer); qrTimer = null; }
    var left = 180;
    var el = document.getElementById("qrtimer");
    var wrap = document.getElementById("qrwrap");
    var exp = document.getElementById("qrexpired");
    if (!el) return;
    if (wrap) wrap.style.display = "";
    if (exp) exp.style.display = "none";
    el.textContent = "3:00";
    el.className = "timer";
    qrTimer = setInterval(function(){
      left--;
      var m = Math.floor(left / 60), sec = left % 60;
      el.textContent = m + ":" + (sec < 10 ? "0" + sec : sec);
      if (left <= 30) el.className = "timer warn";
      if (left <= 0){
        clearInterval(qrTimer); qrTimer = null;
        if (wrap) wrap.style.display = "none";
        if (exp) exp.style.display = "";
        el.textContent = "0:00";
      }
    }, 1000);
  }
  startTimer();

  var newBtn = document.getElementById("qrnew");
  if (newBtn) newBtn.addEventListener("click", startTimer);

  function flash(text){
    var c = document.getElementById("copied");
    if (!c) return;
    c.textContent = text;
    setTimeout(function(){ if (c) c.textContent = ""; }, 1800);
  }
  function copy(text, okMsg){
    function fallback(){
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch(e){}
      document.body.removeChild(ta);
      flash(okMsg);
    }
    if (navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(text).then(function(){ flash(okMsg); }, fallback);
    } else fallback();
  }
  var cu = document.getElementById("copyupi");
  if (cu) cu.addEventListener("click", function(){ copy(vpa, t("copied")); });
  var ca = document.getElementById("copyamt");
  if (ca) ca.addEventListener("click", function(){ copy(String(amount), t("copied")); });

  var op = document.getElementById("openupi");
  if (op) op.addEventListener("click", function(){
    var qs = link.split("?").slice(1).join("?");
    var tries = ["upi://pay?" + qs, "phonepe://pay?" + qs, "tez://upi/pay?" + qs, "paytmmp://pay?" + qs];
    var i = 0;
    function go(){
      if (i >= tries.length) return;
      var url = tries[i++];
      var t0 = Date.now();
      window.location.href = url;
      setTimeout(function(){ if (!document.hidden && Date.now() - t0 > 900) go(); }, 1000);
    }
    go();
  });
}


function mine(){
  var list = get().map(paper).filter(Boolean);
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px">'
    + '<h1 class="ptitle">' + esc(t("mine")) + '</h1><div class="pmeta">' + esc(t("mineSub")) + '</div>'
    + '<div class="card"><h3>' + esc(t("codeT")) + '</h3>'
    + '<div class="codebox"><input id="code" placeholder="' + (lang === "en" ? "AB12CD" : "जैसे: AB12CD") + '" autocomplete="off" autocapitalize="characters"><button id="go">' + esc(t("open")) + '</button></div>'
    + '<div class="msg" id="m"></div></div>'
    + '<a class="bcard" href="#/library" style="margin:0 0 12px">'
    +   '<div class="ic">' + I.notes + '</div>'
    +   '<div><div class="bt">' + esc(isEn() ? "My Library" : "मेरी लाइब्रेरी") + (list.length || (window.LIB && window.LIB.count()) ? " (" + (window.LIB ? window.LIB.count() : list.length) + ")" : "") + '</div>'
    +   '<div class="bs">' + esc(isEn() ? "Bought and saved files, by exam" : "खरीदी और सेव की फाइलें, exam के हिसाब से") + '</div></div>'
    +   '<div class="go">' + I.chev + '</div></a>'
    + '<a class="bcard" href="#/creator" style="margin:0 0 12px">'
    +   '<div class="ic">' + I.cap + '</div>'
    +   '<div><div class="bt">' + esc(isEn() ? "Teacher? Sell your notes" : "टीचर हो? अपने नोट्स बेचो") + '</div>'
    +   '<div class="bs">' + esc(isEn() ? "Upload notes, see your sales" : "नोट्स अपलोड करो, बिक्री देखो") + '</div></div>'
    +   '<div class="go">' + I.chev + '</div></a>'
    + '<div class="card"><h3>' + esc(t("news")) + '</h3>' + D.news.map(function(n){
        return '<div style="font-size:13px;color:var(--muted);padding:7px 0;border-bottom:1px solid var(--line)">'
          + (n.fresh ? '<span class="badge">' + esc(t("newTag")) + '</span> ' : "") + esc(pick(n.text)) + '</div>';
      }).join("") + '</div>'
    + '</div>' + foot() + tabs("mine");
  var inp = document.getElementById("code"), btn = document.getElementById("go"), m = document.getElementById("m");
  function tryCode(){
    var v = (inp.value || "").trim().toUpperCase();
    var p = D.papers.filter(function(x){ return (x.code || "").toUpperCase() === v && x.ready; })[0];
    if (!v){ m.className = "msg bad"; m.textContent = isEn() ? "Type a code." : "कोड लिखो।"; return; }
    if (!p){ m.className = "msg bad"; m.textContent = isEn() ? "That code was not found. See the Help page." : "यह कोड नहीं मिला। सहायता पेज देखो।"; return; }
    if (has(p.id)){ m.className = "msg ok"; m.textContent = isEn() ? "This paper is already added." : "यह पेपर पहले से जुड़ा है।"; return; }
    var l = get(); l.push(p.id); set(l);
    m.className = "msg ok"; m.textContent = "✓ " + p.name + (isEn() ? " — added to My Library" : " — मेरी लाइब्रेरी में जुड़ गया");
    setTimeout(function(){ mine(); }, 700);
  }
  btn.addEventListener("click", tryCode);
  inp.addEventListener("keydown", function(e){ if (e.key === "Enter") tryCode(); });
}


/* ---------------- boards + universities (28 Dec) ---------------- */
function boards(){ return D.schoolBoards || []; }
function unis(){ return D.universities || []; }
function boardById(id){ return boards().filter(function(b){ return b.id === id; })[0]; }
function uniById(id){ return unis().filter(function(u){ return u.id === id; })[0]; }

function listPage(title, sub, items, active){
  return head() + '<div class="wrap" style="padding-top:16px;padding-bottom:28px">'
    + '<a class="crumb" href="#/">' + I.back + ' ' + esc(t("home")) + '</a>'
    + '<h1 class="ptitle">' + esc(title) + '</h1><div class="pmeta">' + esc(sub) + '</div>'
    + items.map(function(x){
        return '<a class="tile" href="' + x.href + '"><div class="ic">' + (x.icon || I.doc) + '</div>'
          + '<div style="min-width:0"><div class="lt">' + esc(x.t) + '</div><div class="ls">' + esc(x.s || "") + '</div></div>'
          + (x.soon ? '<span class="badge soon" style="margin-left:auto">' + esc(t("comingSoon")) + '</span>' : '<div class="go" style="margin-left:auto;color:var(--muted)">' + I.chev + '</div>')
          + '</a>';
      }).join("")
    + '</div>' + foot() + tabs(active || "home");
}

function boardList(){
  var items = boards().map(function(b){
    return { href: "#/b/" + b.id, t: pick(b.name), s: pick(b.sub), icon: I.school };
  });
  app.innerHTML = listPage(isEn() ? "School boards" : "स्कूल बोर्ड", isEn() ? "Pick your board, then class and subject" : "बोर्ड चुनो, फिर क्लास और विषय", items, "home");
}

function boardPage(bid){
  var b = boardById(bid);
  if (!b) return boardList();
  var items = b.classes.map(function(c){
    var subs = c.streams ? c.streams.reduce(function(n,st){ return n + st.subjects.length; }, 0) : (c.subjects || []).length;
    return { href: "#/b/" + b.id + "/" + c.id, t: pick(c.label), s: subs + (isEn() ? " subjects" : " विषय"), icon: I.doc };
  });
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px;padding-bottom:28px">'
    + '<a class="crumb" href="#/b">' + I.back + ' ' + esc(isEn() ? "School boards" : "स्कूल बोर्ड") + '</a>'
    + '<h1 class="ptitle">' + esc(pick(b.name)) + '</h1><div class="pmeta">' + esc(pick(b.sub)) + '</div>'
    + items.map(function(x){
        return '<a class="tile" href="' + x.href + '"><div class="ic">' + I.doc + '</div>'
          + '<div><div class="lt">' + esc(x.t) + '</div><div class="ls">' + esc(x.s) + '</div></div>'
          + '<div class="go" style="margin-left:auto;color:var(--muted)">' + I.chev + '</div></a>';
      }).join("")
    + '</div>' + foot() + tabs("home");
}

function subjectTile(bid, cid, sub){
  return '<a class="tile" href="#/b/' + bid + '/' + cid + '/' + encodeURIComponent(sub) + '"><div class="ic">' + I.doc + '</div>'
    + '<div><div class="lt">' + esc(sub) + '</div></div>'
    + '<span class="badge soon" style="margin-left:auto">' + esc(t("soon")) + '</span></a>';
}

function classPage(bid, cid){
  var b = boardById(bid); if (!b) return boardList();
  var c = b.classes.filter(function(x){ return x.id === cid; })[0];
  if (!c) return boardPage(bid);
  var html = head() + '<div class="wrap" style="padding-top:16px;padding-bottom:28px">'
    + '<a class="crumb" href="#/b/' + b.id + '">' + I.back + ' ' + esc(pick(b.name)) + '</a>'
    + '<h1 class="ptitle">' + esc(pick(c.label)) + '</h1>'
    + '<div class="pmeta">' + esc(pick(b.name)) + ' · ' + esc(isEn() ? "notes coming soon" : "नोट्स जल्द") + '</div>';
  if (c.streams){
    c.streams.forEach(function(st){
      html += '<div class="subhead">' + esc(pick(st.label)) + '</div>';
      html += st.subjects.map(function(sub){ return subjectTile(b.id, c.id, sub); }).join("");
    });
  } else {
    html += (c.subjects || []).map(function(sub){ return subjectTile(b.id, c.id, sub); }).join("");
  }
  html += '</div>' + foot() + tabs("home");
  app.innerHTML = html;
}

function subjectPage(bid, cid, subName){
  var b = boardById(bid); if (!b) return boardList();
  var c = b.classes.filter(function(x){ return x.id === cid; })[0];
  var label = decodeURIComponent(subName || "");
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px">'
    + '<a class="crumb" href="#/b/' + bid + '/' + cid + '">' + I.back + ' ' + esc(c ? pick(c.label) : "") + '</a>'
    + '<h1 class="ptitle">' + esc(label) + '</h1>'
    + '<div class="pmeta">' + esc((b ? pick(b.name) : "") + (c ? " · " + pick(c.label) : "")) + '</div>'
    + '<div class="card"><h3>' + esc(t("comingSoon")) + '</h3>'
    + '<p style="margin:0;font-size:13px;color:var(--muted)">' + esc(isEn() ? "Notes for this subject are being written. They will appear here." : "इस विषय के नोट्स बन रहे हैं। तैयार होते ही यहीं दिखेंगे।") + '</p></div>'
    + '<a class="btn btn-soft" href="#/b/' + bid + '/' + cid + '">' + esc(isEn() ? "Back to subjects" : "विषय पर वापस") + '</a>'
    + '</div>' + foot() + tabs("home");
}

function uniList(){
  var items = unis().map(function(u){ return { href: "#/u/" + u.id, t: pick(u.name), s: pick(u.sub), icon: I.cap }; });
  app.innerHTML = listPage(isEn() ? "University / College" : "यूनिवर्सिटी / कॉलेज", isEn() ? "Pick your university, then course and papers" : "यूनिवर्सिटी चुनो, फिर कोर्स और पेपर", items, "home");
}

function uniPage(uid){
  var u = uniById(uid); if (!u) return uniList();
  var items = u.courses.map(function(c){ return { href: "#/u/" + u.id + "/" + c.id, t: pick(c.label), s: c.papers.length + (isEn() ? " papers" : " पेपर"), icon: I.doc }; });
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px;padding-bottom:28px">'
    + '<a class="crumb" href="#/u">' + I.back + ' ' + esc(isEn() ? "University / College" : "यूनिवर्सिटी / कॉलेज") + '</a>'
    + '<h1 class="ptitle">' + esc(pick(u.name)) + '</h1><div class="pmeta">' + esc(pick(u.sub)) + '</div>'
    + items.map(function(x){
        return '<a class="tile" href="' + x.href + '"><div class="ic">' + I.doc + '</div>'
          + '<div><div class="lt">' + esc(x.t) + '</div><div class="ls">' + esc(x.s) + '</div></div>'
          + '<div class="go" style="margin-left:auto;color:var(--muted)">' + I.chev + '</div></a>';
      }).join("")
    + '</div>' + foot() + tabs("home");
}

function coursePage(uid, cid){
  var u = uniById(uid); if (!u) return uniList();
  var c = u.courses.filter(function(x){ return x.id === cid; })[0];
  if (!c) return uniPage(uid);
  var html = head() + '<div class="wrap" style="padding-top:16px;padding-bottom:28px">'
    + '<a class="crumb" href="#/u/' + u.id + '">' + I.back + ' ' + esc(pick(u.name)) + '</a>'
    + '<h1 class="ptitle">' + esc(pick(c.label)) + '</h1><div class="pmeta">' + esc(pick(u.name)) + '</div>';
  html += c.papers.map(function(pp){
    if (pp.ready && pp.route){
      return '<a class="tile" href="' + pp.route + '"><div class="ic">' + I.doc + '</div>'
        + '<div><div class="lt">' + esc(pick(pp.label)) + '</div></div>'
        + '<span class="badge" style="margin-left:auto">' + esc(t("ready")) + '</span></a>';
    }
    return '<div class="tile"><div class="ic">' + I.doc + '</div>'
      + '<div><div class="lt">' + esc(pick(pp.label)) + '</div></div>'
      + '<span class="badge soon" style="margin-left:auto">' + esc(t("soon")) + '</span></div>';
  }).join("");
  html += '</div>' + foot() + tabs("home");
  app.innerHTML = html;
}

function help(){
  app.innerHTML = head() + '<div class="wrap" style="padding-top:16px"><h1 class="ptitle">' + esc(t("help")) + '</h1>'
    + '<div class="pmeta">' + esc(t("helpSub")) + '</div>'
    + '<div class="card"><h3>' + esc(t("order3")) + '</h3><ol class="steps">'
    + '<li><b>' + esc(t("s1t")) + '</b><span>' + esc(t("s1p")) + '</span></li>'
    + '<li><b>' + esc(t("s2t")) + '</b><span>' + esc(t("s2p")) + '</span></li>'
    + '<li><b>' + esc(t("s3t")) + '</b><span>' + esc(t("s3p")) + '</span></li></ol></div>'
    + '<div class="card"><h3>' + esc(t("payT")) + '</h3><p style="margin:0;font-size:13px;color:var(--muted)">' + esc(t("payP")) + '</p></div>'
    + '<div class="card"><h3>' + esc(isEn() ? "Language" : "भाषा") + '</h3>'
    + '<p style="margin:0 0 11px;font-size:12.5px;color:var(--muted)">' + esc(isEn() ? "Which language the app's text is in. Notes have their own language — the medium switch on the home page changes that." : "ऐप का टेक्स्ट किस भाषा में दिखे। नोट्स की भाषा इससे अलग होती है (वो होम पेज के medium switch से बदलती है)।") + '</p>'
    + '<div class="langrow">'
    +   '<button class="langbtn' + (isEn() ? " on" : "") + '" data-lang="en">English</button>'
    +   '<button class="langbtn' + (!isEn() ? " on" : "") + '" data-lang="hi">हिंदी</button>'
    + '</div></div>'
    + '<div class="card"><h3>' + esc(isEn() ? "Support" : "सहायता") + '</h3>'
    + '<p style="margin:0 0 12px;font-size:13px;color:var(--muted)">' + esc(isEn() ? "Order, payment or PDF problem — message us on WhatsApp." : "ऑर्डर, पेमेंट या PDF की दिक्कत — व्हाट्सएप पर मैसेज करो।") + '</p>'
    + '<a class="btn btn-accent" href="https://wa.me/919931810465" target="_blank" rel="noopener">' + esc(isEn() ? "Get help on WhatsApp" : "व्हाट्सएप पर मदद लो") + '</a>'
    + '<p style="margin:8px 0 0;font-size:11.5px;color:var(--muted)">' + esc(isEn() ? "Only for help." : "सिर्फ़ मदद के लिए।") + '</p></div>'
    + '<div class="card"><h3>' + esc(isEn() ? "More" : "और जानकारी") + '</h3>'
    + '<a class="hlink" href="how-it-works.html">' + esc(isEn() ? "How this app works" : "यह ऐप कैसे काम करता है") + '</a>'
    + '<a class="hlink" href="privacy.html">' + esc(isEn() ? "Privacy Policy" : "प्राइवेसी पॉलिसी") + '</a>'
    + '<a class="hlink" href="terms.html">' + esc(isEn() ? "Terms & Conditions" : "नियम और शर्तें") + '</a>'

    + '<a class="hlink" href="about.html">' + esc(isEn() ? "About Topper Notes" : "Topper Notes के बारे में") + '</a>'
    + '<a class="hlink" href="contact.html">' + esc(isEn() ? "Contact" : "संपर्क") + '</a>'
    + '<a class="hlink" href="disclaimer.html">' + esc(isEn() ? "Disclaimer" : "डिस्क्लेमर") + '</a>'
    + '<a class="hlink" href="#/creator">' + esc(isEn() ? "Teacher — sell your notes" : "टीचर — अपने नोट्स बेचो") + '</a>'
    + '</div>'
    + '</div>' + foot() + tabs("help");
}

function route(){
  var h = (location.hash || "").replace(/^#/, "");
  var p = h.split("/").filter(Boolean);
  if (qrTimer) { clearInterval(qrTimer); qrTimer = null; }
  var isPay = (p[0] === "pay") || (p[0] === "combo" && p[1] === "pay");
  document.body.classList.toggle("paypage", isPay);
  window.scrollTo(0, 0);
  if (p[0] === "medium" && p[1]) { setMedium((p[1] === "english" || p[1] === "en") ? "en" : "hi"); return home(); }
  if (p[0] === "b") { if (!p[1]) return boardList(); if (p[3]) return subjectPage(p[1], p[2], p[3]); if (p[2]) return classPage(p[1], p[2]); return boardPage(p[1]); }
  if (p[0] === "u") { if (!p[1]) return uniList(); if (p[2]) return coursePage(p[1], p[2]); return uniPage(p[1]); }
  if (p[0] === "s" && p[1]) return sectionPage(p[1]);
  if (p[0] === "p" && p[1]){
    var pa = paper(p[1]);
    if (!pa) return home();
    if (p[2] === "buy") return buyPage(pa);
    if (p[2] === "sample") return samplePage(pa);
    return paperPage(pa);
  }
  if (p[0] === "pay" && p[1]) return payPage(paper(p[1]));
  if (p[0] === "combo" && p[1] === "pay") return payPage(null);
  if (p[0] === "g" && p[1]) return groupPage(p[1]);
  if (p[0] === "mine") return mine();
  if (p[0] === "help") return help();
  var ctx = {
    app: app, head: head, tabs: tabs, foot: foot, I: I, esc: esc, t: t, pick: pick,
    medium: medium, lang: lang, isDark: isDark, D: D, wa: wa, pline: pline, money: money, has: has
  };
  if (window.RESET && window.RESET.handle(p, ctx)) return;
  if (window.SHOP && window.SHOP.handle(p, ctx)) return;
  if (window.MARKET && window.MARKET.handle(p, ctx)) return;
  if (window.LIB && window.LIB.handle(p, ctx)) return;
  if (window.CREATOR && window.CREATOR.handle(p, ctx)) return;
  return home();
}

document.addEventListener("click", function(e){
  var th = e.target.closest ? e.target.closest("#theme") : null;
  if (th){
    var next = isDark() ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch(err){}
    document.documentElement.setAttribute("data-theme", next);
    var mt = document.querySelector('meta[name="theme-color"]');
    if (mt) mt.setAttribute("content", next === "dark" ? "#000000" : "#F6F7FB");
    th.innerHTML = next === "dark" ? I.sun : I.moon;
    return;
  }
  var lg = e.target.closest ? e.target.closest("[data-lang]") : null;
  if (lg){
    setLang(lg.getAttribute("data-lang"));
    route();
    return;
  }
  var m = e.target.closest ? e.target.closest("[data-medium]") : null;
  if (m){
    setMedium(m.getAttribute("data-medium"));
    q = "";
    location.hash = "#/medium/" + (medium === "en" ? "english" : "hindi");
    route();
    return;
  }
  var b = e.target.closest ? e.target.closest("[data-board]") : null;
  if (b){
    board = b.getAttribute("data-board");
    var y = window.scrollY;
    var sec = (location.hash || "").replace(/^#/, "").split("/");
    if (sec[0] === "s" && sec[1]) sectionPage(sec[1]); else home();
    window.scrollTo(0, y);
  }
});
window.__route = route;
window.addEventListener("hashchange", route);
route();
})();
