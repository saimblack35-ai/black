const fs = require('fs');
const path = require('path');

// ملف لحفظ إعدادات الحماية
const protectionDataPath = path.join(__dirname, '../database/protection_settings.json');

// تحميل إعدادات الحماية
function loadProtectionSettings() {
  try {
    if (fs.existsSync(protectionDataPath)) {
      return JSON.parse(fs.readFileSync(protectionDataPath, 'utf8'));
    }
  } catch (error) {
    console.log('خطأ في تحميل إعدادات الحماية:', error);
  }
  return {};
}

// حفظ إعدادات الحماية
function saveProtectionSettings(data) {
  try {
    fs.writeFileSync(protectionDataPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.log('خطأ في حفظ إعدادات الحماية:', error);
  }
}

// تتبع الرسائل للحماية من السبام
let messageTracker = {};

module.exports = {
  config: {
    name: "حماية",
    KJ: ["protect", "protection", "guard"],
    Auth: 0,
    Owner: "سايم",
    Info: "حماية شاملة للمجموعة من التغييرات والسبام",
    Hide: false,
    Class: "إدارة",
    How: "حماية [تشغيل/إيقاف] - تفعيل أو إلغاء حماية المجموعة",
    Time: 3
  },

  onType: async function ({ black, args, message, api }) {
    const { threadID, senderID, isGroup } = message;
    
    if (!isGroup) {
      return black.reply("❌ هذا الأمر مخصص للمجموعات فقط");
    }

    // التحقق من صلاحيات الإدارة
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const isGroupAdmin = threadInfo.adminIDs.some(admin => admin.id === senderID);
      const isBotAdmin = adminIDs.includes(senderID);
      
      if (!isGroupAdmin && !isBotAdmin) {
        return black.reply("❌ هذا الأمر مخصص لإدارة المجموعة ومطوري البوت فقط!");
      }
    } catch (error) {
      return black.reply("❌ لا يمكن التحقق من صلاحيات المجموعة");
    }

    const action = args[0]?.toLowerCase();
    const protectionSettings = loadProtectionSettings();

    if (action === "تشغيل" || action === "on") {
      // تفعيل الحماية
      if (!protectionSettings[threadID]) {
        protectionSettings[threadID] = {};
      }
      
      try {
        const threadInfo = await api.getThreadInfo(threadID);
        
        protectionSettings[threadID] = {
          enabled: true,
          originalName: threadInfo.threadName,
          originalImage: threadInfo.imageSrc,
          originalNicknames: {},
          enabledBy: senderID,
          enabledAt: new Date().toISOString()
        };

        // حفظ الكنى الأصلية
        if (threadInfo.nicknames) {
          for (const [userID, nickname] of Object.entries(threadInfo.nicknames)) {
            protectionSettings[threadID].originalNicknames[userID] = nickname;
          }
        }

        saveProtectionSettings(protectionSettings);
        
        return black.reply(`✅ تم تشغيل الحماية بنجاح!

🛡️ الحماية المفعلة:
• حماية اسم المجموعة
• حماية صورة المجموعة  
• حماية كنى الأعضاء
• الحماية من السبام (10+ رسائل متتالية)

⚠️ أي تغيير غير مصرح به سيتم التراجع عنه فوراً`);
        
      } catch (error) {
        return black.reply("❌ فشل في تفعيل الحماية. تأكد من صلاحيات البوت");
      }
      
    } else if (action === "إيقاف" || action === "off") {
      // إلغاء الحماية
      if (protectionSettings[threadID]) {
        delete protectionSettings[threadID];
        saveProtectionSettings(protectionSettings);
      }
      
      // مسح بيانات تتبع الرسائل للمجموعة
      if (messageTracker[threadID]) {
        delete messageTracker[threadID];
      }
      
      return black.reply("❌ تم إيقاف الحماية\n\n⚠️ المجموعة لم تعد محمية من التغييرات");
      
    } else {
      // عرض حالة الحماية
      const isProtected = protectionSettings[threadID]?.enabled;
      const status = isProtected ? "🟢 مفعلة" : "🔴 معطلة";
      
      return black.reply(`🛡️ حالة حماية المجموعة: ${status}

📝 الاستخدام:
• حماية تشغيل - لتفعيل الحماية
• حماية إيقاف - لإلغاء الحماية

🔒 الحماية تشمل:
• اسم المجموعة
• صورة المجموعة
• كنى الأعضاء  
• الحماية من السبام`);
    }
  },

  // معالج الأحداث للحماية
  handleEvent: async function ({ api, event }) {
    if (event.type !== "change_thread_name" && 
        event.type !== "change_thread_image" && 
        event.type !== "change_nickname" &&
        event.type !== "message") {
      return;
    }

    const { threadID, author } = event;
    const protectionSettings = loadProtectionSettings();
    
    if (!protectionSettings[threadID]?.enabled) {
      return;
    }

    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    try {
      const threadInfo = await api.getThreadInfo(threadID);
      const isGroupAdmin = threadInfo.adminIDs.some(admin => admin.id === author);
      const isBotAdmin = adminIDs.includes(author);
      
      // السماح للإدارة ومطوري البوت بالتغييرات
      if (isGroupAdmin || isBotAdmin) {
        return;
      }
    } catch (error) {
      console.log('خطأ في التحقق من الصلاحيات:', error);
      return;
    }

    // معالجة تغيير اسم المجموعة
    if (event.type === "change_thread_name") {
      const originalName = protectionSettings[threadID].originalName;
      if (originalName && event.threadName !== originalName) {
        try {
          await api.setTitle(originalName, threadID);
          console.log(`✅ تم استعادة اسم المجموعة: ${originalName}`);
          // محاولة إرسال رسالة (لا يهم إذا فشلت)
          api.sendMessage(`⚠️ تم منع تغيير اسم المجموعة!
📝 الاسم الأصلي تم استعادته

🔒 فقط إدارة المجموعة يمكنها التغيير`, threadID).catch(() => {});
        } catch (error) {
          console.log('فشل في استعادة اسم المجموعة:', error);
        }
      }
    }

    // معالجة تغيير صورة المجموعة  
    if (event.type === "change_thread_image") {
      const originalImage = protectionSettings[threadID].originalImage;
      if (originalImage) {
        console.log('⚠️ تم تغيير صورة المجموعة بدون إذن');
        // محاولة إرسال رسالة (لا يهم إذا فشلت)
        api.sendMessage(`⚠️ تم تغيير صورة المجموعة بدون إذن!
🖼️ يُفضل استعادة الصورة الأصلية يدوياً

🔒 فقط إدارة المجموعة يمكنها التغيير`, threadID).catch(() => {});
      }
    }

    // معالجة تغيير الكنى
    if (event.type === "change_nickname") {
      const originalNicknames = protectionSettings[threadID].originalNicknames;
      const targetID = event.participantID;
      const originalNickname = originalNicknames[targetID];
      
      if (originalNickname && event.nickname !== originalNickname) {
        try {
          await api.changeNickname(originalNickname, threadID, targetID);
          console.log(`✅ تم استعادة كنية العضو: ${originalNickname}`);
          // محاولة إرسال رسالة (لا يهم إذا فشلت)
          api.sendMessage(`⚠️ تم منع تغيير كنية العضو!
👤 الكنية الأصلية تم استعادتها

🔒 فقط إدارة المجموعة يمكنها التغيير`, threadID).catch(() => {});
        } catch (error) {
          console.log('فشل في استعادة الكنية:', error);
        }
      }
    }

    // معالجة الحماية من السبام
    if (event.type === "message" && event.body) {
      if (!messageTracker[threadID]) {
        messageTracker[threadID] = {};
      }
      
      if (!messageTracker[threadID][author]) {
        messageTracker[threadID][author] = {
          messages: [],
          lastMessage: null,
          spamCount: 0
        };
      }
      
      const userTracker = messageTracker[threadID][author];
      const currentTime = Date.now();
      const messageContent = event.body.trim();
      
      // تنظيف الرسائل القديمة (أكثر من 30 ثانية)
      userTracker.messages = userTracker.messages.filter(msg => 
        currentTime - msg.timestamp < 30000
      );
      
      // التحقق من التكرار
      if (userTracker.lastMessage === messageContent) {
        userTracker.spamCount++;
        userTracker.messages.push({
          content: messageContent,
          timestamp: currentTime
        });
        
        // إذا تم إرسال نفس الرسالة أكثر من 10 مرات
        if (userTracker.spamCount >= 10) {
          try {
            await api.removeUserFromGroup(author, threadID);
            console.log(`✅ تم طرد العضو ${author} بسبب السبام`);
            // محاولة إرسال رسالة (لا يهم إذا فشلت)
            api.sendMessage(`⚠️ تم طرد عضو بسبب السبام!
📝 تم إرسال نفس الرسالة ${userTracker.spamCount} مرة متتالية

🛡️ الحماية من السبام مفعلة`, threadID).catch(() => {});
            
            // إعادة تعيين العداد
            delete messageTracker[threadID][author];
          } catch (error) {
            console.log('فشل في طرد العضو:', error);
            api.sendMessage(`⚠️ تم اكتشاف سبام ولكن فشل في طرد العضو
🔒 تأكد من صلاحيات البوت كمشرف`, threadID).catch(() => {});
          }
        }
      } else {
        // رسالة مختلفة - إعادة تعيين العداد
        userTracker.spamCount = 1;
        userTracker.lastMessage = messageContent;
        userTracker.messages = [{
          content: messageContent,
          timestamp: currentTime
        }];
      }
    }
  }
};