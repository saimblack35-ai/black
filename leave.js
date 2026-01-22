module.exports = {
  config: {
    name: "بلاك_انقلع",
    KJ: ["انقلع", "leave", "quit"],
    Auth: 3, // Developer only
    Owner: "سايم",
    Info: "أمر المغادرة للأدمن فقط",
    Hide: false,
    Class: "إدارة",
    How: "اكتب انقلع",
    Time: 0
  },
  onType: async function({ args, black, message, api }) {
    const { senderID, threadID } = message;
    
    // Check if user is authorized developer
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const developerIDs = config.ADMINBOT || [];
    if (!developerIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر مخصص للإدارة المعتمدة فقط!");
    }
    
    const gifs = [
      "https://c.top4top.io/p_3504s5fvl0.gif",
      "https://e.top4top.io/p_3504gtkev2.gif",
      "https://f.top4top.io/p_3504l88323.gif",
      "https://l.top4top.io/p_3504m44g20.gif",
      "https://c.top4top.io/p_350483grh3.gif",
      "https://b.top4top.io/p_35048r1i12.gif",
      "https://j.top4top.io/p_3504vu3gk0.gif",
      "https://d.top4top.io/p_35040rp6o1.gif"
    ];

    const randomGif = gifs[Math.floor(Math.random() * gifs.length)];

    const leaveMessage = `〔   🪄🎩 آعـڏࢪۆنْآ لُلُمغآدِࢪةّ لُڪنْہ ٱمࢪ آلُلُـۆࢪدِ    〕

金⭒ ︳𝕾̸̷̶ 𝐁͜𝐥𝐚𝐜͡𝐤 𝘛𝘩𝘦 𝘸𝘰𝘳𝘭𝘥
 𝘪𝘴 𝘷𝘦𝘳𝘺 𝘤𝘳𝘶𝘦𝘭 𝕾̸̷̶ 𝘵𝘰 𝘵𝘩𝘦 𝘸𝘦𝘢𝘬


𓆩⚝𓆪 :『 آلَفـًٌٍّ̨̥̬̩ـخـًٌٍّ̨̥̬̩ـآمـًٌٍّ̨̥̬̩ـةّ تـًٌٍّ̨̥̬̩ـغـًٌٍّ̨̥̬̩ـآدٍࢪ  』`;

    try {
      // تحميل الصورة باستخدام axios محسن
      const axios = require("axios");
      const attachment = await axios({
        method: 'GET',
        url: randomGif,
        responseType: 'stream',
        timeout: 15000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      }).then(res => res.data).catch(() => null);

      // إرسال رسالة الوداع مع الصورة
      await api.sendMessage(
        {
          body: leaveMessage,
          attachment: attachment
        },
        threadID
      );
      
      console.log('✅ تم إرسال رسالة المغادرة مع الصورة بنجاح');

      // انتظار ثانيتين ثم مغادرة المجموعة
      setTimeout(() => {
        api.removeUserFromGroup(api.getCurrentUserID(), threadID, (err) => {
          if (err) {
            console.error("خطأ في مغادرة المجموعة:", err);
          } else {
            console.log(`✅ تم مغادرة المجموعة: ${threadID}`);
          }
        });
      }, 2000);

    } catch (error) {
      console.error("خطأ في أمر المغادرة:", error);
      // إرسال الرسالة بدون صورة في حالة الخطأ
      await api.sendMessage(leaveMessage, threadID);
      
      // مغادرة المجموعة
      setTimeout(() => {
        api.removeUserFromGroup(api.getCurrentUserID(), threadID);
      }, 2000);
    }
  }
};