const fs = require("fs-extra");
const path = require("path");

module.exports = {
  config: {
    name: "تكرار",
    KJ: ["repeat"],
    Auth: 2,
    Owner: "سايم",
    Info: "تثبيت اسم الجروب وتكراره",
    Hide: false,
    Class: "خدمات",
    How: "تكرار [اسم] أو تكرار وقف",
    Time: 0
  },

  onType: async function({ api, message, args }) {
    const { threadID, senderID, body } = message;
    
    // التحقق من أن المرسل هو أدمن البوت
    const configPath = path.join(__dirname, '../config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    if (!adminIDs.includes(senderID)) return;

    const dataPath = path.join(__dirname, "../database/hitler.js");
    global.repeatIntervals = global.repeatIntervals || {};

    const loadData = () => {
      if (!fs.existsSync(dataPath)) return {};
      delete require.cache[require.resolve(dataPath)];
      try {
        return require(dataPath);
      } catch (e) {
        return {};
      }
    };

    const saveData = (d) => {
      fs.ensureDirSync(path.dirname(dataPath));
      fs.writeFileSync(dataPath, `module.exports = ${JSON.stringify(d, null, 2)};`);
    };

    const startRepeat = async (threadID) => {
      try {
        let d = loadData();
        if (!d.repeat || !d.repeat[threadID]) {
          const info = await api.getThreadInfo(threadID);
          const name = info.threadName || " ";
          d.repeat = d.repeat || {};
          d.repeat[threadID] = name;
          saveData(d);
        }

        // تم استبدال الفاصل الزمني (Interval) بحماية فورية عبر الأحداث في nameProtection.js
        api.setTitle(d.repeat[threadID], threadID, (err) => {});
      } catch (e) {}
    };

    const stopRepeat = (threadID) => {
      let d = loadData();
      if (d.repeat) delete d.repeat[threadID];
      saveData(d);
    };

    if (args[0] === "وقف" || args[0] === "stop" || args[0] === "off") {
      stopRepeat(threadID);
      return api.sendMessage("⛔ تم إيقاف التكرار", threadID);
    }

    if (args.length > 0) {
      const newName = args.join(' ');
      let d = loadData();
      d.repeat = d.repeat || {};
      d.repeat[threadID] = newName;
      saveData(d);
    }

    await startRepeat(threadID);
    api.sendMessage("🔁 تم تشغيل تكرار اسم الجروب", threadID);
  },

  onLoad: async function({ api }) {
    // تم نقل عبء العمل إلى nameProtection.js للحصول على استجابة فورية
  }
};
