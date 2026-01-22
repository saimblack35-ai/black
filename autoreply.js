module.exports = {
  config: {
    name: "ردود_تلقائية",
    KJ: ["autoreply", "auto_reply", "تحكم_ردود"],
    Auth: 2,
    Owner: "سايم",
    Info: "التحكم في نظام الردود التلقائية",
    Hide: false,
    Class: "إدارة",
    How: "*ردود_تلقائية [تشغيل/إيقاف/إعادة_ضبط/إحصائيات]",
    Time: 5
  },

  onType: async function({ args, black, event, usersData }) {
    const { senderID } = event;
    
    // التحقق من صلاحيات الأدمن
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    if (!adminIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر مخصص للإدارة فقط!");
    }

    const action = args[0]?.toLowerCase();

    if (!action) {
      return black.reply(`
⚝ نظام التحكم في الردود التلقائية ⚝
━━━━━━━━━━━━━━━━━━━
📋 الأوامر المتاحة:

1️⃣ *ردود_تلقائية تشغيل
   ✅ تشغيل النظام

2️⃣ *ردود_تلقائية إيقاف
   ❌ إيقاف النظام

3️⃣ *ردود_تلقائية إعادة_ضبط
   🔄 مسح ذاكرة الكولداون

4️⃣ *ردود_تلقائية إحصائيات
   📊 عرض إحصائيات النظام

━━━━━━━━━━━━━━━━━━━
💡 النظام المحسن يستخدم:
• كولداون 2 دقيقة بين الردود (محسن)
• نسبة عشوائية 85% للاستجابة (محسن)
• فلترة ذكية ومبسطة للكلمات
• معالجة سريعة ومحسنة
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot 𓆩⚝𓆪
      `);
    }

    // الحصول على ملف الردود
    const replyCommand = require('./replys.js');

    switch(action) {
      case "تشغيل":
      case "on":
      case "enable":
        replyCommand.config.Hide = false;
        black.reply(`✅ تم تشغيل نظام الردود التلقائية!

📋 إعدادات النظام المحسنة:
• الكولداون: 2 دقيقة (محسن للسرعة)
• نسبة الاستجابة: 85% (محسن)
• الفلترة الذكية: مفعلة ومبسطة

🎯 فئات الردود:
• ردود البوت "بلاك" - ساخرة ومتنوعة
• ردود المطور "سايم" - تجاهل ذكي
• ردود الحب - متنوعة ومرحة
• ردود دينية - إسلامية محترمة
• ردود الإهانات - دفاعية ذكية
• ردود مخصصة - عبارات خاصة
• ردود الطاغية - مزخرفة ومميزة

🔥 "بلاك من انا" (للمطور فقط) - رد خاص 🎩🪄`);
        break;

      case "إيقاف":
      case "off":
      case "disable":
        replyCommand.config.Hide = true;
        black.reply("❌ تم إيقاف نظام الردود التلقائية!");
        break;

      case "إعادة_ضبط":
      case "reset":
        replyCommand.lastReplyTime.clear();
        black.reply(`🔄 تم إعادة ضبط ذاكرة الكولداون!

✅ يمكن الآن للبوت الرد على جميع المستخدمين فوراً
🚀 النظام المحسن جاهز للعمل بأقصى سرعة!`);
        break;

      case "إحصائيات":
      case "stats":
        const totalUsers = replyCommand.lastReplyTime.size;
        const currentTime = Date.now();
        let usersInCooldown = 0;
        
        replyCommand.lastReplyTime.forEach((lastTime) => {
          if (currentTime - lastTime < 2 * 60 * 1000) {
            usersInCooldown++;
          }
        });

        black.reply(`📊 إحصائيات نظام الردود المحسن

━━━━━━━━━━━━━━━━━━━
👥 إجمالي المستخدمين: ${totalUsers}
⏰ في فترة الكولداون: ${usersInCooldown}
✅ يمكنهم تلقي ردود: ${totalUsers - usersInCooldown}

⚙️ إعدادات النظام المحسنة:
• حالة النظام: ${replyCommand.config.Hide ? "❌ معطل" : "✅ مفعل"}
• مدة الكولداون: 2 دقيقة (محسن)
• نسبة الاستجابة: 85% (محسن)
• معالجة مبسطة: ✅ نشطة

🎯 أداء النظام:
• سرعة الاستجابة: فورية
• دقة الفلترة: عالية
• استهلاك الذاكرة: منخفض

━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot Enhanced 𓆩⚝𓆪`);
        break;

      default:
        black.reply("❌ أمر غير صحيح! استخدم: تشغيل، إيقاف، إعادة_ضبط، أو إحصائيات");
    }
  }
};