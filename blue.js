const fs = require('fs');
const path = require('path');

global.blueIntervals = global.blueIntervals || {};

module.exports = {
  config: {
    name: "بلو",
    KJ: ["blue"],
    Auth: 2,
    Owner: "سايم",
    Info: "يرسل نصاً طويلاً كل دقيقة (للأدمن فقط)",
    Hide: false,
    Class: "تسلية",
    How: "بلو أو بلو off",
    Time: 0
  },

  onType: async function({ api, message, args }) {
    const { threadID, senderID } = message;
    
    // التحقق من الأدمن
    const configPath = path.join(__dirname, '../config.json');
    const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    if (!adminIDs.includes(senderID)) {
      return api.sendMessage("❌ هذا الأمر مخصص لأدمن البوت فقط!", threadID);
    }

    const text = `➥ 𝑩𝑶𝑻 𝑹𝑨𝑰𝒁𝑶 ⵣ

𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ- ...

       
 ➣🇹🇫 𝆺𝅥⃝𝗗𝗘𝗩𝗜𝗟 ۬༐ 𝗦҈𝗮𝗶𝗻𝘁🇹🇫𒁂 
  ‌                 ⏤͟͟͞͞🔵                         
     𝗥𝗲𝘁𝘂𝗿𝗻 𝗼𝗳 𝘁𝗵𝗲 𝗗𝗲𝗮𝗱     
 ‌ ‌     ─⃝͎̽𝙎𖤌˖𝘼ɵ⃪𝆭͜͡X͎𝆭̽ʌ𝆭⃟ɴ𝙄☃️𝆺𝅥⃝𝙈✬     
 ٛ  , 𝗥𝗔𝗜𝗭𝗢  ۬ ۬  ༐  𝗠𝗢𝗡𝗦𝗧𝗘𝗥𝗦`;

    if (args[0] === "off") {
      if (global.blueIntervals[threadID]) {
        clearInterval(global.blueIntervals[threadID]);
        delete global.blueIntervals[threadID];
        return api.sendMessage("🔵 تم إيقاف البلو.", threadID);
      }
      return api.sendMessage("⚠️ البلو متوقف بالفعل.", threadID);
    }

    if (global.blueIntervals[threadID]) {
      return api.sendMessage("⚠️ البلو قيد التشغيل بالفعل.", threadID);
    }

    api.sendMessage("🔵 بدأ البلو كل دقيقة.", threadID);
    api.sendMessage(text, threadID);
    
    global.blueIntervals[threadID] = setInterval(() => {
      api.sendMessage(text, threadID);
    }, 60000);
  }
};
