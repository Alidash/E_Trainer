# 📥 دليل التثبيت المفصل - AI Tutor Suite

## 🎯 نظرة عامة

هذا دليل شامل لتثبيت وتشغيل منصة AI Tutor Suite على الحاسوب الشخصي مع دعم نماذج الذكاء الاصطناعي المحلية باستخدام Ollama.

## 📋 المتطلبات الأساسية

### متطلبات النظام
- **نظام التشغيل**: Windows 10+، macOS 12+، أو Linux
- **الذاكرة**: 8GB RAM كحد أدنى (16GB موصى به)
- **المساحة**: 10GB مساحة فارغة على القرص الصلب
- **المعالج**: Intel Core i5 أو AMD Ryzen 5 (أو أحدث)

### البرامج المطلوبة
- **Node.js 18+**: لتشغيل التطبيق
- **Git**: لإدارة النسخ
- **Ollama**: لنماذج الذكاء الاصطناعي المحلية

## 🚀 التثبيت خطوة بخطوة

### الخطوة 1: تثبيت Node.js
```bash
# تحميل وتثبيت Node.js من الموقع الرسمي
# https://nodejs.org/

# للتحقق من التثبيت
node --version
npm --version
```

### الخطوة 2: تثبيت Git
```bash
# تحميل وتثبيت Git من الموقع الرسمي
# https://git-scm.com/

# للتحقق من التثبيت
git --version
```

### الخطوة 3: تثبيت Ollama

#### على Linux/macOS:
```bash
curl -fsSL https://ollama.com/install.sh | sh
```

#### على Windows:
```bash
# تحميل من الموقع الرسمي
# https://ollama.com/download/windows
```

#### تنزيل النماذج المطلوبة:
```bash
# تشغيل خدمة Ollama
ollama serve

# في terminal جديد، تنزيل النماذج
ollama pull llama3.2:3b
ollama pull llama3.2:1b  # نموذج أصغر (اختياري)
ollama pull codellama     # للبرمجة (اختياري)
```

### الخطوة 4: تحميل المشروع

#### الطريقة 1: من GitHub
```bash
git clone https://github.com/YOUR_USERNAME/ai-tutor-suite.git
cd ai-tutor-suite
```

#### الطريقة 2: تحميل ZIP
1. تحميل الملف المضغوط من GitHub
2. استخراج الملفات إلى مجلد `ai-tutor-suite`
3. فتح terminal في المجلد

### الخطوة 5: تثبيت التبعيات
```bash
# تثبيت جميع المكتبات المطلوبة
npm install --legacy-peer-deps

# في حالة وجود مشاكل، حاول:
npm cache clean --force
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### الخطوة 6: إعداد البيئة

#### إنشاء ملف البيئة المحلية:
```bash
# إنشاء ملف .dev.vars
cat > .dev.vars << EOF
# إعدادات Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b

# مفتاح JWT (يمكن استخدام أي نص طويل)
JWT_SECRET=ai-tutor-suite-local-development-secret-key-2024

# إعدادات اختيارية للخدمات الخارجية
# OPENAI_API_KEY=your_openai_key_here
# ELEVENLABS_API_KEY=your_elevenlabs_key_here
EOF
```

### الخطوة 7: إعداد قاعدة البيانات
```bash
# إنشاء قاعدة البيانات المحلية وتطبيق الهيكل
npm run db:migrate:local

# إضافة بيانات تجريبية
npm run db:seed
```

### الخطوة 8: بناء المشروع
```bash
npm run build
```

### الخطوة 9: تشغيل المنصة

#### للتطوير:
```bash
# تشغيل مخدم التطوير
npm run dev:sandbox
```

#### للاستخدام العادي (موصى به):
```bash
# تشغيل باستخدام PM2
pm2 start ecosystem.config.cjs

# فحص الحالة
pm2 status

# مراقبة السجلات
pm2 logs --nostream
```

## 🌐 الوصول للمنصة

بعد التشغيل الناجح، ستكون المنصة متاحة على:

- **الصفحة الرئيسية**: http://localhost:3000
- **إدارة الدورات**: http://localhost:3000/courses
- **المساعد الذكي**: http://localhost:3000/chat

## ✅ اختبار التثبيت

### 1. اختبار API الأساسي:
```bash
curl http://localhost:3000/api/health
```

### 2. اختبار Ollama:
```bash
curl http://localhost:3000/api/ollama/health
```

### 3. اختبار إنشاء منهج:
```bash
curl -X POST http://localhost:3000/api/ollama/curriculum/generate \
  -H "Content-Type: application/json" \
  -d '{"courseTitle": "اختبار الاتصال"}'
```

## 🔧 إعدادات متقدمة

### تخصيص إعدادات Ollama:
```bash
# تغيير النموذج الافتراضي في .dev.vars
OLLAMA_MODEL=llama3.2:1b  # للأجهزة الضعيفة
OLLAMA_MODEL=codellama    # للدورات البرمجية
```

### تخصيص منفذ التشغيل:
```javascript
// في ecosystem.config.cjs
args: 'wrangler pages dev dist --ip 0.0.0.0 --port 8080'
```

### إعداد HTTPS المحلي:
```bash
# تثبيت mkcert للشهادات المحلية
npm install -g mkcert
mkcert -install
mkcert localhost 127.0.0.1

# تشغيل مع HTTPS
wrangler pages dev dist --local-protocol https
```

## 🚨 حل المشاكل الشائعة

### مشكلة 1: Ollama لا يستجيب
```bash
# التحقق من حالة Ollama
ps aux | grep ollama

# إعادة تشغيل الخدمة
pkill ollama
ollama serve

# التحقق من المنفذ
netstat -an | grep 11434
```

### مشكلة 2: خطأ في تثبيت المكتبات
```bash
# حذف cache وإعادة التثبيت
npm cache clean --force
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps --verbose
```

### مشكلة 3: المنفذ 3000 مستخدم
```bash
# العثور على العملية المستخدمة للمنفذ
lsof -ti:3000

# قتل العملية
kill -9 $(lsof -ti:3000)

# أو استخدام الأمر المدمج
npm run clean-port
```

### مشكلة 4: خطأ في قاعدة البيانات
```bash
# إعادة تعيين قاعدة البيانات
npm run db:reset

# التحقق من ملف قاعدة البيانات
ls -la .wrangler/state/v3/d1/
```

### مشكلة 5: نفاد الذاكرة
```bash
# زيادة حد الذاكرة لـ Node.js
export NODE_OPTIONS="--max-old-space-size=4096"
npm run build
```

## 📊 مراقبة الأداء

### فحص استخدام الموارد:
```bash
# استخدام المعالج والذاكرة
top | grep node
htop  # إذا كان متوفراً

# حالة PM2
pm2 monit
```

### تحليل أداء Ollama:
```bash
# إحصائيات النموذج
ollama show llama3.2:3b

# قائمة النماذج المحملة
ollama ps
```

## 🔄 التحديثات والصيانة

### تحديث المشروع:
```bash
# جلب آخر التحديثات
git pull origin main

# تحديث التبعيات
npm update

# إعادة البناء
npm run build

# إعادة تشغيل
pm2 restart ai-tutor-suite
```

### تحديث Ollama والنماذج:
```bash
# تحديث Ollama
curl -fsSL https://ollama.com/install.sh | sh

# تحديث النماذج
ollama pull llama3.2:3b
```

### نسخ احتياطية:
```bash
# نسخ احتياطي لقاعدة البيانات
cp -r .wrangler/state/v3/d1 backup_db_$(date +%Y%m%d)

# نسخ احتياطي للمشروع كاملاً
tar -czf ai-tutor-suite-backup-$(date +%Y%m%d).tar.gz .
```

## 🌍 النشر على الخادم

### إعداد خادم Linux:
```bash
# تثبيت PM2 عالمياً
npm install -g pm2

# إعداد بدء تلقائي
pm2 startup
pm2 save

# فتح المنافذ في الجدار الناري
sudo ufw allow 3000
sudo ufw allow 11434  # لـ Ollama
```

### استخدام Nginx كـ reverse proxy:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

## 📞 الحصول على المساعدة

إذا واجهت أي مشاكل:

1. راجع قسم [حل المشاكل](#-حل-المشاكل-الشائعة)
2. تحقق من [GitHub Issues](https://github.com/YOUR_USERNAME/ai-tutor-suite/issues)
3. انضم لمجتمع [GitHub Discussions](https://github.com/YOUR_USERNAME/ai-tutor-suite/discussions)

## 🎉 مبروك!

تهانينا! لقد نجحت في تثبيت وتشغيل منصة AI Tutor Suite. 

**الخطوات التالية:**
1. استكشف الواجهة الرئيسية
2. جرب إنشاء دورة تدريبية جديدة
3. تفاعل مع المساعد الذكي
4. راجع الوثائق الشاملة في README.md

**استمتع بتجربة التعليم الذكي!** 🚀

---

*آخر تحديث: أكتوبر 2024*