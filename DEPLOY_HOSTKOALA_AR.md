# دليل رفع موقع مدار (Midar) على استضافة HostKoala

يوفر **HostKoala** لوحة **cPanel** أو **DirectAdmin**. اختر الطريقة المناسبة لخطتك:

---

## الطريقة 1: إذا كانت خطتك تدعم **Setup Node.js App** (تشغيل كامل 100%)
1. ادخل إلى **cPanel** (أو **DirectAdmin**) ← **File Manager**.
2. أنشئ مجلدًا خارج `public_html` باسم **`midar-app`** (لا تضعه داخل `public_html` لحماية ملفات التشفير `data/`).
3. ارفع الملف المضغوط **`midar-hostkoala.zip`** داخل `midar-app` ثم اضغط **Extract**.
4. افتح **Setup Node.js App** ← **Create Application**:
   - **Node.js version:** `20` أو `22`
   - **Application mode:** `Production`
   - **Application root:** `midar-app`
   - **Application URL:** اختر دومينك الرئيسي
   - **Application startup file:** `server.js`
5. أضف **Environment variables** (مستحسن بشدة):
   - `MIDAR_ADMIN_PATH` = مفتاح سري جديد من اختيارك للوحة الإدارة
   - `MIDAR_ENCRYPTION_KEY` = نص طويل عشوائي لتشفير قاعدة البيانات (`AES-256-GCM`)
   - `MIDAR_SESSION_SECRET` = نص طويل عشوائي لتوقيع الجلسات
   - *(اختياري لتفعيل Google/GitHub/Microsoft)*:
     - `GOOGLE_CLIENT_ID` و `GOOGLE_CLIENT_SECRET`
     - `GITHUB_CLIENT_ID` و `GITHUB_CLIENT_SECRET`
     - `MICROSOFT_CLIENT_ID` و `MICROSOFT_CLIENT_SECRET`
6. اضغط **Run NPM Install** (أو عبر Terminal داخل المجلد نفّذ `npm install`).
7. افتح **Terminal** وشغّل بناء المشروع:
   ```bash
   cd ~/midar-app
   npm run build
   ```
8. ارجع إلى **Setup Node.js App** واضغط **Restart**.

> **هام:** احتفظ بملفات `data/midar-db.enc` و`data/.midar-key` خارج `public_html` دائمًا لأنها قاعدة البيانات المشفّرة ومفتاح فك التشفير.

---

## الطريقة 2: إذا لم تدعم خطة HostKoala تشغيل Node.js المستمر (الخطط المشتركة الاقتصادية)
خطط HostKoala الاقتصادية غالبًا تقيد عمليات Node.js المستمرة. الحل الأفضل والمجاني 100%:
1. ارفع المشروع على **Vercel** أو **Railway** أو **Render** (مجاني ويشغّل Next.js كاملًا 24/7 مع SSL تلقائي).
2. ابقِ **دومينك داخل HostKoala** كما هو.
3. من **cPanel → Zone Editor (DNS)** أضف سجل `A` / `CNAME` الذي تعطيك إياه المنصة لتوجيه دومينك إلى الموقع فورًا.
4. *(إذا أردت لاحقًا تفعيل `OAuth` من Google غيّر الـ Redirect URI إلى `https://yourdomain.com/api/auth/oauth/google/callback`.)*
