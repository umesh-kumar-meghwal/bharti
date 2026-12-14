# BHARTI – सरकारी नौकरी पोर्टल (plain HTML, कोई JSON नहीं)

अब न `data/*.json` है, न `build.js`, न `npm run build`। हर पेज सीधा HTML है – फ़ाइल खोलो, text बदलो, save करो।

## चलाने के लिए
```bash
python3 -m http.server 8000     # project root से, फिर http://localhost:8000
```
(लिंक `/` से शुरू होते हैं, इसलिए फ़ाइल को double-click करके नहीं, server से खोलो। GitHub Pages / custom domain पर सीधे चलेगा।)

## फ़ोल्डर
- `index.html` – होम
- `latest-jobs.html`, `central-jobs.html`, `state-jobs.html` – भर्ती सूचियाँ
- `results.html`, `admit-card.html`, `answer-key.html` – परिणाम / एडमिट कार्ड / आंसर की
- `jobs/` – हर भर्ती का अपना पेज (40 पेज)
- `states/` – हर राज्य/UT का पेज (36), `categories/rajasthan-bharti.html` – पूरा राजस्थान
- `categories/` – श्रेणी पेज (पुलिस, रेलवे, बैंकिंग, UPSC, SSC, सेना आदि)
- `assets/css/style.css` (पुराना Tailwind CSS), `assets/css/extra.css` (नया plain CSS – नए styles यहीं लिखो)
- `assets/js/app.js` – सिर्फ़ मेनू + खोज/फ़िल्टर (पेज के अंदर के cards पर), कोई fetch नहीं

## templates/ फ़ोल्डर
`templates/` में नए page/card के खाली templates और `NAMING.txt` (naam ke rules + checklist) हैं। ये sitemap में नहीं हैं और `noindex` हैं।

## नई भर्ती कैसे जोड़ें
1. `jobs/rssb-junior-engineer-recruitment-2026.html` को copy करके नया नाम दो।
2. उसमें title, विभाग, तारीख़, पद, लिंक बदलो।
3. जहाँ दिखानी हो (`latest-jobs.html`, राज्य का पेज, श्रेणी पेज, `index.html`) वहाँ एक `<article class="card ...">…</article>` block copy-paste कर दो।
   Card में `data-text="..."` (खोज के लिए छोटे अक्षरों में शब्द), `data-state`, `data-cat` भी बदलना।
4. `sitemap.xml` में एक `<url>` लाइन जोड़ दो।

## ज़रूरी
- सारी जानकारी 12 दिसंबर 2026 तक सार्वजनिक भर्ती-समाचार साइटों से जुटाई गई है; कई जगह पद संख्या/तारीख़ अलग-अलग साइटों पर अलग मिली (पेज के "ज़रूरी नोट" में लिखा है)। प्रकाशित करने से पहले हर भर्ती आधिकारिक अधिसूचना से मिला लो।
- जहाँ आधिकारिक लिंक पक्का नहीं था वहाँ लिंक नहीं दिया गया।
- `admission`, `university`, `syllabus`, `scholarships` पेज अब भरे हुए हैं (14 दिसंबर 2026 अपडेट)।
- नई Tailwind classes चाहिए तो `npm i && npm run build:css`, या बस `extra.css` में plain CSS लिख दो।


## 14 दिसंबर 2026 अपडेट – क्या नया जुड़ा
- **नई भर्तियाँ (4):** `jobs/up-police-sub-inspector-2026.html`, `jobs/up-police-constable-2026.html`, `jobs/tnpsc-combined-technical-services-ii-2026.html`, `jobs/jkssb-driver-anm-electrician-2026.html` – कार्ड होम, latest-jobs, state-jobs, search, राज्य व श्रेणी पेज में जोड़े गए।
- **नए पेज:** `board-exams.html` (RBSE + CBSE 2027), `rajasthan-info.html` (राजस्थान परीक्षा कैलेंडर + पोर्टल), `sitemap.html`।
- **भरे गए पेज:** `university.html` (कोटा, UNIRAJ, RTU, MLSU, MDSU...), `admission.html`, `syllabus.html`, `scholarships.html` (ऊपर पोर्टल गाइड)।
- **रंग + एनीमेशन:** सब `assets/css/extra.css` (नीचे वाला हिस्सा) और `assets/js/app.js` (नीचे FX वाला हिस्सा) में। `prefers-reduced-motion` वाले यूज़र के लिए एनीमेशन अपने आप बंद हो जाता है।
- **ऊपर चलती पट्टी (ticker):** हर पेज के शुरू में है। नई ख़बर जोड़नी हो तो किसी भी पेज से `<div class="ticker">` वाला ब्लॉक देखो (सभी पेज में एक जैसा है), उसमें `<a>` जोड़ो – दोनों `.grp` में।
- **तारीख़ें:** RBSE की संशोधित तारीख़ अभी घोषित नहीं है; घोषित होते ही `board-exams.html` बदलो।
