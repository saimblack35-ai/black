const fs = require('fs');
const path = require('path');

module.exports = {
  config: {
    name: "adc",
    KJ: ["read", "file", "ملف"],
    Auth: 2, // Admin only للأمان
    Owner: "سايم",
    Info: "قراءة محتوى ملف وإرساله",
    Hide: false,
    Class: "إدارة",
    How: "*adc [اسم_الملف]",
    Time: 0
  },

  onType: async function({ args, black, message }) {
    const { senderID } = message;
    
    // التحقق من صلاحيات الأدمن للأمان
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    if (!adminIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر للإدارة فقط");
    }

    const fileName = args[0];
    
    if (!fileName) {
      return black.reply(`📁 أمر قراءة الملفات
━━━━━━━━━━━━━━━━━━━
📝 الاستخدام: *adc [اسم_الملف]

💡 أمثلة:
• *adc config.json
• *adc package.json  
• *adc main.js
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot 𓆩⚝𓆪`);
    }

    try {
      // مسارات محتملة للبحث عن الملف
      const searchPaths = [
        path.join(__dirname, '..', fileName), // نفس مجلد البوت
        path.join(__dirname, '..', '..', fileName), // مجلد server
        path.join(__dirname, '..', '..', '..', fileName), // الجذر
        path.join(__dirname, fileName), // مجلد commands
        fileName // المسار المباشر
      ];

      let fileContent = '';
      let foundPath = '';

      // البحث عن الملف في المسارات المختلفة
      for (const searchPath of searchPaths) {
        try {
          if (fs.existsSync(searchPath)) {
            fileContent = fs.readFileSync(searchPath, 'utf8');
            foundPath = searchPath;
            break;
          }
        } catch (error) {
          continue; // متابعة البحث
        }
      }

      if (!fileContent) {
        return black.reply(`❌ لم يتم العثور على الملف: ${fileName}
━━━━━━━━━━━━━━━━━━━
💡 تأكد من:
• اسم الملف صحيح
• الملف موجود في مجلد البوت
• لديك صلاحية قراءة الملف
━━━━━━━━━━━━━━━━━━━`);
      }

      // تحديد طول المحتوى لتجنب الرسائل الطويلة جداً
      const maxLength = 3000;
      let content = fileContent;
      let truncated = false;

      if (content.length > maxLength) {
        content = content.substring(0, maxLength);
        truncated = true;
      }

      // إرسال محتوى الملف
      let response = `📁 محتوى الملف: ${fileName}
━━━━━━━━━━━━━━━━━━━
${content}
━━━━━━━━━━━━━━━━━━━`;

      if (truncated) {
        response += `\n⚠️ تم اقتطاع المحتوى (الحد الأقصى: ${maxLength} حرف)`;
      }

      response += `\n📍 المسار: ${foundPath}`;

      black.reply(response);

    } catch (error) {
      console.error("❌ خطأ في قراءة الملف:", error);
      
      black.reply(`❌ خطأ في قراءة الملف: ${fileName}
━━━━━━━━━━━━━━━━━━━
السبب: ${error.message}
━━━━━━━━━━━━━━━━━━━
💡 تأكد من صلاحيات الوصول للملف`);
    }
  }
};