module.exports = {
  config: {
    name: "اسم_البوت",
    KJ: ["setname", "botname", "اسم"],
    Auth: 1, // Admin only
    Owner: "سايم",
    Info: "تغيير اسم البوت في المجموعة",
    Hide: false,
    Class: "إدارة",
    How: "*اسم_البوت",
    Time: 0
  },

  onType: async function({ args, black, message, api }) {
    const { threadID, senderID } = message;
    
    try {
      // التحقق من أن الرسالة في مجموعة
      if (!message.isGroup) {
        return black.reply("❌ هذا الأمر يعمل في المجموعات فقط!");
      }

      // التحقق من صلاحيات الأدمن أو المطور
      const fs = require('fs');
      const path = require('path');
      const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
      const adminIDs = config.ADMINBOT || [];
      const threadInfo = await api.getThreadInfo(threadID);
      const isAdmin = threadInfo.adminIDs.some(admin => admin.id === senderID);
      const isDeveloper = adminIDs.includes(senderID);
      
      if (!isAdmin && !isDeveloper) {
        return black.reply("❌ هذا الأمر للمطورين أو أدمن المجموعة فقط!");
      }

      // الكنية المطلوبة
      const botName = "𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪";
      
      // محاولة تغيير اسم البوت في المجموعة
      await api.changeNickname(botName, threadID, api.getCurrentUserID());
      
      // إرسال رسالة تأكيد
      black.reply(`✅ تم تغيير اسم البوت بنجاح!
━━━━━━━━━━━━━━━━━━━
🏷️ الاسم الجديد: ${botName}
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot 𓆩⚝𓆪`);

    } catch (error) {
      console.error("خطأ في تغيير اسم البوت:", error);
      black.reply(`❌ حدث خطأ أثناء تغيير الاسم\n\n💡 السبب: ${error.message || 'خطأ غير معروف'}`);
    }
  }
};