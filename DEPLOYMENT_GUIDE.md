# 🌐 دليل النشر - AI Tutor Suite

## 🎯 نظرة عامة على خيارات النشر

يمكن نشر منصة AI Tutor Suite بعدة طرق حسب احتياجاتك:

1. **Cloudflare Pages** (موصى به) - نشر سحابي سريع ومجاني
2. **خادم VPS خاص** - تحكم كامل ونماذج ذكاء اصطناعي محلية
3. **Docker** - نشر في حاويات للسهولة والقابلية للنقل
4. **Netlify/Vercel** - بدائل سحابية أخرى

## ☁️ النشر على Cloudflare Pages (موصى به)

### المزايا:
- استضافة مجانية مع CDN عالمي
- نشر تلقائي من Git
- دعم متقدم لـ Edge Functions
- قواعد بيانات D1 مجانية

### الخطوات:

#### 1. إعداد Cloudflare Account
```bash
# إنشاء حساب على Cloudflare.com
# الحصول على API Token من Dashboard → My Profile → API Tokens
```

#### 2. تثبيت Wrangler CLI
```bash
npm install -g wrangler
wrangler auth login
```

#### 3. إعداد المشروع
```bash
# تحديث wrangler.jsonc بمعلومات مشروعك
{
  "name": "ai-tutor-suite-production",
  "main": "src/index.tsx",
  "compatibility_date": "2024-01-01",
  "pages_build_output_dir": "./dist"
}
```

#### 4. إنشاء قاعدة البيانات D1
```bash
# إنشاء قاعدة بيانات الإنتاج
npx wrangler d1 create ai-tutor-suite-production

# نسخ database_id إلى wrangler.jsonc
# تحديث database_id في الملف
```

#### 5. تطبيق الهجرة
```bash
# تطبيق هيكل قاعدة البيانات على الإنتاج
npx wrangler d1 migrations apply ai-tutor-suite-production
```

#### 6. النشر
```bash
# بناء المشروع
npm run build

# النشر على Cloudflare Pages
npx wrangler pages deploy dist --project-name ai-tutor-suite-production
```

#### 7. إعداد Domain مخصص (اختياري)
```bash
# ربط نطاق مخصص
npx wrangler pages domain add your-domain.com --project-name ai-tutor-suite-production
```

### ملاحظات مهمة للـ Cloudflare:
- نماذج الذكاء الاصطناعي تعمل عبر APIs خارجية فقط
- لا يمكن تشغيل Ollama محلياً على Cloudflare
- استخدم OpenAI API أو خدمات مماثلة للذكاء الاصطناعي

## 🖥️ النشر على خادم VPS

### المزايا:
- تحكم كامل في الخادم
- دعم Ollama ونماذج محلية
- أداء عالي ومرونة كاملة

### متطلبات الخادم:
- Ubuntu 20.04+ أو CentOS 8+
- 8GB RAM كحد أدنى (16GB موصى به للنماذج الكبيرة)
- 50GB مساحة تخزين
- معالج 4 أنوية أو أكثر

### الخطوات:

#### 1. إعداد الخادم الأساسي
```bash
# تحديث النظام
sudo apt update && sudo apt upgrade -y

# تثبيت البرامج الأساسية
sudo apt install -y curl git nginx certbot python3-certbot-nginx
```

#### 2. تثبيت Node.js
```bash
# تثبيت NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# التحقق من التثبيت
node --version
npm --version
```

#### 3. تثبيت Ollama على الخادم
```bash
# تثبيت Ollama
curl -fsSL https://ollama.com/install.sh | sh

# إعداد خدمة systemd لـ Ollama
sudo tee /etc/systemd/system/ollama.service > /dev/null <<EOF
[Unit]
Description=Ollama Service
After=network-online.target

[Service]
ExecStart=/usr/local/bin/ollama serve
User=ollama
Group=ollama
Restart=always
RestartSec=3
Environment="PATH=/usr/local/bin:/usr/bin:/bin"
Environment="OLLAMA_HOST=0.0.0.0:11434"

[Install]
WantedBy=default.target
EOF

# إنشاء مستخدم ollama
sudo useradd -r -s /bin/false -m -d /usr/share/ollama ollama

# تفعيل وبدء الخدمة
sudo systemctl daemon-reload
sudo systemctl enable ollama
sudo systemctl start ollama

# تنزيل النماذج
sudo -u ollama ollama pull llama3.2:3b
```

#### 4. تثبيت PM2
```bash
sudo npm install -g pm2
```

#### 5. رفع المشروع للخادم
```bash
# استنساخ المشروع
git clone https://github.com/YOUR_USERNAME/ai-tutor-suite.git
cd ai-tutor-suite

# تثبيت التبعيات
npm install --legacy-peer-deps --production

# إنشاء ملف البيئة
cat > .env.production << EOF
NODE_ENV=production
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
JWT_SECRET=$(openssl rand -base64 32)
PORT=3000
EOF

# بناء المشروع
npm run build
```

#### 6. إعداد قاعدة البيانات
```bash
# إنشاء قاعدة البيانات المحلية
npm run db:migrate:local
npm run db:seed
```

#### 7. تشغيل التطبيق مع PM2
```bash
# تشغيل التطبيق
pm2 start ecosystem.config.cjs --env production

# حفظ إعداد PM2
pm2 save
pm2 startup

# تنفيذ الأمر الذي يظهر لك من pm2 startup
```

#### 8. إعداد Nginx Reverse Proxy
```bash
sudo tee /etc/nginx/sites-available/ai-tutor-suite << EOF
server {
    listen 80;
    server_name your-domain.com www.your-domain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    # إعداد خاص لـ Ollama API
    location /api/ollama/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        
        # زيادة timeout للمعالجة الطويلة
        proxy_read_timeout 300;
        proxy_connect_timeout 300;
        proxy_send_timeout 300;
    }
}
EOF

# تفعيل الموقع
sudo ln -s /etc/nginx/sites-available/ai-tutor-suite /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

#### 9. إعداد SSL Certificate
```bash
# الحصول على شهادة SSL مجانية
sudo certbot --nginx -d your-domain.com -d www.your-domain.com

# إعداد تجديد تلقائي
sudo crontab -e
# إضافة هذا السطر:
# 0 12 * * * /usr/bin/certbot renew --quiet
```

#### 10. إعداد Firewall
```bash
# تفعيل UFW firewall
sudo ufw enable

# السماح بالمنافذ الضرورية
sudo ufw allow ssh
sudo ufw allow 'Nginx Full'
sudo ufw allow 3000  # للوصول المباشر إذا لزم الأمر
sudo ufw allow 11434 # لـ Ollama إذا كنت تريد الوصول الخارجي

# عرض الحالة
sudo ufw status
```

## 🐳 النشر باستخدام Docker

### إنشاء Dockerfile
```dockerfile
FROM node:18-alpine AS builder

WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules

USER nextjs

EXPOSE 3000
ENV NODE_ENV production

CMD ["npm", "start"]
```

### Docker Compose للتطوير
```yaml
version: '3.8'
services:
  ai-tutor-suite:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - OLLAMA_BASE_URL=http://ollama:11434
      - OLLAMA_MODEL=llama3.2:3b
    depends_on:
      - ollama
    volumes:
      - ./.wrangler:/app/.wrangler

  ollama:
    image: ollama/ollama:latest
    ports:
      - "11434:11434"
    volumes:
      - ollama_data:/root/.ollama
    environment:
      - OLLAMA_HOST=0.0.0.0:11434

volumes:
  ollama_data:
```

### تشغيل مع Docker
```bash
# بناء وتشغيل
docker-compose up -d

# تنزيل النموذج في Ollama
docker-compose exec ollama ollama pull llama3.2:3b

# مراقبة السجلات
docker-compose logs -f
```

## 🔧 إعدادات الإنتاج

### متغيرات البيئة للإنتاج
```bash
# ملف .env.production
NODE_ENV=production
JWT_SECRET=your-super-secure-secret-key-here
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=llama3.2:3b
DATABASE_URL=path/to/production.db
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000
```

### إعداد مراقبة ولوجات
```bash
# إعداد مراقبة PM2
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 30

# مراقبة الموارد
pm2 install pm2-server-monit
```

### نسخ احتياطية تلقائية
```bash
#!/bin/bash
# backup_script.sh

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backups/ai-tutor-suite"

# إنشاء مجلد النسخ الاحتياطية
mkdir -p $BACKUP_DIR

# نسخ قاعدة البيانات
cp -r /path/to/ai-tutor-suite/.wrangler/state/v3/d1 $BACKUP_DIR/db_$DATE

# ضغط الملفات
tar -czf $BACKUP_DIR/backup_$DATE.tar.gz /path/to/ai-tutor-suite

# حذف النسخ القديمة (أكثر من 30 يوم)
find $BACKUP_DIR -name "*.tar.gz" -mtime +30 -delete

echo "Backup completed: $BACKUP_DIR/backup_$DATE.tar.gz"
```

```bash
# إضافة للـ crontab للتشغيل يومياً
crontab -e
# 0 2 * * * /path/to/backup_script.sh
```

## 📊 مراقبة الأداء

### مراقبة النظام
```bash
# مراقبة استخدام الموارد
htop
iotop  # لمراقبة القرص
nethogs  # لمراقبة الشبكة

# مراقبة PM2
pm2 monit

# مراقبة Ollama
ollama ps  # العمليات الجارية
```

### إعداد تنبيهات
```bash
# إنشاء سكريبت مراقبة البسيط
cat > /usr/local/bin/monitor_ai_tutor.sh << 'EOF'
#!/bin/bash

# فحص حالة التطبيق
if ! curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "AI Tutor Suite is down!" | mail -s "Alert: Service Down" admin@yourdomain.com
    pm2 restart ai-tutor-suite
fi

# فحص حالة Ollama
if ! curl -f http://localhost:11434/api/version > /dev/null 2>&1; then
    echo "Ollama is down!" | mail -s "Alert: Ollama Down" admin@yourdomain.com
    systemctl restart ollama
fi
EOF

chmod +x /usr/local/bin/monitor_ai_tutor.sh

# تشغيل كل 5 دقائق
echo "*/5 * * * * /usr/local/bin/monitor_ai_tutor.sh" | crontab -
```

## 🔄 التحديثات والصيانة

### تحديث النشر التلقائي من Git
```bash
#!/bin/bash
# deploy_update.sh

cd /path/to/ai-tutor-suite

# جلب آخر التحديثات
git pull origin main

# تثبيت التبعيات الجديدة
npm install --legacy-peer-deps --production

# بناء المشروع
npm run build

# إعادة تشغيل التطبيق
pm2 restart ai-tutor-suite

# تطبيق هجرات قاعدة البيانات الجديدة (إذا وجدت)
npm run db:migrate:local

echo "Deployment update completed successfully!"
```

### صيانة دورية
```bash
# تنظيف السجلات
pm2 flush

# تحديث النماذج
sudo -u ollama ollama pull llama3.2:3b

# تحديث النظام
sudo apt update && sudo apt upgrade -y

# إعادة تشغيل الخدمات
sudo systemctl restart nginx
pm2 restart all
```

## 🚨 استكشاف الأخطاء

### فحص السجلات
```bash
# سجلات التطبيق
pm2 logs ai-tutor-suite

# سجلات Nginx
sudo tail -f /var/log/nginx/error.log
sudo tail -f /var/log/nginx/access.log

# سجلات Ollama
sudo journalctl -u ollama -f

# سجلات النظام
sudo journalctl -xe
```

### مشاكل شائعة وحلولها

**1. نفاد الذاكرة:**
```bash
# إضافة swap file
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile

# إضافة للـ fstab للتفعيل التلقائي
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

**2. مشاكل الشبكة:**
```bash
# فحص المنافذ المفتوحة
sudo netstat -tlnp | grep :3000
sudo netstat -tlnp | grep :11434

# فحص الـ firewall
sudo ufw status numbered
```

**3. مشاكل قاعدة البيانات:**
```bash
# إعادة إنشاء قاعدة البيانات
rm -rf .wrangler/state/v3/d1
npm run db:migrate:local
npm run db:seed
```

## 📞 الدعم والمساعدة

للحصول على المساعدة في النشر:
- راجع [GitHub Issues](https://github.com/YOUR_USERNAME/ai-tutor-suite/issues)
- انضم لـ [Discussions](https://github.com/YOUR_USERNAME/ai-tutor-suite/discussions)
- تواصل مع المجتمع

---

## 🎉 تهانينا!

لقد نجحت في نشر منصة AI Tutor Suite! 

**تأكد من:**
- اختبار جميع الوظائف
- إعداد النسخ الاحتياطية
- مراقبة الأداء والأمان
- تحديث النظام بانتظام

**استمتع بمنصة التعليم الذكي!** 🚀

---

*آخر تحديث: أكتوبر 2024*