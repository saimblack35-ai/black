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

global.monitoringQueue = loadMonitoringData();

if (!global.pendingGroupSelection) {
  global.pendingGroupSelection = {};
}

module.exports = {
  config: {
    name: "مراقبة",
    KJ: ["monitor", "watch", "queue", "اضف اضافة"],
    Auth: 2,
    Owner: "سايم",
    Info: "إضافة أشخاص للمجموعة تلقائياً عند خروج أحد",
    Hide: false,
    Class: "إدارة",
    How: "*مراقبة [المعرفات]",
    Time: 0
  },

  onType: async function({ args, black, message, api }) {
    const { threadID, senderID } = message;
    
    try {
      const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
      const adminIDs = config.ADMINBOT || [];
      
      if (!adminIDs.includes(senderID)) {
        return black.reply("❌ هذا الأمر مخصص للإدارة فقط!");
      }

      const firstArg = args[0]?.toLowerCase();

      if (firstArg === 'عرض' || firstArg === 'list') {
        let allQueues = "";
        let hasQueues = false;
        for (const [tid, data] of Object.entries(global.monitoringQueue)) {
          if (data.queue && data.queue.length > 0) {
            hasQueues = true;
            allQueues += `\n📌 الغروب: ${tid}\n`;
            data.queue.forEach((id, i) => allQueues += `   ${i + 1}. ${id}\n`);
          }
        }
        if (!hasQueues) {
          return black.reply("📋 جميع قوائم الانتظار فارغة");
        }
        return black.reply(`📋 قوائم الانتظار:${allQueues}\n💡 سيضافون عند خروج أحد`);
      }

      if (firstArg === 'مسح' || firstArg === 'clear') {
        const targetThread = args[1];
        if (targetThread && global.monitoringQueue[targetThread]) {
          delete global.monitoringQueue[targetThread];
          saveMonitoringData(global.monitoringQueue);
          return black.reply(`✅ تم مسح قائمة الغروب: ${targetThread}`);
        }
        if (global.monitoringQueue[threadID]) {
          delete global.monitoringQueue[threadID];
          saveMonitoringData(global.monitoringQueue);
        }
        return black.reply("✅ تم مسح قائمة الانتظار");
      }

      if (firstArg === 'حذف' || firstArg === 'remove') {
        const idToRemove = args[1];
        if (!idToRemove) return black.reply("❌ حدد المعرف المراد حذفه");
        let found = false;
        for (const [tid, data] of Object.entries(global.monitoringQueue)) {
          const index = data.queue?.indexOf(idToRemove);
          if (index !== undefined && index !== -1) {
            data.queue.splice(index, 1);
            found = true;
            saveMonitoringData(global.monitoringQueue);
            return black.reply(`✅ تم حذف ${idToRemove} من الغروب ${tid}`);
          }
        }
        if (!found) return black.reply("❌ المعرف غير موجود في أي قائمة");
      }

      const idsToAdd = args.join(' ')
        .split(/[\s,،]+/)
        .map(id => id.trim())
        .filter(id => id && /^\d+$/.test(id));

      if (idsToAdd.length === 0) {
        let totalQueued = 0;
        for (const data of Object.values(global.monitoringQueue)) {
          totalQueued += data.queue?.length || 0;
        }
        return black.reply(`⚝ أمر المراقبة ⚝
━━━━━━━━━━━━━━━━━━━
📌 الاستخدام:
*مراقبة [المعرفات] - إضافة للانتظار (سيسألك عن الغروب)
*مراقبة عرض - عرض جميع القوائم
*مراقبة مسح - مسح القائمة

📋 الإجمالي في جميع القوائم: ${totalQueued}
━━━━━━━━━━━━━━━━━━━
💡 عند خروج أحد سيضاف الأول تلقائياً
𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪`);
      }

      const uniqueIds = [...new Set(idsToAdd)];
      
      global.pendingGroupSelection[senderID] = {
        ids: uniqueIds,
        timestamp: Date.now()
      };

      try {
        const threads = await api.getThreadList(50, null, ["INBOX"]);
        const groupThreads = threads.filter(t => t.isGroup);
        
        if (groupThreads.length === 0) {
          return black.reply("❌ لا توجد مجموعات متاحة");
        }

        global.pendingGroupSelection[senderID].threads = groupThreads;

        let listMsg = `📋 اختر الغروب لإضافة ${uniqueIds.length} معرف:
━━━━━━━━━━━━━━━━━━━\n`;
        
        groupThreads.slice(0, 20).forEach((thread, index) => {
          const name = thread.name || "مجموعة بدون اسم";
          const queueLen = global.monitoringQueue[thread.threadID]?.queue?.length || 0;
          listMsg += `${index + 1}. ${name}${queueLen > 0 ? ` (${queueLen} في الانتظار)` : ''}\n`;
        });

        listMsg += `━━━━━━━━━━━━━━━━━━━
✍️ رد برقم الغروب
💡 مثال: 1
𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪`;

        return black.reply(listMsg);

      } catch (error) {
        console.error("خطأ في جلب المجموعات:", error);
        return black.reply("❌ حدث خطأ في جلب قائمة المجموعات");
      }

    } catch (error) {
      console.error("خطأ في أمر مراقبة:", error);
      black.reply("❌ حدث خطأ");
    }
  },

  onReply: async function({ api, message, black, Reply }) {
    const { senderID, body } = message;
    
    const pendingData = global.pendingGroupSelection[senderID];
    
    if (!pendingData || !pendingData.threads) {
      return;
    }

    if (Date.now() - pendingData.timestamp > 300000) {
      delete global.pendingGroupSelection[senderID];
      return black.reply("⏰ انتهت المهلة، أعد الأمر");
    }

    const selectedIndex = parseInt(body.trim()) - 1;
    
    if (isNaN(selectedIndex) || selectedIndex < 0 || selectedIndex >= pendingData.threads.length) {
      return black.reply("❌ رقم غير صحيح، اختر رقماً من القائمة");
    }

    const selectedThread = pendingData.threads[selectedIndex];
    const targetThreadID = selectedThread.threadID;
    const uniqueIds = pendingData.ids;

    if (!global.monitoringQueue[targetThreadID]) {
      global.monitoringQueue[targetThreadID] = {
        queue: [],
        enabled: true,
        addedBy: senderID,
        createdAt: Date.now()
      };
    }

    let addedCount = 0;
    let duplicateCount = 0;

    for (const id of uniqueIds) {
      if (!global.monitoringQueue[targetThreadID].queue.includes(id)) {
        global.monitoringQueue[targetThreadID].queue.push(id);
        addedCount++;
      } else {
        duplicateCount++;
      }
    }

    saveMonitoringData(global.monitoringQueue);

    delete global.pendingGroupSelection[senderID];

    let resultMsg = `✅ تم إضافة ${addedCount} للانتظار
━━━━━━━━━━━━━━━━━━━
📌 الغروب: ${selectedThread.name || "مجموعة"}`;
    if (duplicateCount > 0) {
      resultMsg += `\n⚠️ ${duplicateCount} موجود مسبقاً`;
    }
    resultMsg += `\n📋 الإجمالي في هذا الغروب: ${global.monitoringQueue[targetThreadID].queue.length}`;
    resultMsg += `\n💡 سيضافون عند خروج أحد من هذه المجموعة
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪`;

    return black.reply(resultMsg);
  }
};
