module.exports = {
  config: {
    name: "المطور",
    KJ: ["مطور", "developer", "dev"],
    Auth: 0,
    Owner: "سايم",
    Info: "عرض معلومات المطور الشيطان الأبيض",
    Hide: false,
    Class: "عام",
    How: "المطور - عرض معلومات المطور",
    Time: 0
  },

  onType: async function({ black, message, api }) {
    const { threadID, senderID } = message;
    
    // نظام عداد للرسائل المحدودة (مرة كل 10 استخدامات)
    if (!global.saim_counter) global.saim_counter = 0;
    global.saim_counter++;
    
    let developerText;
    
    // النص الخاص بسايم يظهر مرة كل 10 مرات
    if (global.saim_counter % 10 === 0) {
      developerText = `⌯︙يا خو، مطوري هو سايم وبس! راجل قود وما يحبش الهف.

     ✦••┈┈┈┈┈┈┈••✦      

〔  🂡 أّلَــِـشُـيـطِٱنِ أّلَآبًـيِّـضً 🂡  〕

𓆩⚝𓆪 أسم المطـوࢪ:『 ثـيو 』
𓆩⚝𓆪 : البـلد『 🇪🇸 』
𓆩⚝𓆪  : الـعـمر『 19 』
𓆩⚝𓆪  :الـلقـب『 سـايم 』
𓆩⚝𓆪 حسـابـه فـيس  :

『 facebook.com/profile.php?id=100087007586495 』𓆩⚝𓆪

    〔   𝐖'hit𝐞 ٭ 𝗗𝐞𝐯𝐢𝐥    〕َ`;
    } else {
      // النص العادي في باقي المرات
      developerText = `     ✦••┈┈┈┈┈┈┈••✦      

〔  🂡 أّلَــِـشُـيـطِٱنِ أّلَآبًـيِّـضً 🂡  〕

𓆩⚝𓆪 أسم المطـوࢪ:『 ثـيو 』
𓆩⚝𓆪 : البـلد『 🇪🇸 』
𓆩⚝𓆪  : الـعـمر『 19 』
𓆩⚝𓆪  :الـلقـب『 سـايم 』
𓆩⚝𓆪 حسـابـه فـيس  :

『 facebook.com/profile.php?id=100087007586495 』𓆩⚝𓆪

    〔   𝐖'hit𝐞 ٭ 𝗗𝐞𝐯𝐢𝐥    〕َ`;
    }

    // إرسال النص
    await black.reply(developerText);
    
    // إرسال GIF واحد بالتبادل بسرعة فائقة
    const gifUrls = [
      "https://c.top4top.io/p_350483grh3.gif",
      "https://b.top4top.io/p_35048r1i12.gif"
    ];
    
    // نظام التبادل - استخدام متغير عام لحفظ الفهرس
    if (!global.gifIndex) global.gifIndex = 0;
    const currentGif = gifUrls[global.gifIndex];
    global.gifIndex = (global.gifIndex + 1) % gifUrls.length; // التبادل بين 0 و 1
    
    // إرسال GIF واحد بسرعة فائقة (1ms فقط!)
    setTimeout(async () => {
      try {
        const axios = require('axios');
        const response = await axios({
          method: 'GET',
          url: currentGif,
          responseType: 'stream',
          timeout: 1500, // تقليل المهلة للسرعة القصوى
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          },
          maxRedirects: 0, // بدون إعادة توجيه للسرعة
          validateStatus: function (status) {
            return status < 500;
          }
        });
        
        api.sendMessage({
          attachment: response.data
        }, threadID);
        
      } catch (gifError) {
        try {
          api.sendMessage(currentGif, threadID);
        } catch (linkError) {
          // لا نرسل رسائل خطأ
        }
      }
    }, 1); // 1 مللي ثانية فقط - أسرع 50 مرة من 50ms
  }
};