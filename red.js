const fs = require('fs');
const path = require('path');

global.redIntervals = global.redIntervals || {};

module.exports = {
  config: {
    name: "ريد",
    KJ: ["red"],
    Auth: 0,
    Owner: "سايم",
    Info: "يرسل نصاً طويلاً كل 15 ثانية",
    Hide: false,
    Class: "تسلية",
    How: "ريد أو ريد off",
    Time: 0
  },

  onType: async function({ api, message, args }) {
    const { threadID } = message;
    const text = `】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】𝑵𝑲☠𝑴𝑲᭄𝑲𝑺☄𝑴𝑲𓂀︎𝑵𝑲卍𝒁𝑲❏𝑴𝑲᭄𝑲𝑺𒁂𝑴𝑲☄𝑵𝑲【☬】【𓅂】

𝗞🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗦🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗠🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗞🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝑵🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗞🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗠🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗞🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗔🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌ALS🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌

🌪‌‌ۥِْ؍ۥِْ؍🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗔🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗧🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗖🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗛🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗢🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗨🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌الن🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞‌‌𝗞🌪‌‌ۥِْ؍ۥِْ؍ُۥِْ؍ُ𒈞

‌⌯ ⟅˖ִ𝗜 𝗔𝗠 ࿂͜•𝙈𝙖𝙨𝙩𝙚𝙧 ། 𝘿𝙚̲̅𝙖̲̅𝙩̲̅𝙝ᬼ 
𝘵͟𝘩𝘦 𝘨͟r͟𝘦𝘢͟𝘵͟𝘦𝘴𝘵 𝘸𝘳𝘪͟𝘭͟͟𝘪͟͟𝘵͟𝘦𝘳 ͟o͟𝘧 𝘵𝘩𝘦 ͟𝘦͟𝘷𝘪ل ͟𝘮͟𝘢͟𝓼͟𝘵𝘦ر'𝓼 𝘯͟e͟𝘸𝘴͟𝘱͟ﺎ𝘱𝘦ر 

 ‌           ⏤͟͟͞͞🔴                        

     𝗥𝗲𝘁𝘂𝗿𝗻 𝗼𝗳 𝘁𝗵𝗲 𝗗𝗲𝗮𝗱      
 ‌ ‌   ─⃝͎̽𝙎𖤌˖𝘼ɵ⃪𝆭͜͡X͎𝆭̽ʌ𝆭⃟ɴ𝙄☃️𝆺𝅥⃝𝙈✬      

 ➣  𝆺𝅥⃝𝗗𝗘𝗩𝗜𝗟 ۬༐ 𝗦҈𝗮𝗶𝗻𝘁🩸𒁂`;

    if (args[0] === "off") {
      if (global.redIntervals[threadID]) {
        clearInterval(global.redIntervals[threadID]);
        delete global.redIntervals[threadID];
        return api.sendMessage("🛑 تم إيقاف الريد.", threadID);
      }
      return api.sendMessage("⚠️ الريد متوقف بالفعل.", threadID);
    }

    if (global.redIntervals[threadID]) {
      return api.sendMessage("⚠️ الريد قيد التشغيل بالفعل.", threadID);
    }

    api.sendMessage("🔴 بدأ الريد كل 15 ثانية.", threadID);
    api.sendMessage(text, threadID);
    
    global.redIntervals[threadID] = setInterval(() => {
      api.sendMessage(text, threadID);
    }, 15000);
  }
};
