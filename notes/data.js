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

/* ---- school boards + universities (28 Dec) ---- */
window.TOPPER.schoolBoards = [
 {
  "id": "cbse",
  "name": {
   "hi": "CBSE",
   "en": "CBSE"
  },
  "sub": {
   "hi": "केंद्रीय बोर्ड · क्लास 5–12",
   "en": "Central board · Class 5–12"
  },
  "classes": [
   {
    "id": "c5",
    "label": {
     "hi": "क्लास 5",
     "en": "Class 5"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c6",
    "label": {
     "hi": "क्लास 6",
     "en": "Class 6"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c7",
    "label": {
     "hi": "क्लास 7",
     "en": "Class 7"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c8",
    "label": {
     "hi": "क्लास 8",
     "en": "Class 8"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "bseb",
  "name": {
   "hi": "बिहार बोर्ड (BSEB)",
   "en": "Bihar Board (BSEB)"
  },
  "sub": {
   "hi": "मैट्रिक और इंटर · साइंस, कॉमर्स, आर्ट्स",
   "en": "Matric and Inter · Science, Commerce, Arts"
  },
  "classes": [
   {
    "id": "c5",
    "label": {
     "hi": "क्लास 5",
     "en": "Class 5"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c6",
    "label": {
     "hi": "क्लास 6",
     "en": "Class 6"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c7",
    "label": {
     "hi": "क्लास 7",
     "en": "Class 7"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c8",
    "label": {
     "hi": "क्लास 8",
     "en": "Class 8"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi",
     "Sanskrit"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "मैट्रिक (क्लास 10)",
     "en": "Matric (Class 10)"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi",
     "Sanskrit"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "इंटर (क्लास 11)",
     "en": "Inter (Class 11)"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "इंटर (क्लास 12)",
     "en": "Inter (Class 12)"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "upmsp",
  "name": {
   "hi": "UP बोर्ड (UPMSP)",
   "en": "UP Board (UPMSP)"
  },
  "sub": {
   "hi": "हाईस्कूल और इंटरमीडिएट",
   "en": "Highschool and Intermediate"
  },
  "classes": [
   {
    "id": "c5",
    "label": {
     "hi": "क्लास 5",
     "en": "Class 5"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c6",
    "label": {
     "hi": "क्लास 6",
     "en": "Class 6"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c7",
    "label": {
     "hi": "क्लास 7",
     "en": "Class 7"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c8",
    "label": {
     "hi": "क्लास 8",
     "en": "Class 8"
    },
    "subjects": [
     "Maths",
     "Science",
     "English",
     "Hindi",
     "Social Science"
    ]
   },
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi",
     "Sanskrit"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "हाईस्कूल (क्लास 10)",
     "en": "Highschool (Class 10)"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi",
     "Sanskrit"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "इंटरमीडिएट (क्लास 11)",
     "en": "Intermediate (Class 11)"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "इंटरमीडिएट (क्लास 12)",
     "en": "Intermediate (Class 12)"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "icse",
  "name": {
   "hi": "ICSE / ISC (CISCE)",
   "en": "ICSE / ISC (CISCE)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "rbse",
  "name": {
   "hi": "RBSE (राजस्थान)",
   "en": "RBSE (Rajasthan)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "mpbse",
  "name": {
   "hi": "MPBSE (मध्य प्रदेश)",
   "en": "MPBSE (Madhya Pradesh)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "bseh",
  "name": {
   "hi": "BSEH (हरियाणा)",
   "en": "BSEH (Haryana)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "pseb",
  "name": {
   "hi": "PSEB (पंजाब)",
   "en": "PSEB (Punjab)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "jac",
  "name": {
   "hi": "JAC (झारखंड)",
   "en": "JAC (Jharkhand)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "msbshse",
  "name": {
   "hi": "MSBSHSE (महाराष्ट्र)",
   "en": "MSBSHSE (Maharashtra)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 },
 {
  "id": "wb",
  "name": {
   "hi": "WBBSE / WBCHSE (बंगाल)",
   "en": "WBBSE / WBCHSE (Bengal)"
  },
  "sub": {
   "hi": "क्लास 9–12",
   "en": "Class 9–12"
  },
  "classes": [
   {
    "id": "c9",
    "label": {
     "hi": "क्लास 9",
     "en": "Class 9"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c10",
    "label": {
     "hi": "क्लास 10",
     "en": "Class 10"
    },
    "subjects": [
     "Maths",
     "Science",
     "Social Science",
     "English",
     "Hindi"
    ]
   },
   {
    "id": "c11",
    "label": {
     "hi": "क्लास 11",
     "en": "Class 11"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   },
   {
    "id": "c12",
    "label": {
     "hi": "क्लास 12",
     "en": "Class 12"
    },
    "subjects": [],
    "streams": [
     {
      "id": "sci",
      "label": {
       "hi": "Science",
       "en": "Science"
      },
      "subjects": [
       "Physics",
       "Chemistry",
       "Maths",
       "Biology",
       "English"
      ]
     },
     {
      "id": "com",
      "label": {
       "hi": "Commerce",
       "en": "Commerce"
      },
      "subjects": [
       "Accountancy",
       "Business Studies",
       "Economics",
       "English",
       "Hindi"
      ]
     },
     {
      "id": "art",
      "label": {
       "hi": "Arts",
       "en": "Arts"
      },
      "subjects": [
       "History",
       "Political Science",
       "Geography",
       "Hindi",
       "English"
      ]
     }
    ]
   }
  ]
 }
];
window.TOPPER.universities = [
 {
  "id": "du-sol",
  "name": {
   "hi": "DU SOL",
   "en": "DU SOL"
  },
  "sub": {
   "hi": "दिल्ली विश्वविद्यालय · स्कूल ऑफ ओपन लर्निंग",
   "en": "University of Delhi · School of Open Learning"
  },
  "courses": [
   {
    "id": "bcom-sem1",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "बिज़नेस ऑर्गनाइज़ेशन एंड मैनेजमेंट",
       "en": "Business Organisation & Management"
      },
      "ready": true,
      "route": "#/g/du-sol-bcom-1"
     },
     {
      "label": {
       "hi": "बिज़नेस लॉज़",
       "en": "Business Laws"
      }
     },
     {
      "label": {
       "hi": "फाइनेंशियल अकाउंटिंग",
       "en": "Financial Accounting"
      }
     },
     {
      "label": {
       "hi": "GE — हिंदी",
       "en": "GE — Hindi"
      }
     },
     {
      "label": {
       "hi": "AEC — भाषा सम्प्रेषण",
       "en": "AEC — Communication"
      }
     },
     {
      "label": {
       "hi": "VAC",
       "en": "VAC"
      }
     },
     {
      "label": {
       "hi": "बेसिक आईटी टूल्स",
       "en": "Basic IT Tools"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "du",
  "name": {
   "hi": "दिल्ली विश्वविद्यालय (रेगुलर)",
   "en": "University of Delhi (regular)"
  },
  "sub": {
   "hi": "रेगुलर कॉलेज कोर्स",
   "en": "Regular college courses"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com (प्रोग्राम)",
     "en": "B.Com (Programme)"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1 — सभी पेपर",
       "en": "Semester 1 — all papers"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "ignou",
  "name": {
   "hi": "IGNOU",
   "en": "IGNOU"
  },
  "sub": {
   "hi": "B.A · B.Com · B.Sc",
   "en": "B.A · B.Com · B.Sc"
  },
  "courses": [
   {
    "id": "ba",
    "label": {
     "hi": "B.A",
     "en": "B.A"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   },
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "patna",
  "name": {
   "hi": "पटना यूनिवर्सिटी",
   "en": "Patna University"
  },
  "sub": {
   "hi": "बिहार",
   "en": "Bihar"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   },
   {
    "id": "ba",
    "label": {
     "hi": "B.A",
     "en": "B.A"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "tmbh",
  "name": {
   "hi": "TMBU (भागलपुर)",
   "en": "TMBU (Bhagalpur)"
  },
  "sub": {
   "hi": "बिहार",
   "en": "Bihar"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "lnmu",
  "name": {
   "hi": "LNMU (दरभंगा)",
   "en": "LNMU (Darbhanga)"
  },
  "sub": {
   "hi": "बिहार",
   "en": "Bihar"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "bbmku",
  "name": {
   "hi": "BBMKU (धनबाद)",
   "en": "BBMKU (Dhanbad)"
  },
  "sub": {
   "hi": "बिहार",
   "en": "Bihar"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "vksu",
  "name": {
   "hi": "VKSU (आरा)",
   "en": "VKSU (Ara)"
  },
  "sub": {
   "hi": "बिहार",
   "en": "Bihar"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "allahabad",
  "name": {
   "hi": "इलाहाबाद यूनिवर्सिटी",
   "en": "University of Allahabad"
  },
  "sub": {
   "hi": "उत्तर प्रदेश",
   "en": "Uttar Pradesh"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 },
 {
  "id": "lucknow",
  "name": {
   "hi": "लखनऊ यूनिवर्सिटी",
   "en": "Lucknow University"
  },
  "sub": {
   "hi": "उत्तर प्रदेश",
   "en": "Uttar Pradesh"
  },
  "courses": [
   {
    "id": "bcom",
    "label": {
     "hi": "B.Com",
     "en": "B.Com"
    },
    "papers": [
     {
      "label": {
       "hi": "सेमेस्टर 1",
       "en": "Semester 1"
      }
     }
    ]
   }
  ]
 }
];

/* =====================================================================
   Edu helpers — board / class / subject / university / course / paper
   Sab kuch upar wale hi data se (koi doosri list nahi).
   lang: "hi" ya "en".
   ===================================================================== */
(function(){
  var T = window.TOPPER;
  /* school ke liye aam vishay — sirf tab jab board ne khud list na di ho (class 11/12) */
  var FB = ["Maths", "Physics", "Chemistry", "Biology", "English", "Hindi", "GK/GS", "Computer", "Accountancy", "Economics", "Business Studies", "Other"];

  function tx(v, lang){
    if (v == null) return "";
    if (typeof v === "string") return v;
    return v[lang] || v.en || v.hi || "";
  }
  function byId(list, id){
    for (var i = 0; i < (list || []).length; i++) if (list[i].id === id) return list[i];
    return null;
  }

  /* course ke hisaab se semester kitne — B.Tech/B.Pharm 8, PG 4, baaki UG 6 */
  var SEM_OVERRIDE = {};   /* "uni|course": n */
  function semCount(courseId, courseLabel){
    var key = String(courseId || "");
    if (SEM_OVERRIDE[key]) return SEM_OVERRIDE[key];
    var s = key.toLowerCase() + " " + String((courseLabel && (courseLabel.en || courseLabel.hi)) || "").toLowerCase();
    if (/b\.?tech|b\.?pharm|btech|bpharm/.test(s)) return 8;
    if (/m\.?a\b|m\.?com|m\.?sc|mba|mca|master/.test(s)) return 4;
    return 6;
  }

  var edu = {
    fallbackSubjects: function(){ return FB.slice(); },

    boards: function(){ return T.schoolBoards || []; },
    board: function(id){ return byId(T.schoolBoards, id); },
    classes: function(boardId){ var b = edu.board(boardId); return (b && b.classes) || []; },
    subjects: function(boardId, classId){
      var c = byId(edu.classes(boardId), classId);
      var s = (c && c.subjects) || [];
      return s.length ? s.slice() : FB.slice();
    },
    boardName: function(id, lang){ var b = edu.board(id); return b ? tx(b.name, lang) : (id || ""); },
    className: function(boardId, classId, lang){
      var c = byId(edu.classes(boardId), classId);
      return c ? tx(c.label, lang) : (classId || "");
    },

    unis: function(){ return T.universities || []; },
    uni: function(id){ return byId(T.universities, id); },
    courses: function(uniId){ var u = edu.uni(uniId); return (u && u.courses) || []; },
    course: function(uniId, courseId){ return byId(edu.courses(uniId), courseId); },
    papers: function(uniId, courseId){
      var c = edu.course(uniId, courseId);
      return (c && c.papers) || [];
    },
    uniName: function(id, lang){ var u = edu.uni(id); return u ? tx(u.name, lang) : (id || ""); },
    courseName: function(uniId, courseId, lang){
      var c = edu.course(uniId, courseId);
      return c ? tx(c.label, lang) : (courseId || "");
    },
    /* paper ka en naam de kar uska label — jo mila wahi, warna waisa hi */
    paperName: function(uniId, courseId, en, lang){
      var list = edu.papers(uniId, courseId);
      for (var i = 0; i < list.length; i++){
        var l = list[i].label || {};
        if (l.en === en || l.hi === en) return tx(l, lang);
      }
      return en || "";
    },
    sems: function(uniId, courseId){
      var c = edu.course(uniId, courseId);
      var n = semCount(courseId, c && c.label);
      var out = [];
      for (var i = 1; i <= n; i++) out.push(i);
      return out;
    },
    semName: function(n, lang){ return (lang === "en" ? "Semester " : "सेमेस्टर ") + n; },
    semShort: function(n, lang){ return (lang === "en" ? "Sem " : "सेम ") + n; },
    /* us semester ke paper — sirf wahan jahan data.js me asli naam hain (DU SOL B.Com Sem 1) */
    papersFor: function(uniId, courseId, sem){
      if (Number(sem) !== 1) return [];
      var list = edu.papers(uniId, courseId);
      return list.length > 1 ? list : [];
    },

    /* product row se tag list: ["बिहार बोर्ड (BSEB)", "क्लास 10", "Maths"] */
    tags: function(p, lang){
      if (!p) return [];
      var out = [];
      if (p.board) out.push(edu.boardName(p.board, lang));
      if (p.class_level) out.push(edu.className(p.board, p.class_level, lang));
      if (p.university) out.push(edu.uniName(p.university, lang));
      if (p.course) out.push(edu.courseName(p.university, p.course, lang));
      if (p.semester) out.push(edu.semShort(p.semester, lang));
      if (p.paper) out.push(edu.paperName(p.university, p.course, p.paper, lang));
      else if (p.subject) out.push(p.subject);
      return out.filter(Boolean);
    },
    /* product row se ek line: "Bihar Board · क्लास 10 · Maths" */
    place: function(p, lang){
      if (!p) return "";
      var out = [];
      if ((p.category || "") === "school" || p.board || p.class_level){
        if (p.board) out.push(edu.boardName(p.board, lang));
        if (p.class_level) out.push(edu.className(p.board, p.class_level, lang));
        if (p.subject) out.push(p.subject);
      } else if ((p.category || "") === "grad" || p.university){
        if (p.university) out.push(edu.uniName(p.university, lang));
        if (p.course) out.push(edu.courseName(p.university, p.course, lang));
        if (p.semester) out.push(edu.semShort(p.semester, lang));
        if (p.paper) out.push(edu.paperName(p.university, p.course, p.paper, lang));
        else if (p.subject) out.push(p.subject);
      } else if (p.subject){
        out.push(p.subject);
      }
      return out.filter(Boolean).join(" · ");
    }
  };
  T.edu = edu;
})();
