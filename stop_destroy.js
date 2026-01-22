module.exports = {
  config: {
    name: "اوقف_تدمير",
    KJ: ["stop_destroy", "اوقف_تدمير", "ايقاف_التدمير"],
    Auth: 3, // للمطور المحدد فقط
    Owner: "سايم",
    Info: "إيقاف أمر التدمير النهائي",
    Hide: false,
    Class: "تدمير",
    How: "*اوقف_تدمير - للإدارة فقط",
    Time: 0
  },

  onType: async function({ api, message, args, black }) {
    const { senderID, threadID } = message;
    
    // تم تعطيل أوامر التدمير مؤقتاً
    return black.reply("🚫 تم تعطيل أوامر التدمير مؤقتاً\n\n⚠️ جميع أوامر التدمير غير متاحة حالياً\n🔒 للأمان والحماية");

    try {
      let stoppedTargets = 0;
      
      // إيقاف جميع عمليات التدمير النشطة
      if (global.destructionTargets && Object.keys(global.destructionTargets).length > 0) {
        const targets = Object.keys(global.destructionTargets);
        
        for (const targetID of targets) {
          clearInterval(global.destructionTargets[targetID]);
          delete global.destructionTargets[targetID];
          stoppedTargets++;
          console.log(`🛑 تم إيقاف التدمير للهدف: ${targetID}`);
        }
        
        black.reply(`✅ تم إيقاف التدمير بنجاح!

🛑 عدد الأهداف المتوقفة: ${stoppedTargets}
💀 جميع عمليات التدمير تم إيقافها
🕊️ الهدوء عاد... مؤقتاً

⚠️ يمكنك بدء تدمير جديد بـ *تدمير [معرف]`);

        console.log(`🛑 تم إيقاف جميع عمليات التدمير (${stoppedTargets} أهداف) بواسطة ${senderID}`);
        
      } else {
        black.reply(`❌ لا توجد عمليات تدمير نشطة حالياً

💡 لبدء التدمير استخدم:
*تدمير [معرف_الضحية]`);
      }

    } catch (error) {
      console.error("خطأ في إيقاف التدمير:", error);
      black.reply("❌ حدث خطأ في إيقاف التدمير");
    }
  }
};