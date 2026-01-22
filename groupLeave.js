const fs = require('fs');
const path = require('path');

const MONITORING_FILE = path.join(__dirname, '../database/monitoring_queue.json');

function loadMonitoringData() {
  try {
    if (fs.existsSync(MONITORING_FILE)) {
      return JSON.parse(fs.readFileSync(MONITORING_FILE, 'utf8'));
    }
  } catch (e) {
    console.error('Error loading monitoring data:', e);
  }
  return {};
}

function saveMonitoringData(data) {
  try {
    const dir = path.dirname(MONITORING_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(MONITORING_FILE, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error('Error saving monitoring data:', e);
  }
}

module.exports = {
  config: {
    name: "groupLeave",
    eventType: ["log:unsubscribe"],
    version: "1.0.0",
    author: "سايم",
    cooldowns: 0
  },

  onEvent: async function({ api, event }) {
    if (event.type !== "event" || event.logMessageType !== "log:unsubscribe") return;
    
    if (!event.logMessageData || !event.logMessageData.leftParticipantFbId) return;
    
    const threadID = event.threadID;
    const leftUserID = event.logMessageData.leftParticipantFbId;
    const botID = api.getCurrentUserID();
    
    if (leftUserID === botID) return;
    
    console.log(`👋 User ${leftUserID} left group ${threadID}`);
    
    if (!global.monitoringQueue) {
      global.monitoringQueue = loadMonitoringData();
    }
    
    const queueData = global.monitoringQueue[threadID];
    
    if (!queueData || !queueData.queue || queueData.queue.length === 0) {
      return;
    }
    
    if (!queueData.enabled) {
      return;
    }
    
    const userToAdd = queueData.queue.shift();
    
    if (!userToAdd) {
      return;
    }
    
    console.log(`🔄 Attempting to add ${userToAdd} to group ${threadID} (from monitoring queue)`);
    
    try {
      await new Promise(r => setTimeout(r, 2000));
      
      await api.addUserToGroup(userToAdd, threadID);
      
      saveMonitoringData(global.monitoringQueue);
      
      console.log(`✅ Successfully added ${userToAdd} to group ${threadID}`);
      
      api.sendMessage(
        `✅ تمت إضافة شخص من قائمة الانتظار تلقائياً!
━━━━━━━━━━━━━━━━━━━
👤 المعرف: ${userToAdd}
📋 المتبقي في القائمة: ${queueData.queue.length}
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪`,
        threadID
      );
      
    } catch (error) {
      console.error(`❌ Failed to add ${userToAdd} to group:`, error.message);
      
      queueData.queue.unshift(userToAdd);
      saveMonitoringData(global.monitoringQueue);
      
      let errorMsg = "❌ فشل في إضافة الشخص من قائمة الانتظار";
      
      if (error.message?.includes('blocked') || error.error === 1545012) {
        errorMsg += "\n💡 السبب: المستخدم قد يكون محظوراً أو رفض الإضافة";
        queueData.queue.shift();
        saveMonitoringData(global.monitoringQueue);
      } else if (error.message?.includes('permission')) {
        errorMsg += "\n💡 السبب: البوت لا يملك صلاحية الإضافة";
      }
      
      api.sendMessage(errorMsg, threadID);
    }
  }
};
