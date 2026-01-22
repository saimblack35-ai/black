const fs = require("fs");
const axios = require("axios");
const path = require("path");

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
    name: "شيطان",
    KJ: ["devil", "شيطان"],
    Auth: 3,
    Owner: "سايم كون",
    Info: "تفعيل نمط الشيطان - مقتصر على المطور فقط",
    Hide: false,
    Class: "المطور",
    How: "شيطان لتفعيل الفوضى (للمطور فقط)",
    Time: 0,
    version: "1.2.1",
    shortDescription: "نمط فوضوي مرعب للمجموعة - محصور بالمطور فقط"
  },

  onType: async function({ api, message, black }) {
    const { threadID, messageID, senderID } = message;

    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const developerIDs = config.ADMINBOT || [];
    
    if (!developerIDs.includes(senderID)) {
      return black.reply("❌ لاتملك الصلاحية");
    }

    black.reply("اسم الفرخ؟");
    
    if (!global.waitingForEnemy) global.waitingForEnemy = {};
    global.waitingForEnemy[`${threadID}_${senderID}`] = {
      threadID: threadID,
      senderID: senderID,
      timestamp: Date.now()
    };
  },

  // معالج تنفيذ أمر الشيطان بعد إدخال اسم العدو
  executeSatanMode: async function({ api, message, black, enemyName }) {
    const { threadID, senderID } = message;

    try {
      console.log(`🔥 بدء تشغيل أمر الشيطان في المجموعة ${threadID} مع العدو: ${enemyName}`);
      
      const text = `ِٕ🂡 𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪  🂡        
‹آلَوٌضـًٌٍّ̨̥̬̩ـ؏ آلَآسـًٌٍّ̨̥̬̩ـوٌ قـًٌٍّ̨̥̬̩ـﯾدٍ آلَتـًٌٍّ̨̥̬̩ـشـًٌٍّ̨̥̬̩ـغيل›
◜                   😈☠️                ◝`;

      // حفظ معلومات المجموعة الأصلية قبل التغيير
      if (!global.originalGroupInfo) global.originalGroupInfo = {};
      
      try {
        const info = await api.getThreadInfo(threadID);
        global.originalGroupInfo[threadID] = {
          title: info.threadName,
          nicknames: {}
        };
        
        info.userInfo.forEach(user => {
          if (user.nickname) {
            global.originalGroupInfo[threadID].nicknames[user.id] = user.nickname;
          }
        });
        console.log(`💾 تم حفظ معلومات المجموعة الأصلية: ${info.threadName}`);
      } catch (error) {
        console.log("فشل في حفظ معلومات المجموعة:", error);
      }

      let messageSent = false;
      try {
        const response = await axios.get("https://c.top4top.io/p_350483grh3.gif", { 
          responseType: "stream",
          timeout: 15000
        });
        
        await api.sendMessage({ 
          body: text, 
          attachment: response.data 
        }, threadID);
        
        messageSent = true;
        console.log(`📤 تم إرسال رسالة الشيطان بنجاح مع GIF`);
        
      } catch (error) {
        console.log(`❌ فشل تحميل الـ GIF: ${error.message}`);
        
        if (!messageSent) {
          await api.sendMessage(text, threadID);
          console.log(`📤 تم إرسال رسالة الشيطان (نص فقط)`);
        }
      }

      const devilGroupName = `👨‍✈️🐲 الجنرال🔥🇪🇸سايم️🐲يبول بڪسم🙇‍♀️🍑${enemyName} 🤰🥒`;
      
      try {
        await api.setTitle(devilGroupName, threadID);
        console.log(`✅ تم تغيير اسم المجموعة إلى: ${devilGroupName}`);
      } catch (error) {
        console.log("❌ فشل في تغيير اسم المجموعة:", error);
      }

      if (!global.devilGroupName) global.devilGroupName = {};
      global.devilGroupName[threadID] = devilGroupName;
      
      // حفظ حماية اسم المجموعة في ملف
      const devilProtection = loadDevilProtection();
      devilProtection[threadID] = {
        enabled: true,
        devilGroupName: devilGroupName,
        enemyName: enemyName,
        enabledBy: senderID,
        enabledAt: new Date().toISOString()
      };
      saveDevilProtection(devilProtection);
      console.log(`✅ تم تفعيل حماية اسم المجموعة للشيطان`);

      const reactEmojis = ["🍌", "🍑", "🥵", "☠️", "🔥", "🤢", "💩", "👻", "🐉", "🖤", "♠", "👿", "😈", "🤮", "💀", "🍆"];

      if (!global.blackSpam) global.blackSpam = {};

      if (global.blackSpam[threadID]) {
        clearInterval(global.blackSpam[threadID]);
      }
      
      if (!global.nicknameChange) global.nicknameChange = {};
      if (global.nicknameChange[threadID]) {
        clearInterval(global.nicknameChange[threadID]);
      }

      const spamText = `/silent 𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎

ᕕ  𝑻‌𝑯‌𝑬‌  ♲︎︎︎𝑻𝒀𝑹𝑨𝑵𝑻 ᕗ

🐦‍⬛—‌‌‌  ✞﹉ 𝑳𝑶𝑹𝑫 - 𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪 ﹉🐦‍⬛—‌‌‌‌✞`;

      let participants = [];
      try {
        const threadInfo = await api.getThreadInfo(threadID);
        participants = threadInfo.participantIDs;
        console.log(`👥 تم الحصول على ${participants.length} عضو في المجموعة`);
      } catch (error) {
        console.log("فشل في الحصول على قائمة الأعضاء:", error.message);
      }

      global.blackSpam[threadID] = setInterval(async () => {
        try {
          await api.sendMessage({
            body: spamText
          }, threadID);
        } catch (error) {
          console.log("فشل في إرسال الرسالة:", error.message);
        }
      }, 8000);

      console.log(`🔥 تم تفعيل جحيم الشيطان في المجموعة ${threadID}`);
      console.log(`📩 السبام نشط برسائل صامتة (بدون منشن)`);

    } catch (error) {
      console.error("خطأ في أمر الشيطان:", error);
      black.reply("❌ حدث خطأ في تفعيل الجحيم");
    }
  },

  // معالج الأحداث لحماية اسم المجموعة
  handleEvent: async function ({ api, event }) {
    if (event.type !== "change_thread_name") {
      return;
    }

    const { threadID, author } = event;
    const devilProtection = loadDevilProtection();
    
    if (!devilProtection[threadID]?.enabled) {
      return;
    }

    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const developerIDs = config.ADMINBOT || [];
    
    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const isGroupAdmin = threadInfo.adminIDs.some(admin => admin.id === author);
      const isDeveloper = developerIDs.includes(author);
      
      // السماح للإدارة والمطورين بالتغييرات
      if (isGroupAdmin || isDeveloper) {
        return;
      }
    } catch (error) {
      console.log('خطأ في التحقق من الصلاحيات:', error);
      return;
    }

    // معالجة تغيير اسم المجموعة
    const devilGroupName = devilProtection[threadID].devilGroupName;
    if (devilGroupName && event.threadName !== devilGroupName) {
      try {
        await api.setTitle(devilGroupName, threadID);
        console.log(`🔥 تم استعادة اسم المجموعة الشيطاني تلقائياً`);
      } catch (error) {
        console.log('فشل في استعادة اسم المجموعة:', error);
      }
    }
  }
};
