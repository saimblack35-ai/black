module.exports = {
  config: {
    name: "groupJoin",
    eventType: ["log:subscribe"],
    version: "1.0.0",
    author: "Saim Kun",
    cooldowns: 5
  },

  onEvent: async function({ api, event }) {
    // التحقق من نوع الحدث
    if (event.type !== "event" || event.logMessageType !== "log:subscribe") return;
    
    // التحقق من البيانات
    if (!event.logMessageData || !event.logMessageData.addedParticipants) return;
    
    // الحصول على معرف النظام
    const botID = api.getCurrentUserID();
    
    // التحقق من أن النظام هو المضاف
    const addedUsers = event.logMessageData.addedParticipants;
    const isBotAdded = addedUsers.some(user => user.userFbId === botID);
    
    if (!isBotAdded) return;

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

    const message = `‌ ⚝      ✦••┈┈┈┈┈┈┈••✦      ⚝

〔⚝دخول الـملك سيد الظـلال⚝〕

✦••┈┈┈┈┈┈┈••✦

𓆩⚝𓆪 أسم النظام:『 َ𝕾̸̷̶ 𝐁͜𝐥𝐚𝐜͡𝐤  』
𓆩⚝𓆪 : الـبادئـة『 * 』
𓆩⚝𓆪  : أسم الـمـطوࢪ『 ٭ 𝗦𝖆𝖎𝖒 』
𓆩⚝𓆪 حسـابـات المطوّر: 『 https://solo.to/x.shiro.sx 』𓆩⚝𓆪

🦇════ ⚝ ════🦇

〔   ♠  اقتباس اليوم 🎩    〕

❝ أنا الهارب من النور إلى الظلام ❞

╗══ ✦ ⚝ ✦ ══╔

𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪

╝══ ✦ ⚝ ✦ ══╚`;

    try {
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

      api.sendMessage(
        {
          body: message,
          attachment: attachment
        },
        event.threadID
      );
      
      console.log(`✅ تم إرسال رسالة ترحيب للجروب: ${event.threadID}`);
    } catch (error) {
      console.error("❌ خطأ في إرسال رسالة الترحيب:", error);
      api.sendMessage(message, event.threadID);
    }
  }
};