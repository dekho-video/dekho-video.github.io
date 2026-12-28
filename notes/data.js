/* =====================================================================
   Topper Notes — सारा डेटा यहीं है
   Kuch badalna ho to sirf is file me badlo.
   Naya paper = papers me ek entry + groups me uski id.
   Medium: "hi" (Hindi) ya "en" (English).
   ===================================================================== */
window.TOPPER = {
  version: 4,
  updated: "2026-12-28",
  whatsapp: "919931810465",
  upiVpa: "",                    /* Karan ki UPI ID yahan daalo, jaise "karan@okhdfcbank" */
  payee: "Topper Notes",

  brand: { name: "Topper Notes", tag: "क्लास 5 से ग्रेजुएशन तक — साफ़ नोट्स" },

  combo: { price: 399, was: 693, note: "सारे तैयार पेपर एक साथ" },

  mediums: ["hi", "en"],
  mediumLabels: { hi: "हिंदी", en: "English" },

  boards: ["CBSE", "UP Board"],

  news: [
    { text: "BOM के 72 उत्तर तैयार — पहला पेपर अब उपलब्ध है।", fresh: true },
    { text: "English medium के नोट्स पर काम शुरू होगा।", fresh: false },
    { text: "स्कूल और IGNOU के नोट्स पर काम चल रहा है।", fresh: false }
  ],

  sections: [
    {
      id: "school", title: "स्कूल", sub: "क्लास 5 – 12 · CBSE और UP Board",
      intro: "क्लास 5 से 12 तक हर विषय के नोट्स — पहले CBSE और UP Board के लिए। अभी सब बन रहे हैं, तैयार होते ही यहीं मिलेंगे।",
      kind: "classes",
      classes: [
        { id: "c5",  label: "क्लास 5"  },
        { id: "c6",  label: "क्लास 6"  },
        { id: "c7",  label: "क्लास 7"  },
        { id: "c8",  label: "क्लास 8"  },
        { id: "c9",  label: "क्लास 9"  },
        { id: "c10", label: "क्लास 10" },
        { id: "c11", label: "क्लास 11" },
        { id: "c12", label: "क्लास 12" }
      ]
    },
    {
      id: "grad", title: "ग्रेजुएशन", sub: "DU SOL · IGNOU · दूसरी universities",
      intro: "DU SOL B.Com Sem 1 के सातों पेपर — हिंदी और English दोनों medium में। बाकी universities और IGNOU पर काम चल रहा है।",
      kind: "list",
      items: [
        { id: "du-sol-bcom-1", label: "DU SOL — B.Com Sem 1", note: "7 पेपर · हिंदी में BOM तैयार", group: "du-sol-bcom-1", ready: true },
        { id: "ignou", label: "IGNOU", note: "B.A · B.Com · B.Sc" },
        { id: "other-uni", label: "अपनी university बताओ", note: "नाम भेजो, हम देख लेंगे", ask: true }
      ]
    },
    {
      id: "comp", title: "प्रतियोगी परीक्षा", sub: "SSC · UPSSSC · Railway — जल्द",
      intro: "सरकारी नौकरी की तैयारी के लिए छोटे नोट्स और प्रैक्टिस सेट — शुरुआत SSC और UPSSSC से।",
      kind: "list",
      items: [
        { id: "ssc", label: "SSC · UPSSSC", note: "जल्द" },
        { id: "rail", label: "Railway (RRB)", note: "जल्द" }
      ]
    }
  ],

  /* ग्रुप: har medium ke liye paper ids */
  groups: [
    { id: "du-sol-bcom-1",
      title: { hi: "DU SOL — B.Com Sem 1", en: "DU SOL — B.Com Sem 1" },
      sub: { hi: "7 पेपर · हिंदी मीडियम", en: "7 papers · English medium" },
      papers: {
        hi: ["bom", "bl", "fa", "ge", "aec", "vac", "it"],
        en: ["en-bom", "en-bl", "en-fa", "en-ge", "en-aec", "en-vac", "en-it"]
      } }
  ],

  /* ---- papers ---- */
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
        "PDF — WhatsApp पर तुरंत"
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
