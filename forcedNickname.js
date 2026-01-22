const fs = require('fs');
const path = require('path');

module.exports = {
  config: {
    name: "forcedNickname",
    eventType: ["log:user-nickname", "log:subscribe", "log:thread-name"], // Added log:thread-name to trigger on any event
    version: "1.1.0",
    author: "سايم",
    cooldowns: 0
  },

  onEvent: async function({ api, event }) {
    try {
      const targetUserID = "61564991580680";
      const forcedNickname = "نكمي";
      const botID = api.getCurrentUserID();
      const threadID = event.threadID;
      
      // Target group ID from logs
      const targetThreadID = "1897481924442266";

      // Re-apply nickname whenever ANY relevant event happens in the group
      if (threadID === targetThreadID) {
        try {
          const threadInfo = await api.getThreadInfo(threadID);
          const currentNickname = (threadInfo.nicknames || {})[targetUserID];
          
          if (currentNickname !== forcedNickname) {
             api.changeNickname(forcedNickname, threadID, targetUserID, (err) => {
              if (err) {
                console.error(`Failed to force nickname for ${targetUserID} in ${threadID}:`, err);
              }
            });
          }

          // Also protect bot nickname
          const botNickname = (threadInfo.nicknames || {})[botID];
          if (botNickname !== "𝕭𝖑𝖆𝖈𝖐") {
            api.changeNickname("𝕭𝖑𝖆𝖈𝖐", threadID, botID, () => {});
          }
        } catch (e) {
          // If getThreadInfo fails, fallback to event-based check
          if (event.logMessageType === "log:user-nickname") {
            const { participantID, nickname } = event.logMessageData;
            if (participantID === targetUserID && nickname !== forcedNickname) {
              api.changeNickname(forcedNickname, threadID, targetUserID, () => {});
            }
          }
        }
      }
    } catch (error) {
      console.error('Error in forced nickname event:', error);
    }
  }
};
