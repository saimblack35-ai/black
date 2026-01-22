module.exports = {
  config: {
    name: "حذف",
    KJ: ["reset", "حذف", "مسح_كنيات", "resetnames"],
    Auth: 2, // للمطور فقط
    Owner: "سايم",
    Info: "حذف جميع الكنيات في المجموعة",
    Hide: false,
    Class: "مطور",
    How: "حذف لحذف جميع الكنيات",
    Time: 0
  },

  onType: async function({ api, message, black }) {
    const { threadID, senderID } = message;

    try {
      console.log(`🗑️ بدء حذف جميع الكنيات في المجموعة ${threadID}`);

      // التحقق من صلاحيات البوت في المجموعة
      let threadInfo;
      try {
        threadInfo = await api.getThreadInfo(threadID);
        const botID = api.getCurrentUserID();
        const isAdmin = threadInfo.adminIDs && threadInfo.adminIDs.some(admin => admin.id === botID);
        
        if (!isAdmin) {
          return black.reply("❌ يجب أن يكون البوت مشرف في المجموعة لحذف الكنيات");
        }

        console.log(`✅ البوت مشرف في المجموعة ${threadInfo.threadName}`);
      } catch (error) {
        console.log("خطأ في جلب معلومات المجموعة:", error.message);
        return black.reply("❌ فشل في التحقق من صلاحيات المجموعة");
      }

      const participants = threadInfo.participantIDs;
      console.log(`👥 عدد الأعضاء في المجموعة: ${participants.length}`);

      // رسالة البداية مع إيموجيات
      const emojis = ['💻', '🪄🎩👍🏻🎩🪄', '♠🐉'];
      const randomEmoji = emojis[Math.floor(Math.random() * emojis.length)];
      
      // إرسال رسالة البداية (لا يهم إذا فشلت)
      black.reply(`${randomEmoji} جاري حذف جميع الكنيات في المجموعة...
      
👥 عدد الأعضاء: ${participants.length}
⚡ تم تحسين السرعة للحذف السريع...`).catch(() => {});

      let successCount = 0;
      let failedCount = 0;

      // معالجة متوازية سريعة - 10 أعضاء في نفس الوقت
      const batchSize = 10;
      const batches = [];
      
      for (let i = 0; i < participants.length; i += batchSize) {
        batches.push(participants.slice(i, i + batchSize));
      }

      for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
        const batch = batches[batchIndex];
        
        const results = await Promise.all(batch.map(async (participantID) => {
          try {
            await api.changeNickname("", threadID, participantID);
            return true;
          } catch (error) {
            return false;
          }
        }));
        
        results.forEach(success => success ? successCount++ : failedCount++);

        // انتظار 100ms فقط بين المجموعات
        if (batchIndex < batches.length - 1) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }

      // النتيجة النهائية
      black.reply(`✅ تم حذف الكنيات!
👥 الأعضاء: ${participants.length} | ✅ نجح: ${successCount} | ❌ فشل: ${failedCount}`).catch(() => {});

    } catch (error) {
      console.error("خطأ عام في أمر حذف الكنيات:", error);
      black.reply("❌ حدث خطأ في تنفيذ الأمر. حاول مرة أخرى لاحقاً.");
    }
  }
};