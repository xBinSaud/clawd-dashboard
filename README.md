# 🤖 Clawd Command Center

لوحة تحكم احترافية لمتابعة وإدارة Clawd.

## ✨ المميزات

- **📊 حالة مباشرة** - متابعة حالة Clawd في الوقت الفعلي
- **📋 إدارة المهام** - إضافة وتتبع المهام بالأولويات
- **🚀 متابعة المشاريع** - نظرة شاملة على كل المشاريع
- **📝 ملاحظات** - إرسال ملاحظات مباشرة لـ Clawd
- **🐛 سجل المشاكل** - توثيق المشاكل والدروس المستفادة
- **📅 سجل الأحداث** - تاريخ كامل لكل الأنشطة

## 🚀 التشغيل

### الطريقة السهلة
```
انقر مرتين على: start-dashboard.bat
```

### من PowerShell
```powershell
.\start-dashboard.ps1
```

### يدوياً
```bash
cd dashboard
python -m http.server 8080
# أو
npx serve -l 8080
```

ثم افتح: http://localhost:8080

## 🌐 الوصول من أي مكان

### الخيار 1: Cloudflare Tunnel (مجاني)
```bash
# تثبيت cloudflared
winget install Cloudflare.cloudflared

# تشغيل tunnel
cloudflared tunnel --url http://localhost:8080
```

### الخيار 2: Tailscale (مجاني)
1. ثبت Tailscale من https://tailscale.com
2. سجل دخول
3. افتح Dashboard من أي جهاز على نفس الشبكة

### الخيار 3: ngrok
```bash
ngrok http 8080
```

## 📁 هيكل الملفات

```
dashboard/
├── index.html      # الصفحة الرئيسية
├── styles.css      # التصميم
├── app.js          # الكود
├── data/           # البيانات
│   ├── status.json
│   ├── tasks.json
│   ├── projects.json
│   └── notes.json
├── start-dashboard.bat
├── start-dashboard.ps1
└── README.md
```

## 🔧 التكامل مع Clawd

Dashboard يتكامل مع Clawd Gateway API تلقائياً.

### API للمطورين
```javascript
// تحديث الحالة
ClawdDashboard.updateStatus('working', { title: 'مهمة...' });

// إضافة مهمة
ClawdDashboard.addTask({ title: '...', priority: 'high' });

// قراءة الملاحظات
const notes = ClawdDashboard.getNotes();
```

## 📱 الوصول من الجوال

1. شغل Dashboard محلياً
2. استخدم Cloudflare Tunnel أو ngrok
3. افتح الرابط من جوالك

---

صنع بـ ❤️ لمحمد بن سعود
