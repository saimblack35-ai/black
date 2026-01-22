const fs = require('fs');
const axios = require('axios');
const path = require('path');

module.exports = {
  config: {
    name: "بانكاي",
    KJ: ["bankai", "kick"],
    Auth: 0,
    Owner: "سايم",
    Info: "طرد عضو من المجموعة",
    Hide: false,
    Class: "إدارة",
    How: "بانكاي [@منشن أو آيدي أو رابط]",
    Time: 0
  },

  onType: async function({ api, message, black, args }) {
    const { threadID, senderID, mentions } = message;

    // التحقق من أن الأمر في مجموعة
    if (!threadID) {
      return black.reply("❌ هذا الأمر يعمل في المجموعات فقط");
    }

    // تحميل قائمة أدمن البوت
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const botAdminIDs = config.ADMINBOT || [];

    // التحقق من صلاحيات المجموعة
    let threadInfo;
    try {
      threadInfo = await api.getThreadInfo(threadID);
      const isGroupAdmin = threadInfo.adminIDs && threadInfo.adminIDs.some(admin => admin.id === senderID);
      const isBotAdmin = botAdminIDs.includes(senderID);

      if (!isGroupAdmin && !isBotAdmin) {
        return black.reply("❌ لاتملك الصلاحية");
      }
    } catch (error) {
      console.log("خطأ في جلب معلومات المجموعة:", error.message);
      return black.reply("❌ فشل في التحقق من الصلاحيات");
    }

    // استخراج معرف المستخدم
    let targetUserID = null;

    // التحقق من المنشن أولاً
    if (mentions && Object.keys(mentions).length > 0) {
      targetUserID = Object.keys(mentions)[0];
    } 
    // إذا لم يكن هناك منشن، نحاول استخراج المعرف من النص
    else if (args && args.length > 0) {
      const input = args.join(' ');
      targetUserID = extractUserID(input);
    }

    if (!targetUserID) {
      return black.reply("❌ يرجى تحديد الشخص (منشن، آيدي، أو رابط)");
    }

    // التحقق من أن المستهدف ليس أدمن البوت
    if (botAdminIDs.includes(targetUserID)) {
      return black.reply("متمنيكش هذاك مانقدرولو ازرب");
    }

    // التحقق من أن البوت مشرف
    const botID = api.getCurrentUserID();
    const isBotGroupAdmin = threadInfo.adminIDs && threadInfo.adminIDs.some(admin => admin.id === botID);
    
    if (!isBotGroupAdmin) {
      return black.reply("❌ يجب أن يكون البوت مشرف في المجموعة");
    }

    // إرسال GIF قبل الطرد
    try {
      const gifPath = path.join(__dirname, '../../attached_assets/6fc3d5cfbc6c497215e3c56a19b9537c_1762961816094.gif');
      
      if (fs.existsSync(gifPath)) {
        const gifStream = fs.createReadStream(gifPath);
        await api.sendMessage({ 
          attachment: gifStream 
        }, threadID);
        
        // انتظار 2 ثانية للتأكد من إرسال الـ GIF قبل الطرد
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    } catch (error) {
      console.log("فشل في إرسال GIF:", error.message);
    }

    // طرد العضو بعد إرسال الـ GIF
    try {
      await api.removeUserFromGroup(targetUserID, threadID);
      
      // إرسال الرسالة بعد الطرد
      setTimeout(() => {
        api.sendMessage("براااا عزززززبييي", threadID);
      }, 1000);

      console.log(`✅ تم طرد العضو ${targetUserID} من المجموعة ${threadID}`);
    } catch (error) {
      console.log("فشل في طرد العضو:", error.message);
      black.reply("❌ فشل في طرد العضو. تأكد من صلاحيات البوت");
    }
  }
};

// دالة استخراج معرف المستخدم من النص/الرابط
function extractUserID(input) {
  // إذا كان معرف رقمي مباشرة
  if (/^\d+$/.test(input)) {
    return input;
  }

  // محاولة استخراج المعرف من رابط فيسبوك
  try {
    // نمط 1: profile.php?id=100087007586495
    const profileMatch = input.match(/(?:profile\.php\?id=|facebook\.com\/)(\d+)/);
    if (profileMatch && profileMatch[1]) {
      return profileMatch[1];
    }

    // نمط 2: facebook.com/100087007586495
    const directMatch = input.match(/facebook\.com\/(\d+)/);
    if (directMatch && directMatch[1]) {
      return directMatch[1];
    }

    // نمط 3: استخراج أي أرقام طويلة من الرابط
    const numberMatch = input.match(/\d{10,}/);
    if (numberMatch) {
      return numberMatch[0];
    }
  } catch (e) {
    console.log("خطأ في استخراج المعرف:", e.message);
  }

  return null;
}
