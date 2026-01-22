module.exports = {
  config: {
    name: "اوامر",
    KJ: ["help", "commands", "menu"],
    Auth: 0,
    Owner: "سايم",
    Info: "عرض قائمة الأوامر",
    Hide: false,
    Class: "أدوات",
    How: "اكتب اوامر",
    Time: 0
  },
  onType: async function({ args, black, message, api }) {
    const category = args[0]?.toLowerCase();
    
    if (!category) {
      // Send the stylized commands list first
      const commandsList = `🂡 𓆩⚝𓆪 قَِـاِئَِمـة - بَٕـلآڪَِ 𓆩⚝𓆪 🂡

1 ‹ اوامر › ◜𖣂◝
2 ‹ رصيد › ◜𖣂◝
3 ‹ رتبة › ◜𖣂◝
4 ‹ بينغ › ◜𖣂◝
5 ‹ ايدي › ◜𖣂◝
6 ‹ عمل › ◜𖣂◝
7 ‹ صيد › ◜𖣂◝
8 ‹ يومي › ◜𖣂◝
9 ‹ كهف › ◜𖣂◝
10 ‹ توب › ◜𖣂◝
11 ‹ لعبة › ◜𖣂◝
12 ‹ مانغا › ◜𖣂◝
13 ‹ ذكاء › ◜𖣂◝
14 ‹ بلاك › ◜𖣂◝
15 ‹ بنترست › ◜𖣂◝
16 ‹ طقس › ◜𖣂◝
17 ‹ ترجمة › ◜𖣂◝
18 ‹ ادمن › ◜𖣂◝
19 ‹ قبول › ◜𖣂◝
20 ‹ رفض › ◜𖣂◝
21 ‹ قبول_الكل › ◜𖣂◝
22 ‹ رفض_الكل › ◜𖣂◝
23 ‹ انتظار › ◜𖣂◝
24 ‹ ترحيب › ◜𖣂◝
25 ‹ مردود › ◜𖣂◝
26 ‹ ايقاف › ◜𖣂◝
27 ‹ تشغيل › ◜𖣂◝
28 ‹ اختبار › ◜𖣂◝
29 ‹ معلومات › ◜𖣂◝
30 ‹ احصائيات › ◜𖣂◝
31 ‹ اعادة › ◜𖣂◝
32 ‹ خروج › ◜𖣂◝
33 ‹ مساعدة › ◜𖣂◝
34 ‹ المطور › ◜𖣂◝

🂡⏤͟͟͞͞ َ𝕾̸̷̶ 𝐁͜𝐥𝐚𝐜͡𝐤 • 𝕷͜𝗜𝗦͡𝗧  -   🂡
   
--◜𓆩⚝𓆪𝕭𝖑𝖆𝖈𝖐𓆩⚝𓆪 ͟𝖇𝐲̰ 𝗦𝖆𝖎𝖒◝--

🪄🎩 تفضل سيدي، هذه قائمة أوامري المتاحة 𓆩⚝𓆪`;

      // Array of GIF URLs
      const gifUrls = [
        "https://c.top4top.io/p_3504s5fvl0.gif",
        "https://e.top4top.io/p_3504gtkev2.gif", 
        "https://f.top4top.io/p_3504l88323.gif",
        "https://l.top4top.io/p_3504m44g20.gif",
        "https://c.top4top.io/p_350483grh3.gif",
        "https://b.top4top.io/p_35048r1i12.gif",
        "https://j.top4top.io/p_3504vu3gk0.gif",
        "https://d.top4top.io/p_35040rp6o1.gif"
      ];

      // Select a random GIF
      const randomGif = gifUrls[Math.floor(Math.random() * gifUrls.length)];

      // Send commands list first
      await black.reply(commandsList);
      
      // Send GIF immediately after with minimal delay
      setTimeout(async () => {
        try {
          // Use axios to get the image stream with faster settings
          const axios = require('axios');
          
          const response = await axios({
            method: 'GET',
            url: randomGif,
            responseType: 'stream',
            timeout: 5000, // Further reduced timeout for faster response
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            },
            maxRedirects: 2, // Limit redirects for faster response
            validateStatus: function (status) {
              return status < 400; // Accept any status below 400
            }
          });
          
          // Send the GIF with the stream
          api.sendMessage({
            attachment: response.data
          }, message.threadID);
          
          console.log('✅ تم إرسال GIF بنجاح');
          
        } catch (error) {
          console.log('❌ فشل في إرسال GIF:', error.message);
          
          // Try alternative method: send as URL quickly
          try {
            api.sendMessage(`🎬 صورة متحركة: ${randomGif}`, message.threadID);
          } catch (urlError) {
            console.log('❌ فشل في إرسال رابط GIF أيضاً:', urlError.message);
          }
        }
      }, 200); // Reduced from 1000ms to 200ms for much faster response
      
      return;
    }
    
    // Detailed help for specific categories
    const categories = {
      "فلوس": `
💰 أوامر الفلوس المفصلة:
━━━━━━━━━━━━━━━━━━━
• *عمل - العمل لكسب 20-300 جوهرة (كل 20 دقيقة)
• *صيد - صيد الأسماك للحصول على جوائز (كل 5 دقائق)
• *يومي - مكافأة يومية 200-500 جوهرة (كل 24 ساعة)
• *كهف - استكشاف الكهف للبحث عن الكنوز (كل 15 دقيقة)
• *رصيد - عرض رصيدك الحالي
• *توب - عرض قائمة أغنى اللاعبين
━━━━━━━━━━━━━━━━━━━
💡 نصيحة: استخدم الأوامر بانتظام لجمع المزيد من الجواهر!
      `,
      "العاب": `
🎮 الألعاب المتاحة:
━━━━━━━━━━━━━━━━━━━
• *لعبة ارقام - لعبة النرد (جائزة: 50 جوهرة)
• *لعبة حجر [اختيارك] - حجر ورقة مقص (جائزة: 75 جوهرة)
• *لعبة تخمين [رقم] - تخمين رقم من 1-10 (جائزة: 100 جوهرة)

🏆 احصائيات الألعاب تظهر في أمر *رتبة
━━━━━━━━━━━━━━━━━━━
🎯 حظ موفق في الألعاب!
      `,
      "ترفيه": `
🎭 أوامر الترفيه:
━━━━━━━━━━━━━━━━━━━
• *مانغا [اسم] - البحث عن معلومات المانغا
• *مانهوا [اسم] - البحث عن معلومات المانهوا
• *ذكاء [سؤال] - محادثة مع الذكاء الاصطناعي

📖 أمثلة للمانغا:
• *مانغا Attack on Titan
• *مانهوا Solo Leveling
• *مانغا One Piece
━━━━━━━━━━━━━━━━━━━
🎨 اكتشف عالم المانغا والأنمي!
      `,
      "ذكاء": `
🧠 الذكاء الاصطناعي:
━━━━━━━━━━━━━━━━━━━
• *بلاك [سؤالك] - تفاعل مباشر مع الذكاء الاصطناعي

💡 أمثلة للاستخدام:
• *بلاك ما رأيك في الطقس اليوم؟
• *بلاك اكتب لي قصة قصيرة
• *بلاك اشرح لي موضوع معين

🎯 الميزات:
• شخصية بلاك المميزة والذكية
• ردود سريعة ومفيدة
• دعم المحادثات المتنوعة
• معرفة واسعة في مجالات مختلفة
━━━━━━━━━━━━━━━━━━━
🔮 اسأل بلاك عن أي شيء!
      `,
      "ادوات": `
🛠️ الأدوات المساعدة:
━━━━━━━━━━━━━━━━━━━
• *بينغ - فحص سرعة النظام واستجابته
• *طقس [مدينة] - معرفة حالة الطقس
• *ترجمة [نص] - ترجمة النصوص
• *ايدي - معرفة الايدي الخاص بك
• *رتبة - عرض مستواك وخبرتك
━━━━━━━━━━━━━━━━━━━
💡 جميع الأدوات مجانية ولا تحتاج وقت انتظار!
      `,
      "ادمن": `
👑 أوامر الإدارة (للمطورين فقط):
━━━━━━━━━━━━━━━━━━━
📋 إدارة الطلبات:
• *معلقة - عرض الطلبات المعلقة
• *قبول [رقم] - قبول طلب محدد
• *رفض [رقم] - رفض طلب محدد
• *قبول_الكل - قبول جميع الطلبات المعلقة
• *رفض_الكل - رفض جميع الطلبات المعلقة

🔧 إدارة البوت:
• *خروج - مغادرة مجموعة
• *ادمن - عرض معلومات الإدارة
• *مردود [تشغيل/ايقاف] - إدارة الردود التلقائية

⚠️ تحذير: هذه الأوامر تحتاج صلاحيات إدارية!
━━━━━━━━━━━━━━━━━━━
👨‍💻 أوامر خاصة بالمطور سايم
      `,
      "مطور": `
👨‍💻 معلومات المطور:
━━━━━━━━━━━━━━━━━━━
• *المطور - عرض معلومات الشيطان الأبيض
• *مطور - نفس الأمر السابق (اختصار)

🔹 يعرض الأمر:
• معلومات سايم + محمد
• البلد والعمر
• رابط حساب فيسبوك
• تأثير بصري مع GIFs مميزة

⚡ إرسال سريع ومتزامن
📱 متاح لجميع المستخدمين
━━━━━━━━━━━━━━━━━━━
👿 White Devil - الشيطان الأبيض
      `
    };
    
    const categoryHelp = categories[category] || categories["فلوس"];
    black.reply(categoryHelp);
  }
};
