const fs = require('fs');
const path = require('path');

// ملف لحفظ إعدادات حماية الشيطان
const devilProtectionPath = path.join(__dirname, '../database/devil_protection.json');

// تحميل إعدادات حماية الشيطان
function loadDevilProtection() {
  try {
    if (fs.existsSync(devilProtectionPath)) {
      return JSON.parse(fs.readFileSync(devilProtectionPath, 'utf8'));
    }
  } catch (error) {
    console.log('خطأ في تحميل إعدادات حماية الشيطان:', error);
  }
  return {};
}

// حفظ إعدادات حماية الشيطان
function saveDevilProtection(data) {
  try {
    fs.writeFileSync(devilProtectionPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.log('خطأ في حفظ إعدادات حماية الشيطان:', error);
  }
}

module.exports = {
  config: {
    name: "إيقاف",
    KJ: ["stop", "ايقاف", "توقف"],
    Auth: 2, // للمطورين فقط
    Owner: "سايم",
    Info: "إيقاف جحيم الشيطان",
    Hide: false,
    Class: "مطور",
    How: "إيقاف",
    Time: 0
  },

  onType: async function({ api, message, black }) {
    const { threadID } = message;

    try {
      let stopped = false;
      
      // إيقاف الـ interval إذا كان موجود
      if (global.blackSpam && global.blackSpam[threadID]) {
        clearInterval(global.blackSpam[threadID]);
        delete global.blackSpam[threadID];
        stopped = true;
      }
      
      // إيقاف تغيير الأسماء المستعارة
      if (global.nicknameChange && global.nicknameChange[threadID]) {
        clearInterval(global.nicknameChange[threadID]);
        delete global.nicknameChange[threadID];
        stopped = true;
      }
      
      // إيقاف التفاعل التلقائي
      if (global.devilReactions && global.devilReactions.has(threadID)) {
        global.devilReactions.delete(threadID);
        stopped = true;
      }
      
      // إزالة حماية الشيطان
      const devilProtection = loadDevilProtection();
      if (devilProtection[threadID]) {
        delete devilProtection[threadID];
        saveDevilProtection(devilProtection);
        console.log(`🛑 تم إزالة حماية الشيطان للمجموعة ${threadID}`);
        stopped = true;
      }
      
      // تنظيف ذاكرة اسم الشيطان
      if (global.devilGroupName && global.devilGroupName[threadID]) {
        delete global.devilGroupName[threadID];
        console.log(`🧹 تم تنظيف ذاكرة اسم الشيطان`);
      }
      
      // استعادة معلومات المجموعة الأصلية
      if (global.originalGroupInfo && global.originalGroupInfo[threadID]) {
        try {
          const originalInfo = global.originalGroupInfo[threadID];
          
          // استعادة اسم المجموعة الأصلي
          if (originalInfo.title) {
            await api.setTitle(originalInfo.title, threadID);
          }
          
          // استعادة الكنيات الأصلية
          if (originalInfo.nicknames) {
            for (const [userID, nickname] of Object.entries(originalInfo.nicknames)) {
              try {
                await api.changeNickname(nickname, threadID, userID);
                await new Promise(resolve => setTimeout(resolve, 300)); // تأخير صغير
              } catch (e) {
                console.log(`فشل استعادة كنية المستخدم ${userID}`);
              }
            }
          }
          
          // حذف معلومات المجموعة المحفوظة
          delete global.originalGroupInfo[threadID];
          stopped = true;
          
        } catch (error) {
          console.log("فشل في استعادة معلومات المجموعة:", error);
        }
      }
      
      if (stopped) {
        black.reply(" تم رجعت كل شيء كيما كان 👍");
        console.log(`🛑 تم إيقاف جحيم الشيطان وإعادة تعيين المجموعة ${threadID}`);
      } else {
        black.reply("❌ لا يوجد جحيم شيطان نشط في هذه المجموعة\n\n💡 استخدم أمر 'شيطان' أولاً لتفعيل الفوضى");
      }

    } catch (error) {
      console.error("خطأ في إيقاف الجحيم:", error);
      black.reply("❌ حدث خطأ في إيقاف الجحيم");
    }
  }
};