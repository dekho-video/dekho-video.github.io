/* =====================================================================
   Topper Notes — सारा डेटा यहीं है (v3)
   कुछ भी बदलना हो तो सिर्फ़ इस फ़ाइल में बदलो, दोनों डिज़ाइन अपने आप बदल जाएँगे।
   नया क्लास = classes में एक लाइन। नया पेपर = papers में एक entry + groups में id।
   ===================================================================== */
window.TOPPER = {
  version: 3,
  updated: "2026-12-28",
  whatsapp: "919931810465",

  brand: { name: "Topper Notes", tag: "क्लास 5 से ग्रेजुएशन तक — हिंदी में साफ़ नोट्स" },

  combo: { price: 399, was: 693, note: "सारे तैयार पेपर एक साथ" },

  boards: ["CBSE", "UP Board"],

  news: [
    { text: "BOM के 72 उत्तर तैयार — पहला पेपर अब उपलब्ध है।", fresh: true },
    { text: "बिज़नेस लॉज़ (Unit 1 — Indian Contract Act) पर काम चल रहा है।", fresh: false },
    { text: "स्कूल और IGNOU के नोट्स पर काम शुरू होगा।", fresh: false }
  ],

  /* ---- सेक्शन: क्रम और ढाँचा यहीं ---- */
  sections: [
    {
      id: "school", title: "स्कूल", sub: "क्लास 5 – 12 · CBSE और UP Board",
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
      kind: "list",
      items: [
        { id: "du-sol-bcom-1", label: "DU SOL — B.Com Sem 1", note: "BOM तैयार, बाकी बन रहे हैं", group: "du-sol-bcom-1", ready: true },
        { id: "ignou", label: "IGNOU", note: "B.A · B.Com · B.Sc" },
        { id: "other-uni", label: "अपनी university बताओ", note: "नाम भेजो, हम देख लेंगे", ask: true }
      ]
    },
    {
      id: "comp", title: "प्रतियोगी परीक्षा", sub: "SSC · UPSSSC · Railway — जल्द",
      kind: "list",
      items: [
        { id: "ssc", label: "SSC · UPSSSC", note: "जल्द" },
        { id: "rail", label: "Railway (RRB)", note: "जल्द" }
      ]
    }
  ],

  /* ---- ग्रुप: एक ग्रुप के अंदर कौन-कौन से पेपर ---- */
  groups: [
    { id: "du-sol-bcom-1", title: "DU SOL — B.Com Sem 1", sub: "7 पेपर · हिंदी मीडियम",
      papers: ["bom", "bl", "fa", "ge", "aec", "vac", "it"] }
  ],

  /* ---- पेपर ---- */
  papers: [
    { id: "bom", short: "BOM", name: "बिज़नेस ऑर्गनाइज़ेशन एंड मैनेजमेंट", en: "Business Organisation & Management",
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
    { id: "bl",  short: "BL",  name: "बिज़नेस लॉज़", en: "Business Laws",
      units: 5, answers: null, price: 99, code: "BL99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "fa",  short: "FA",  name: "फाइनेंशियल अकाउंटिंग", en: "Financial Accounting",
      units: 5, answers: null, price: 99, code: "FA99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "ge",  short: "GE",  name: "हिंदी भाषा और साहित्य का उद्भव और विकास", en: "GE — Hindi",
      units: null, answers: null, price: 99, code: "GE99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "aec", short: "AEC", name: "भाषा सम्प्रेषण और संचार", en: "AEC — Hindi",
      units: null, answers: null, price: 99, code: "AEC99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "vac", short: "VAC", name: "राइटिंग इंडियन फ़िक्शन इन इंग्लिश", en: "VAC — Reading Indian Fiction in English",
      units: null, answers: null, price: 99, code: "VAC99", ready: false, line: "नोट्स बन रहे हैं" },
    { id: "it",  short: "IT",  name: "बेसिक आईटी टूल्स", en: "Basic IT Tools",
      units: null, answers: null, price: 99, code: "IT99", ready: false, line: "नोट्स बन रहे हैं" }
  ]
};
