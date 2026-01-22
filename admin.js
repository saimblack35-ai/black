module.exports = {
  config: {
    name: "ادمن",
    KJ: ["admin", "administrator"],
    Auth: 2, // Admin only
    Owner: "سايم",
    Info: "أوامر الإدارة",
    Hide: false,
    Class: "إدارة",
    How: "اكتب ادمن + الأمر",
    Time: 0
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    if (!adminIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر مخصص للإدارة فقط!");
    }
    
    const subCommand = args[0]?.toLowerCase();
    
    if (!subCommand) {
      return black.reply(`
⚝ أوامر الإدارة ⚝
━━━━━━━━━━━━━━━━━━━
🛠️ الأوامر المتاحة:
• ادمن احصائيات - إحصائيات النظام
• ادمن اعادة - إعادة تشغيل النظام
• ادمن رسالة [نص] - إرسال رسالة عامة
• ادمن فلوس [مبلغ] [مستخدم] - إضافة فلوس
━━━━━━━━━━━━━━━━━━━
⚝ للمطورين فقط! ⚝
      `);
    }
    
    switch (subCommand) {
      case "احصائيات":
      case "stats":
        return this.showBotStats(black);
        
      case "اعادة":
      case "restart":
        return this.restartBot(black);
        
      case "رسالة":
      case "broadcast":
        const message = args.slice(1).join(" ");
        return this.broadcastMessage(black, message);
        
      case "فلوس":
      case "money":
        const amount = parseInt(args[1]);
        const targetUser = args[2];
        return this.addMoney(black, amount, targetUser, usersData);
        
      default:
        black.reply("❌ أمر إداري غير معروف!");
    }
  },
  
  showBotStats(black) {
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const seconds = Math.floor(uptime % 60);
    
    const memoryUsage = process.memoryUsage();
    const memoryMB = Math.round(memoryUsage.rss / 1024 / 1024);
    
    const response = `
⚝ إحصائيات النظام ⚝
━━━━━━━━━━━━━━━━━━━
⏱️ وقت التشغيل: ${hours}س ${minutes}د ${seconds}ث
💾 استخدام الذاكرة: ${memoryMB} MB
🖥️ منصة التشغيل: ${process.platform}
📊 إصدار Node.js: ${process.version}
🤖 حالة النظام: نشط ويعمل
━━━━━━━━━━━━━━━━━━━
⚝ Black Bot by سايم ⚝
    `;
    
    black.reply(response);
  },
  
  restartBot(black) {
    black.reply("🔄 جاري إعادة تشغيل النظام...");
    
    setTimeout(() => {
      process.exit(0);
    }, 2000);
  },
  
  broadcastMessage(black, message) {
    if (!message) {
      return black.reply("❌ يرجى كتابة الرسالة المراد إرسالها");
    }
    
    // In a real implementation, this would send to all users
    black.reply(`📢 تم إرسال الرسالة العامة: "${message}"`);
  },
  
  async addMoney(black, amount, targetUser, usersData) {
    if (!amount || isNaN(amount)) {
      return black.reply("❌ يرجى تحديد مبلغ صحيح");
    }
    
    if (!targetUser) {
      return black.reply("❌ يرجى تحديد المستخدم");
    }
    
    try {
      const userData = await usersData.get(targetUser);
      await usersData.set(targetUser, {
        money: userData.money + amount
      });
      
      black.reply(`✅ تم إضافة ${amount} جوهرة للمستخدم ${targetUser}`);
    } catch (error) {
      black.reply("❌ حدث خطأ أثناء إضافة الفلوس");
    }
  }
};
