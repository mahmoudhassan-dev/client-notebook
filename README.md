# دفتر عملائي — تطبيق ويب مستقل (PWA)

دفتر عملاء للبيع: متابعات النهاردة، استيراد ليدز الإعلانات، ونسخة احتياطية.
عربي بالكامل من اليمين للشمال، بيتثبت على شاشة الأندرويد، ويفتح من غير شريط المتصفح، ويشتغل من غير نت.

## الملفات

```
index.html              صفحة التطبيق
app.js                  كل المنطق (عملاء، متابعات، استيراد، نسخة احتياطية)
styles.css              التصميم + خط IBM Plex Sans Arabic
manifest.webmanifest    بيانات التطبيق للأندرويد (الاسم، الأيقونات، standalone)
sw.js                   service worker: يخلي التطبيق يفتح offline
icons/                  أيقونات 192 و 512 و maskable و apple-touch
fonts/                  خط IBM Plex Sans Arabic (SIL Open Font License)
```

مفيش أي build ولا dependencies: الملفات بتترفع زي ما هي.

## النشر على GitHub Pages

### الطريقة الأولى: من المتصفح (أسهل)

1. اعمل حساب على github.com (لو مفيش) وأكّد الإيميل.
2. New repository → الاسم مثلًا `client-notebook` → **Public** → Create repository.
3. في الصفحة الفاضية: **uploading an existing file** → اسحب كل الملفات والمجلدات (`index.html`, `app.js`, `styles.css`, `manifest.webmanifest`, `sw.js`, `icons/`, `fonts/`) → Commit changes.
4. Settings → Pages → Source: **Deploy from a branch** → Branch: `main` + folder `/ (root)` → Save.
5. استنى دقيقة، واللينك بيظهر في نفس الصفحة:
   `https://<username>.github.io/client-notebook/`

### الطريقة الثانية: من الطرفية (لو الملفات على جهاز)

```bash
git init
git add .
git commit -m "client notebook pwa"
git branch -M main
git remote add origin https://github.com/<username>/client-notebook.git
git push -u origin main
```

بعدها Settings → Pages → Deploy from a branch → `main` / `(root)`.

### ملاحظات مهمة

- **الحساب المجاني على GitHub Pages لازم يكون الريبو Public.** ده مش مشكلة: بيانات العملاء نفسها مش في الريبو، هي محفوظة على الموبايل بس. اللي بيبقى ظاهر هو كود التطبيق.
- أول نشر ممكن ياخد من دقيقة لخمس دقايق.
- كل تعديل بعد كده: ارفع الملفات تاني (Commit) وهتلاقي التحديث ظهر بعد دقيقة.

## التثبيت على الموبايل (أندرويد / كروم)

1. افتح اللينك في كروم.
2. التلات نقط اللي فوق ← **التثبيت وإنشاء اختصار** ← **تثبيت الصفحة كتطبيق**.
   (كروم بيعرض زرار "تثبيت" جوه الصفحة برضه أول مرة تفتحها.)
3. الأيقونة تظهر على الشاشة، والدفتر يفتح لوحده من غير شريط المتصفح.

## البيانات

- كل حاجة بتتحفظ على الموبايل نفسه (localStorage) على الدومين بتاع التطبيق.
- مسح بيانات المتصفح أو مسح التطبيق بيمسح البيانات، عشان كده فيه نسخة احتياطية:
  تاب **النسخة** → **اعمل نسخة احتياطية** → انسخ النص أو نزّل ملف أو ابعته لنفسك على واتساب.
- الاسترجاع من نفس التاب: الصق النص أو اختار ملف النسخة → استرجع.

## التحديث

عدّل الملفات، وبعدين غيّر رقم النسخة في `sw.js`:

```js
const VERSION = 'dafr-v2';
```

ده بيخلي الأجهزة المثبتة تسحب الملفات الجديدة بدل القديمة من الكاش.

## استضافة بديلة

نفس الملفات تشتغل على Cloudflare Pages أو Netlify أو أي استضافة ستاتيك، وكلها بتدي HTTPS مجاني (شرط التثبيت والـ service worker).
