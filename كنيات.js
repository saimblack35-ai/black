const fs = require('fs');
const path = require('path');

module.exports = {
  config: {
    name: "كنيات",
    KJ: ["nicknames", "setall", "allnick"],
    Auth: 2,
    Owner: "سايم",
    Info: "وضع كنية لجميع أعضاء المجموعة",
    Hide: false,
    Class: "إدارة",
    How: "*كنيات [النص]",
    Time: 0
  },

  onType: async function({ args, black, message, api }) {
    const { threadID, senderID } = message;
    
    try {
      const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
      const adminIDs = config.ADMINBOT || [];
      
      // السماح للمرسل إذا كان مشرفاً في المجموعة أو أدمن في البوت
      let isGroupAdmin = false;
      try {
        const threadInfo = await api.getThreadInfo(threadID);
        isGroupAdmin = threadInfo.adminIDs.some(admin => admin.id === senderID);
      } catch (e) {
        console.error("Error checking group admin:", e);
      }

      if (!adminIDs.includes(senderID)) {
        return black.reply("❌ هذا الأمر مخصص لأدمن البوت فقط!");
      }

      if (!message.isGroup) {
        return black.reply("❌ هذا الأمر يعمل في المجموعات فقط!");
      }

      if (args.length === 0) {
        return black.reply(`❌ يرجى كتابة الكنية المطلوبة!

💡 الاستخدام:
• *كنيات [النص] - لوضع كنية لجميع الأعضاء
• مثال: *كنيات الأسطورة

📝 ملاحظة: سيتم تغيير كنية جميع أعضاء المجموعة`);
      }

      const nickname = args.join(" ");
      
      // حفظ الإعدادات لحماية الكنيات
      const protectionPath = path.join(__dirname, '../database/protection_settings.json');
      let protectionSettings = {};
      if (fs.existsSync(protectionPath)) {
        protectionSettings = JSON.parse(fs.readFileSync(protectionPath, 'utf8'));
      }
      
      if (args[0] === "وقف" || args[0] === "stop" || args[0] === "off") {
        delete protectionSettings[threadID];
        fs.writeFileSync(protectionPath, JSON.stringify(protectionSettings, null, 2));
        return black.reply("⛔ تم إيقاف حماية الكنيات");
      }

      protectionSettings[threadID] = {
        enabled: true,
        nickname: nickname
      };
      fs.writeFileSync(protectionPath, JSON.stringify(protectionSettings, null, 2));

      black.reply(`⏳ جاري جلب معلومات المجموعة...`);
      
      let threadInfo;
      try {
        threadInfo = await api.getThreadInfo(threadID);
      } catch (err) {
        return black.reply("❌ فشل في جلب معلومات المجموعة. تأكد من أن البوت لديه الصلاحيات اللازمة.");
      }
      
      if (!threadInfo || !threadInfo.participantIDs) {
        return black.reply("❌ لا يمكن الوصول لقائمة أعضاء المجموعة.");
      }
      
      const members = threadInfo.participantIDs;
      const currentNicknames = threadInfo.nicknames || {};
      
      const needsChange = members.filter(id => currentNicknames[id] !== nickname);
      
      if (needsChange.length === 0) {
        return black.reply("✅ جميع الأعضاء لديهم هذه الكنية بالفعل!");
      }

      black.reply(`🔄 جاري تغيير كنية ${needsChange.length} عضو...`);

      let successCount = 0;
      let failCount = 0;
      const BATCH_SIZE = 5;
      const DELAY_BETWEEN_BATCHES = 1000;

      for (let i = 0; i < needsChange.length; i += BATCH_SIZE) {
        const batch = needsChange.slice(i, i + BATCH_SIZE);
        
        const results = await Promise.allSettled(batch.map(async (memberID) => {
          try {
            await api.changeNickname(nickname, threadID, memberID);
            return true;
          } catch (e) {
            console.log(`Failed to change nickname for ${memberID}:`, e.message);
            return false;
          }
        }));
        
        results.forEach(result => {
          if (result.status === 'fulfilled' && result.value === true) {
            successCount++;
          } else {
            failCount++;
          }
        });
        
        if (i + BATCH_SIZE < needsChange.length) {
          await new Promise(r => setTimeout(r, DELAY_BETWEEN_BATCHES));
        }
      }
      
      let resultMessage = `✅ تم تغيير الكنيات بنجاح!
━━━━━━━━━━━━━━━━━━━
🏷️ الكنية: ${nickname}
✅ نجح: ${successCount}`;
      
      if (failCount > 0) {
        resultMessage += `\n❌ فشل: ${failCount}`;
      }
      
      resultMessage += `\n━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪`;
      
      black.reply(resultMessage);

    } catch (error) {
      console.error("خطأ في أمر كنيات:", error);
      black.reply(`❌ حدث خطأ: ${error.message || 'خطأ غير معروف'}`);
    }
  }
};
