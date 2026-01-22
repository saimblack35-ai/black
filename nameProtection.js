const fs = require('fs');
const path = require('path');

const PROTECTION_FILE = path.join(__dirname, '../database/group_name_protection.json');

function loadProtectionData() {
  try {
    if (fs.existsSync(PROTECTION_FILE)) {
      const data = fs.readFileSync(PROTECTION_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('خطأ في قراءة بيانات حماية الأسماء:', error);
  }
  return {};
}

function saveProtectionData(data) {
  try {
    fs.writeFileSync(PROTECTION_FILE, JSON.stringify(data, null, 2), 'utf8');
    return true;
  } catch (error) {
    console.error('خطأ في حفظ بيانات حماية الأسماء:', error);
    return false;
  }
}

module.exports = {
  config: {
    name: "nameProtection",
    eventType: ["log:thread-name"],
    version: "1.0.0",
    author: "سايم",
    cooldowns: 0
  },

  onEvent: async function({ api, event }) {
    try {
      if (event.type !== "event" || event.logMessageType !== "log:thread-name") return;

      const threadID = event.threadID;
      const changerID = event.author;
      const newName = event.logMessageData?.name;

      if (!threadID || !changerID) return;

      const botID = api.getCurrentUserID();

      const protectionData = loadProtectionData();
      let protection = protectionData[threadID];

      // التحقق من وجود حماية عبر أمر "تكرار" في ملف hitler.js
      const repeatDataPath = path.join(__dirname, "../database/hitler.js");
      if (fs.existsSync(repeatDataPath)) {
        try {
          delete require.cache[require.resolve(repeatDataPath)];
          const repeatData = require(repeatDataPath);
          if (repeatData.repeat && repeatData.repeat[threadID]) {
            protection = {
              enabled: true,
              protectedName: repeatData.repeat[threadID]
            };
          }
        } catch (e) {}
      }

      if (!protection || !protection.enabled) {
        return;
      }

      if (changerID === botID) {
        return;
      }

      // السماح بتغيير الاسم إذا كان المغير هو أدمن البوت
      const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
      const adminIDs = config.ADMINBOT || [];
      
      if (adminIDs.includes(changerID)) {
        protectionData[threadID] = {
          ...protection,
          protectedName: newName,
          attemptCount: 0
        };
        
        saveProtectionData(protectionData);
        return;
      }

      // استعادة الاسم صامتاً
      api.setTitle(protection.protectedName, threadID, (err) => {
        if (err) {
          // محاولة ثانية بتأخير بسيط إذا فشلت الأولى
          setTimeout(() => {
            api.setTitle(protection.protectedName, threadID, () => {});
          }, 1500);
        }
      });

    } catch (error) {
      console.error('خطأ في معالجة حدث حماية الاسم:', error);
    }
  }
};
