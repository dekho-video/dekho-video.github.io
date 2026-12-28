/* =====================================================================
   Topper Notes — सारा डेटा यहीं है / all data lives here
   Kuch badalna ho to sirf is file me badlo.
   Naya paper = papers me ek entry + groups me uski id.
   medium: "hi" (Hindi) ya "en" (English).
   Jo text { hi: "...", en: "..." } me hai wo dono medium me badal jata hai.
   ===================================================================== */
window.TOPPER = {
  version: 5,
  updated: "2026-12-28",
  whatsapp: "",              /* public number nahi — support #/help se */
  upiVpa: "karan2009@nyes",       /* Karan ki UPI ID (Navi / Yes Bank handle) */
  payee: "Topper Notes",

  brand: { name: "Topper Notes" },

  combo: { price: 399, was: 693 },

  mediums: ["hi", "en"],
  boards: ["CBSE", "UP Board"],

  news: [
    { fresh: true,  text: { hi: "BOM के 72 उत्तर तैयार — पहला पेपर अब उपलब्ध है।", en: "BOM: 72 answers ready — the first paper is live." } },
    { fresh: false, text: { hi: "English medium के नोट्स पर काम शुरू होगा।", en: "English medium notes are next in line." } },
    { fresh: false, text: { hi: "स्कूल और IGNOU के नोट्स पर काम चल रहा है।", en: "School and IGNOU notes are being written." } }
  ],

  sections: [
    {
      id: "school",
      title: { hi: "स्कूल", en: "School" },
      sub:   { hi: "क्लास 5 – 12 · CBSE और UP Board", en: "Class 5 – 12 · CBSE and UP Board" },
      intro: { hi: "क्लास 5 से 12 तक हर विषय के नोट्स — पहले CBSE और UP Board के लिए। अभी सब बन रहे हैं, तैयार होते ही यहीं मिलेंगे।",
               en: "Notes for every subject from class 5 to 12 — starting with CBSE and UP Board. Everything is being written now and will appear right here." },
      kind: "classes",
      classes: [
        { id: "c5",  label: { hi: "क्लास 5",  en: "Class 5"  } },
        { id: "c6",  label: { hi: "क्लास 6",  en: "Class 6"  } },
        { id: "c7",  label: { hi: "क्लास 7",  en: "Class 7"  } },
        { id: "c8",  label: { hi: "क्लास 8",  en: "Class 8"  } },
        { id: "c9",  label: { hi: "क्लास 9",  en: "Class 9"  } },
        { id: "c10", label: { hi: "क्लास 10", en: "Class 10" } },
        { id: "c11", label: { hi: "क्लास 11", en: "Class 11" } },
        { id: "c12", label: { hi: "क्लास 12", en: "Class 12" } }
      ]
    },
    {
      id: "grad",
      title: { hi: "ग्रेजुएशन", en: "Graduation" },
      sub:   { hi: "DU SOL · IGNOU · दूसरी universities", en: "DU SOL · IGNOU · other universities" },
      intro: { hi: "DU SOL B.Com Sem 1 के सातों पेपर — हिंदी और English दोनों medium में। बाकी universities और IGNOU पर काम चल रहा है।",
               en: "All seven DU SOL B.Com Sem 1 papers — in Hindi and English medium. IGNOU and other universities are next." },
      kind: "list",
      items: [
        { id: "du-sol-bcom-1", ready: true, group: "du-sol-bcom-1",
          label: { hi: "DU SOL — B.Com Sem 1", en: "DU SOL — B.Com Sem 1" },
          note:  { hi: "7 पेपर · हिंदी में BOM तैयार", en: "7 papers · BOM ready in Hindi" } },
        { id: "ignou", label: { hi: "IGNOU", en: "IGNOU" },
          note: { hi: "B.A · B.Com · B.Sc", en: "B.A · B.Com · B.Sc" } },
        { id: "other-uni", ask: true,
          label: { hi: "अपनी university बताओ", en: "Tell us your university" },
          note:  { hi: "नाम भेजो, हम देख लेंगे", en: "Send the name, we will check" } }
      ]
    },
    {
      id: "comp",
      title: { hi: "प्रतियोगी परीक्षा", en: "Competitive Exams" },
      sub:   { hi: "SSC · UPSSSC · Railway — जल्द", en: "SSC · UPSSSC · Railway — soon" },
      intro: { hi: "सरकारी नौकरी की तैयारी के लिए छोटे नोट्स और प्रैक्टिस सेट — शुरुआत SSC और UPSSSC से।",
               en: "Short notes and practice sets for government job exams — starting with SSC and UPSSSC." },
      kind: "list",
      items: [
        { id: "ssc",  label: { hi: "SSC · UPSSSC", en: "SSC · UPSSSC" }, note: { hi: "जल्द", en: "Soon" } },
        { id: "rail", label: { hi: "Railway (RRB)", en: "Railway (RRB)" }, note: { hi: "जल्द", en: "Soon" } }
      ]
    }
  ],

  groups: [
    { id: "du-sol-bcom-1",
      title: { hi: "DU SOL — B.Com Sem 1", en: "DU SOL — B.Com Sem 1" },
      sub:   { hi: "7 पेपर · हिंदी मीडियम", en: "7 papers · English medium" },
      papers: {
        hi: ["bom", "bl", "fa", "ge", "aec", "vac", "it"],
        en: ["en-bom", "en-bl", "en-fa", "en-ge", "en-aec", "en-vac", "en-it"]
      } }
  ],

  papers: [
    /* ---- HINDI MEDIUM ---- */
    { id: "bom", medium: "hi", short: "BOM", name: "बिज़नेस ऑर्गनाइज़ेशन एंड मैनेजमेंट", en: "Business Organisation & Management",
      units: 5, answers: 72, price: 99, code: "BOM72", ready: true,
      line: "5 units · 72 प्रश्न-उत्तर",
      bullets: [
        "पूरे 5 units — शुरू से आख़िर तक",
        "72 परीक्षा-संभावित प्रश्न + पूरे उत्तर",
        "हर उत्तर के ऊपर वही प्रश्न, जैसा पेपर में आता है",
        "9 नंबर के लंबे उत्तर और शॉर्ट नोट्स — एक चीज़ दो बार नहीं",
        "हिंदी मीडियम, ज़रूरी English शब्दों के साथ",
        "PDF — सहायता से तुरंत"
      ] },
    { id: "bl",  medium: "hi", short: "BL",  name: "बिज़नेस लॉज़", en: "Business Laws",
      units: 5, answers: null, price: 99, code: "BL99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "fa",  medium: "hi", short: "FA",  name: "फाइनेंशियल अकाउंटिंग", en: "Financial Accounting",
      units: 5, answers: null, price: 99, code: "FA99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "ge",  medium: "hi", short: "GE",  name: "हिंदी भाषा और साहित्य का उद्भव और विकास", en: "GE — Hindi",
      units: null, answers: null, price: 99, code: "GE99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "aec", medium: "hi", short: "AEC", name: "भाषा सम्प्रेषण और संचार", en: "AEC — Hindi",
      units: null, answers: null, price: 99, code: "AEC99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "vac", medium: "hi", short: "VAC", name: "राइटिंग इंडियन फ़िक्शन इन इंग्लिश", en: "VAC — Reading Indian Fiction in English",
      units: null, answers: null, price: 99, code: "VAC99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "it",  medium: "hi", short: "IT",  name: "बेसिक आईटी टूल्स", en: "Basic IT Tools",
      units: null, answers: null, price: 99, code: "IT99", ready: false, line: "नोट्स बन रहे हैं" },

    /* ---- ENGLISH MEDIUM (abhi kuch taiyaar nahi) ---- */
    { id: "en-bom", medium: "en", short: "BOM", name: "Business Organization & Management", en: "B.Com Sem 1 · DU SOL",
      units: 5, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-bl",  medium: "en", short: "BL",  name: "Business Laws", en: "B.Com Sem 1 · DU SOL",
      units: 5, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-fa",  medium: "en", short: "FA",  name: "Financial Accounting", en: "B.Com Sem 1 · DU SOL",
      units: 5, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-ge",  medium: "en", short: "GE",  name: "Generic Elective (GE)", en: "B.Com Sem 1 · DU SOL",
      units: null, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-aec", medium: "en", short: "AEC", name: "AEC — Ability Enhancement Course", en: "B.Com Sem 1 · DU SOL",
      units: null, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-vac", medium: "en", short: "VAC", name: "VAC — Value Added Course", en: "B.Com Sem 1 · DU SOL",
      units: null, answers: null, price: null, code: null, ready: false, line: "Coming soon" },
    { id: "en-it",  medium: "en", short: "IT",  name: "Basic IT Tools", en: "B.Com Sem 1 · DU SOL",
      units: null, answers: null, price: null, code: null, ready: false, line: "Coming soon" }
  ]
};
