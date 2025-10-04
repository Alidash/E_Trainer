# 🧠 AI Tutor Suite - منصة التدريب الذكي المتكاملة

## 📋 نظرة عامة

منصة شاملة تستخدم الذكاء الاصطناعي المحلي (Ollama) لإنشاء دورات تدريبية احترافية تلقائياً، من تصميم المناهج إلى إنتاج الفيديوهات والتفاعل مع الطلاب.

![AI Tutor Suite](https://img.shields.io/badge/AI%20Tutor%20Suite-v1.0.0-blue.svg)
![Ollama](https://img.shields.io/badge/Ollama-Integrated-green.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)
![Hono](https://img.shields.io/badge/Hono-4.9-orange.svg)

## ✨ الميزات الرئيسية

### 🎓 **Curriculum Agent - مولد المناهج الذكي**
- إنشاء مناهج تدريبية شاملة ومنظمة تلقائياً
- تحديد الأهداف التعليمية والفئة المستهدفة
- تقسيم المحتوى إلى وحدات منطقية مع تقدير المدة الزمنية
- دعم مستويات الصعوبة المختلفة (مبتدئ، متوسط، متقدم)

### 🎨 **Presentation Agent - مولد العروض التقديمية**
- تحويل المناهج إلى عروض تقديمية احترافية
- إنشاء شرائح تفاعلية مع ملاحظات للمحاضر
- اقتراحات للعناصر البصرية والرسوم البيانية
- تصدير العروض بصيغ مختلفة (HTML، JSON)

### 🎬 **Content Production Agent - مولد المحتوى المرئي والصوتي**
- تحويل النصوص إلى كلام (TTS) بأصوات متعددة
- إنتاج فيديوهات تدريبية كاملة مع تزامن الصوت والصورة
- إنشاء ملفات الترجمة (SRT) تلقائياً
- دعم جودات فيديو مختلفة وتنسيقات متعددة

### 🤖 **Interaction Agent - المساعد التفاعلي الذكي**
- الإجابة على أسئلة الطلاب بناءً على محتوى الدورة
- إنشاء اختبارات سريعة وتقييم الإجابات
- مواضيع نقاش تفاعلية لتحفيز المشاركة
- تقديم تغذية راجعة شخصية ونصائح التعلم

### 🔐 **نظام المصادقة والأمان**
- تسجيل الدخول والخروج الآمن
- أدوار المستخدمين (مدير، مدرب، طالب)
- تحديد معدل الطلبات (Rate Limiting)
- تشفير كلمات المرور والتوكنات الآمنة

### 🌐 **واجهة مستخدم عربية**
- تصميم متجاوب وحديث
- دعم كامل للغة العربية (RTL)
- واجهة سهلة الاستخدام وبديهية
- محادثة تفاعلية مع المساعد الذكي

## 🚀 المتطلبات

### متطلبات النظام
- Node.js 18+ 
- npm أو yarn
- Git

### متطلبات Ollama
```bash
# تثبيت Ollama
curl -fsSL https://ollama.com/install.sh | sh

# تنزيل النموذج المطلوب
ollama pull llama3.2:3b
```

## ⚡ التثبيت السريع

### 1. استنساخ المشروع
```bash
git clone https://github.com/YOUR_USERNAME/ai-tutor-suite.git
cd ai-tutor-suite
```

### 2. تثبيت المكتبات
```bash
npm install --legacy-peer-deps
```

### 3. تشغيل Ollama
```bash
ollama serve
```

### 4. بناء المشروع
```bash
npm run build
```

### 5. تشغيل المنصة
```bash
# للتطوير المحلي
npm run dev:sandbox

# أو باستخدام PM2 (موصى به)
pm2 start ecosystem.config.cjs
```

### 6. الوصول للمنصة
- **الواجهة الرئيسية**: http://localhost:3000
- **إدارة الدورات**: http://localhost:3000/courses  
- **المساعد الذكي**: http://localhost:3000/chat
- **API الصحة**: http://localhost:3000/api/health

## 📊 هيكل المشروع

```
ai-tutor-suite/
├── src/
│   ├── agents/                 # الوكلاء الذكية
│   │   ├── curriculum-agent.ts     # مولد المناهج
│   │   ├── presentation-agent.ts   # مولد العروض
│   │   ├── content-production-agent.ts # مولد المحتوى
│   │   └── interaction-agent.ts    # المساعد التفاعلي
│   ├── api/                    # واجهات برمجة التطبيقات
│   │   ├── auth-routes.ts          # المصادقة والتفويض
│   │   └── ollama-integration.ts   # تكامل Ollama
│   ├── lib/                    # المكتبات المساعدة
│   │   ├── auth.ts                 # نظام المصادقة
│   │   └── ollama.ts               # عميل Ollama
│   └── index.tsx               # نقطة الدخول الرئيسية
├── public/static/              # الملفات الثابتة
│   ├── app.js                      # الواجهة الرئيسية
│   └── chat.js                     # واجهة المحادثة
├── migrations/                 # هجرة قاعدة البيانات
│   └── 0001_initial_schema.sql     # الهيكل الأولي
├── ecosystem.config.cjs        # إعداد PM2
├── wrangler.jsonc             # إعداد Cloudflare
└── package.json               # تبعيات المشروع
```

## 🔧 إعدادات التطوير

### متغيرات البيئة (.dev.vars)
```bash
# API Keys للخدمات الخارجية
OPENAI_API_KEY=your_openai_key_here
ELEVENLABS_API_KEY=your_elevenlabs_key_here

# إعدادات Ollama
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b

# JWT Secret
JWT_SECRET=your_secure_secret_here
```

### إعداد قاعدة البيانات D1
```bash
# إنشاء قاعدة بيانات محلية
npx wrangler d1 create ai-tutor-suite-production

# تطبيق الهجرة
npm run db:migrate:local

# إضافة البيانات التجريبية
npm run db:seed
```

### أوامر التطوير المفيدة
```bash
# فحص حالة الخدمات
npm test                    # اختبار المنصة
pm2 status                  # حالة PM2
pm2 logs --nostream        # سجلات PM2

# إدارة قاعدة البيانات
npm run db:reset           # إعادة تعيين قاعدة البيانات
npm run db:console:local   # وحدة تحكم قاعدة البيانات

# إدارة Git
npm run git:status         # حالة Git
npm run git:commit "رسالة" # إيداع تغييرات
```

## 🌐 النشر على Cloudflare Pages

### 1. إعداد Cloudflare API
```bash
# في واجهة المستخدم، انتقل إلى Deploy → Cloudflare API Key
# أو استخدم الأمر التالي في Terminal
export CLOUDFLARE_API_TOKEN="your_api_token"
```

### 2. إنشاء مشروع Cloudflare Pages
```bash
npx wrangler pages project create ai-tutor-suite \
  --production-branch main \
  --compatibility-date 2024-01-01
```

### 3. النشر
```bash
npm run deploy:prod
```

### 4. إعداد قاعدة البيانات الإنتاج
```bash
# تطبيق الهجرة على الإنتاج
npm run db:migrate:prod
```

## 📡 واجهات برمجة التطبيقات (API)

### Ollama Integration
- `GET /api/ollama/health` - فحص حالة Ollama
- `GET /api/ollama/models` - قائمة النماذج المتاحة
- `POST /api/ollama/curriculum/generate` - إنشاء منهج
- `POST /api/ollama/presentation/generate` - إنشاء عرض تقديمي
- `POST /api/ollama/interaction/answer` - الإجابة على الأسئلة

### Authentication
- `POST /api/auth/register` - تسجيل حساب جديد
- `POST /api/auth/login` - تسجيل الدخول
- `POST /api/auth/logout` - تسجيل الخروج
- `GET /api/auth/profile` - الملف الشخصي
- `PUT /api/auth/profile` - تحديث الملف الشخصي

### مثال استخدام API
```javascript
// إنشاء منهج جديد
const response = await fetch('/api/ollama/curriculum/generate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    courseTitle: 'مقدمة في تحليل البيانات باستخدام Python'
  })
});

const data = await response.json();
console.log('المنهج المُنشأ:', data.data);
```

## 🔧 استكشاف الأخطاء

### مشاكل شائعة وحلولها

**1. Ollama غير متصل**
```bash
# التحقق من تشغيل Ollama
curl http://localhost:11434/api/version

# إعادة تشغيل Ollama
ollama serve
```

**2. فشل في بناء المشروع**
```bash
# حذف node_modules وإعادة التثبيت
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

**3. خطأ في قاعدة البيانات**
```bash
# إعادة تعيين قاعدة البيانات
npm run db:reset
```

**4. مشاكل المنفذ 3000**
```bash
# تحرير المنفذ
npm run clean-port
# أو
fuser -k 3000/tcp
```

### تسجيل الأخطاء
- **تطبيق**: `pm2 logs ai-tutor-suite --nostream`
- **متصفح**: فتح Developer Tools → Console
- **API**: فحص استجابات `/api/health`

## 👥 حسابات تجريبية

للاختبار السريع، يمكن استخدام الحسابات التالية:

| الدور | البريد الإلكتروني | كلمة المرور |
|-------|------------------|-------------|
| مدير | admin@ai-tutor.com | admin123 |
| مدرب | instructor@ai-tutor.com | instructor123 |
| طالب | student@ai-tutor.com | student123 |

## 🤝 المساهمة

نرحب بمساهماتكم! يرجى اتباع هذه الخطوات:

1. Fork المشروع
2. إنشاء فرع للميزة الجديدة (`git checkout -b feature/amazing-feature`)
3. Commit التغييرات (`git commit -m 'Add amazing feature'`)
4. Push للفرع (`git push origin feature/amazing-feature`)
5. فتح Pull Request

### إرشادات المساهمة
- اتبع نمط الترميز الحالي
- أضف اختبارات للميزات الجديدة
- حدث الوثائق عند الحاجة
- استخدم رسائل commit واضحة باللغة العربية

## 📄 الترخيص

هذا المشروع مرخص تحت [MIT License](LICENSE) - راجع ملف الترخيص للتفاصيل.

## 🙏 الشكر والتقدير

- **Ollama** - لتوفير منصة الذكاء الاصطناعي المحلية
- **Hono** - للإطار السريع والمرن
- **Cloudflare** - لخدمات النشر والاستضافة
- **TailwindCSS** - للتصميم الجميل والمرن

## 📞 الدعم والتواصل

- **المشاكل**: [GitHub Issues](https://github.com/YOUR_USERNAME/ai-tutor-suite/issues)
- **الوثائق**: [Wiki](https://github.com/YOUR_USERNAME/ai-tutor-suite/wiki)
- **النقاش**: [Discussions](https://github.com/YOUR_USERNAME/ai-tutor-suite/discussions)

---

## 🎯 الميزات القادمة

- [ ] دعم المزيد من نماذج الذكاء الاصطناعي
- [ ] تكامل مع منصات التعلم الإلكتروني
- [ ] محرر العروض التقديمية التفاعلي
- [ ] نظام إشعارات متقدم
- [ ] تحليلات وتقارير مفصلة
- [ ] دعم اللغات الإضافية

**نسخة**: 1.0.0  
**آخر تحديث**: أكتوبر 2024  
**الحالة**: ✅ جاهز للاستخدام

---

<div dir="rtl" align="center">

**🚀 ابدأ رحلتك في التعليم الذكي الآن!**

[تجربة مباشرة](https://3000-i5apng9ehv070jw5409wy-6532622b.e2b.dev) • [تحميل المشروع](https://github.com/YOUR_USERNAME/ai-tutor-suite) • [الوثائق](https://github.com/YOUR_USERNAME/ai-tutor-suite/wiki)

</div>