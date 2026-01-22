module.exports = {
  config: {
    name: "كود",
    KJ: ["code", "js", "eval"],
    Auth: 2, // Admin only للأمان
    Owner: "سايم",
    Info: "تنفيذ كود JavaScript",
    Hide: false,
    Class: "إدارة",
    How: "*كود [كود_js]",
    Time: 0
  },

  onType: async function({ args, black, message }) {
    const { senderID } = message;
    
    // التحقق من صلاحيات المطورين للأمان
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const developerIDs = config.ADMINBOT || [];
    if (!developerIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر للإدارة المعتمدة فقط");
    }

    const code = args.join(" ");
    
    if (!code) {
      return black.reply("💻 أرسل الكود الذي تريد تنفيذه\nمثال: *كود console.log('مرحبا')");
    }

    try {
      // تنفيذ الكود بطريقة بسيطة وآمنة
      let result = eval(code);
      
      // تحويل النتيجة لنص
      if (typeof result === 'object') {
        result = JSON.stringify(result, null, 2);
      } else if (result === undefined) {
        result = 'undefined';
      }
      
      // تحديد الطول لتجنب الرسائل الطويلة
      const output = String(result).substring(0, 1500);
      
      black.reply(`💻 النتيجة:\n${output}`);

    } catch (error) {
      black.reply(`❌ خطأ: ${error.message}`);
    }
  }
};