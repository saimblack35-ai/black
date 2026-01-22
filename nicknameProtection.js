const fs = require('fs');
const path = require('path');

const PROTECTION_FILE = path.join(__dirname, '../database/protection_settings.json');

function loadProtectionData() {
  try {
    if (fs.existsSync(PROTECTION_FILE)) {
      const data = fs.readFileSync(PROTECTION_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading nickname protection data:', error);
  }
  return {};
}

module.exports = {
  config: {
    name: "nicknameProtection",
    eventType: ["log:user-nickname"],
    version: "1.0.0",
    author: "سايم",
    cooldowns: 0
  },

  onEvent: async function({ api, event }) {
    try {
      if (event.type !== "event" || event.logMessageType !== "log:user-nickname") return;

      const { threadID, logMessageData, author } = event;
      const { participantID, nickname } = logMessageData;
      const botID = api.getCurrentUserID();

      const protectionData = loadProtectionData();
      const protection = protectionData[threadID];

      if (!protection || !protection.enabled) return;
      if (author === botID) return;

      // التحقق من أن المغير ليس أدمن البوت
      const configPath = path.join(__dirname, '../config.json');
      if (fs.existsSync(configPath)) {
        const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
        const adminIDs = config.ADMINBOT || [];
        if (adminIDs.includes(author)) return;
      }

      if (nickname !== protection.nickname) {
        // تنفيذ التغيير فوراً دون تأخير
        api.changeNickname(protection.nickname, threadID, participantID, (err) => {
          if (err) {
            // محاولة ثانية سريعة في حال الفشل
            setTimeout(() => {
              api.changeNickname(protection.nickname, threadID, participantID, () => {});
            }, 500);
          }
        });
      }
    } catch (error) {
      console.error('Error in nickname protection event:', error);
    }
  }
};
