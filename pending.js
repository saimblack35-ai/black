const axios = require('axios');

module.exports = {
  config: {
    name: "معلقة",
    KJ: ["pending", "طلبات", "requests", "قبول", "رفض", "قبول_كل", "رفض_كل", "accept", "reject", "acceptall", "rejectall"],
    Auth: 2, // Admin only
    Owner: "سايم",
    Info: "إدارة طلبات انضمام المجموعات المعلقة",
    Hide: false,
    Class: "إدارة",
    How: "اكتب معلقة لعرض طلبات المجموعات",
    Time: 0
  },

  onType: async function({ args, black, message, api }) {
    const { senderID, threadID } = message;
    
    // Check if user is admin
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    if (!adminIDs.includes(senderID)) {
      return black.reply("❌ هذا الأمر مخصص للإدارة فقط!");
    }

    // إذا كان المستخدم يطلب المساعدة
    if (args[0] === "مساعدة" || args[0] === "help") {
      return black.reply(`
⚝ دليل إدارة الطلبات المعلقة ⚝
━━━━━━━━━━━━━━━━━━━
📋 الأوامر المتاحة:

1️⃣ *معلقة - عرض قائمة الطلبات
   📝 يعرض جميع طلبات المجموعات وطلبات المراسلة المعلقة

2️⃣ *قبول [رقم] - قبول طلب واحد
   ✅ يقبل المجموعة/المحادثة ويرسل رسالة ترحيب

3️⃣ *رفض [رقم] - رفض طلب واحد
   ❌ يرفض الطلب ويغادر المجموعة

4️⃣ *قبول_كل - قبول جميع الطلبات
   ✅ يقبل جميع طلبات المجموعات والمراسلة

5️⃣ *رفض_كل - رفض جميع الطلبات
   ❌ يرفض جميع الطلبات المعلقة

━━━━━━━━━━━━━━━━━━━
💡 مثال على الاستخدام:
• *معلقة (لعرض القائمة)
• *قبول 1 (لقبول الطلب رقم 1)
• *رفض 2 (لرفض الطلب رقم 2)
• *قبول_كل (لقبول جميع الطلبات)
• *رفض_كل (لرفض جميع الطلبات)
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot 𓆩⚝𓆪
      `);
    }

    // معالجة أوامر قبول/رفض جميع الطلبات
    if (args[0] === "قبول_كل" || args[0] === "accept_all" || args[0] === "acceptall") {
      return this.acceptAllRequests(api, black, senderID);
    }
    
    if (args[0] === "رفض_كل" || args[0] === "reject_all" || args[0] === "rejectall") {
      return this.rejectAllRequests(api, black, senderID);
    }

    // معالجة أوامر قبول/رفض طلب واحد
    if ((args[0] === "قبول" || args[0] === "accept") && args[1]) {
      const groupIndex = parseInt(args[1]) - 1;
      if (isNaN(groupIndex) || groupIndex < 0) {
        return black.reply("❌ يجب إدخال رقم صحيح للطلب المراد قبوله");
      }
      if (!this.pendingGroups || this.pendingGroups.length === 0) {
        return black.reply("❌ لا توجد قائمة طلبات معلقة. استخدم أمر 'معلقة' أولاً لعرض القائمة.");
      }
      return this.acceptGroup(api, groupIndex, black, senderID);
    }
    
    if ((args[0] === "رفض" || args[0] === "reject") && args[1]) {
      const groupIndex = parseInt(args[1]) - 1;
      if (isNaN(groupIndex) || groupIndex < 0) {
        return black.reply("❌ يجب إدخال رقم صحيح للطلب المراد رفضه");
      }
      if (!this.pendingGroups || this.pendingGroups.length === 0) {
        return black.reply("❌ لا توجد قائمة طلبات معلقة. استخدم أمر 'معلقة' أولاً لعرض القائمة.");
      }
      return this.rejectGroup(api, groupIndex, black, senderID);
    }

    try {
      // الحصول على قائمة طلبات المجموعات وطلبات المراسلة المعلقة
      console.log("🔍 جاري البحث عن جميع الطلبات المعلقة...");
      
      const [pendingGroups, pendingMessages] = await Promise.all([
        this.getPendingGroupRequests(api),
        this.getPendingMessageRequests(api)
      ]);
      
      const allPendingRequests = [...pendingGroups, ...pendingMessages];
      
      if (!allPendingRequests || allPendingRequests.length === 0) {
        return black.reply(`
⚝ لا توجد طلبات معلقة ⚝
━━━━━━━━━━━━━━━━━━━
✅ جميع طلبات المجموعات والمراسلة تم التعامل معها
📨 لا توجد طلبات انضمام أو مراسلة جديدة
━━━━━━━━━━━━━━━━━━━
𓆩⚝𓆪 Black Bot 𓆩⚝𓆪
        `);
      }

      // عرض قائمة جميع الطلبات المعلقة
      let pendingList = `⚝ جميع الطلبات المعلقة ⚝\n━━━━━━━━━━━━━━━━━━━\n`;
      
      for (let i = 0; i < allPendingRequests.length; i++) {
        const request = allPendingRequests[i];
        const isGroup = request.isGroup;
        const emoji = isGroup ? "👥" : "👤";
        const type = isGroup ? "مجموعة" : "محادثة شخصية";
        
        pendingList += `\n${i + 1}. ${emoji} ${request.name || `${type} بدون اسم`}`;
        pendingList += `\n   📋 النوع: ${type}`;
        pendingList += `\n   🆔 المعرف: ${request.threadID}`;
        
        if (isGroup) {
          pendingList += `\n   👥 عدد الأعضاء: ${request.participantIDs ? request.participantIDs.length : "غير محدد"}`;
        }
        
        pendingList += `\n   📅 تاريخ الطلب: ${request.timestamp ? new Date(request.timestamp).toLocaleDateString('ar-EG') : "غير محدد"}\n`;
      }
      
      pendingList += `\n━━━━━━━━━━━━━━━━━━━`;
      pendingList += `\n💡 للموافقة على طلب واحد: قبول [رقم]`;
      pendingList += `\n❌ لرفض طلب واحد: رفض [رقم]`;
      pendingList += `\n✅ لقبول جميع الطلبات: قبول_كل`;
      pendingList += `\n❌ لرفض جميع الطلبات: رفض_كل`;
      pendingList += `\n━━━━━━━━━━━━━━━━━━━`;
      pendingList += `\n𓆩⚝𓆪 Black Bot 𓆩⚝𓆪`;

      await black.reply(pendingList);

      // حفظ قائمة جميع الطلبات المعلقة للاستخدام لاحقاً
      this.allPendingRequests = allPendingRequests;

    } catch (error) {
      console.error("❌ خطأ في جلب طلبات المجموعات المعلقة:", error);
      black.reply("❌ حدث خطأ أثناء جلب طلبات المجموعات المعلقة. حاول مرة أخرى لاحقاً.");
    }
  },

  // دالة الحصول على طلبات المجموعات المعلقة
  async getPendingGroupRequests(api) {
    try {
      // محاولة الطرق المختلفة للحصول على الطلبات المعلقة
      console.log("🔍 طريقة 1: البحث في الدردشات العادية...");
      
      const threadList = await new Promise((resolve, reject) => {
        api.getThreadList(100, null, [], (err, list) => {
          if (err) reject(err);
          else resolve(list);
        });
      });

      console.log(`📊 إجمالي الدردشات: ${threadList.length}`);

      // تصفية المجموعات المعلقة بطرق مختلفة
      let pendingGroups = [];

      // الطريقة الأولى: البحث عن المجموعات غير المشتركة
      const method1 = threadList.filter(thread => 
        thread.isGroup && 
        thread.isSubscribed === false
      );

      // الطريقة الثانية: البحث في مجلد PENDING
      const method2 = threadList.filter(thread => 
        thread.isGroup && 
        thread.folder === "PENDING"
      );

      // الطريقة الثالثة: البحث عن المجموعات التي لم يتم الرد عليها
      const method3 = threadList.filter(thread => 
        thread.isGroup && 
        thread.unreadCount > 0 &&
        thread.isSubscribed === false
      );

      console.log(`📋 الطريقة 1 (غير مشترك): ${method1.length}`);
      console.log(`📋 الطريقة 2 (مجلد معلق): ${method2.length}`);
      console.log(`📋 الطريقة 3 (غير مقروء): ${method3.length}`);

      // دمج النتائج وإزالة المكررات
      pendingGroups = [...method1, ...method2, ...method3];
      const uniqueGroups = pendingGroups.filter((group, index, self) => 
        index === self.findIndex(g => g.threadID === group.threadID)
      );

      console.log(`✅ تم العثور على ${uniqueGroups.length} طلب معلق محتمل`);

      // إذا لم نجد أي طلبات، نحاول الطريقة المباشرة
      if (uniqueGroups.length === 0) {
        console.log("🔍 طريقة 2: البحث المباشر في الطلبات...");
        try {
          // محاولة الحصول على طلبات المراسلة المباشرة
          const messageRequests = await new Promise((resolve, reject) => {
            api.getThreadList(50, null, ["PENDING"], (err, list) => {
              if (err) resolve([]);
              else resolve(list);
            });
          });
          
          console.log(`📨 طلبات المراسلة المباشرة: ${messageRequests.length}`);
          return messageRequests.filter(thread => thread.isGroup);
        } catch (error) {
          console.log("❌ فشل في الحصول على طلبات المراسلة المباشرة");
        }
      }

      return uniqueGroups;

    } catch (error) {
      console.error("❌ خطأ في جلب قائمة الدردشات:", error);
      throw error;
    }
  },

  // دالة قبول المجموعة
  async acceptGroup(api, groupIndex, black, senderID) {
    try {
      if (!this.pendingGroups || groupIndex >= this.pendingGroups.length || groupIndex < 0) {
        return black.reply("❌ رقم المجموعة غير صحيح!");
      }

      const selectedGroup = this.pendingGroups[groupIndex];
      const threadID = selectedGroup.threadID;

      console.log(`🔄 محاولة قبول المجموعة: ${threadID}`);

      // محاولة قبول الطلب بعدة طرق
      let acceptSuccess = false;

      // الطريقة الأولى: استخدام API مباشر
      try {
        await new Promise((resolve, reject) => {
          api.handleMessageRequest(threadID, true, (err) => {
            if (err) {
              console.log("❌ فشل handleMessageRequest:", err);
              reject(err);
            } else {
              console.log("✅ نجح handleMessageRequest");
              resolve();
              acceptSuccess = true;
            }
          });
        });
      } catch (error) {
        console.log("❌ الطريقة الأولى فشلت، جاري المحاولة بطريقة أخرى...");
      }

      // الطريقة الثانية: إرسال رسالة مباشرة (يقبل الطلب تلقائياً)
      if (!acceptSuccess) {
        try {
          await api.sendMessage("✅ تم قبول انضمامكم للبوت", threadID);
          acceptSuccess = true;
          console.log("✅ تم القبول عبر إرسال رسالة");
        } catch (error) {
          console.log("❌ فشل في إرسال رسالة القبول:", error);
        }
      }

      // الطريقة الثالثة: تغيير خصائص المحادثة
      if (!acceptSuccess) {
        try {
          await new Promise((resolve, reject) => {
            api.changeThreadColor("#0084ff", threadID, (err) => {
              if (err) reject(err);
              else resolve();
            });
          });
          acceptSuccess = true;
          console.log("✅ تم القبول عبر تغيير لون المحادثة");
        } catch (error) {
          console.log("❌ فشل في تغيير لون المحادثة:", error);
        }
      }

      // إرسال رسالة الترحيب
      const welcomeMessage = this.getWelcomeMessage();
      const gifs = this.getWelcomeGifs();
      const randomGif = gifs[Math.floor(Math.random() * gifs.length)];

      try {
        const attachment = await axios({
          method: 'GET',
          url: randomGif,
          responseType: 'stream',
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        }).then(res => res.data).catch(() => null);

        await api.sendMessage(
          {
            body: welcomeMessage,
            attachment: attachment
          },
          threadID
        );
        
        console.log("✅ تم إرسال رسالة الترحيب مع الصورة");
      } catch (error) {
        console.log("❌ فشل في إرسال الصورة، محاولة إرسال النص فقط...");
        try {
          await api.sendMessage(welcomeMessage, threadID);
          console.log("✅ تم إرسال رسالة الترحيب (نص فقط)");
        } catch (textError) {
          console.error("❌ فشل في إرسال رسالة الترحيب:", textError);
        }
      }

      // إرسال تأكيد للمطور
      const groupName = selectedGroup.name || selectedGroup.threadName || "مجموعة بدون اسم";
      const statusMsg = acceptSuccess ? "✅ تم قبول المجموعة وإرسال رسالة الترحيب!" : "⚠️ تم إرسال رسالة الترحيب (قد يحتاج قبول يدوي)";
      
      black.reply(`${statusMsg}\n📝 اسم المجموعة: ${groupName}\n🆔 المعرف: ${threadID}`);

      console.log(`✅ تمت معالجة المجموعة: ${threadID}`);

      // إزالة المجموعة من القائمة المعلقة
      this.pendingGroups.splice(groupIndex, 1);

    } catch (error) {
      console.error("❌ خطأ في قبول المجموعة:", error);
      black.reply(`❌ حدث خطأ أثناء قبول المجموعة:\n${error.message || "خطأ غير محدد"}`);
    }
  },

  // دالة رفض المجموعة
  async rejectGroup(api, groupIndex, black, senderID) {
    try {
      if (!this.pendingGroups || groupIndex >= this.pendingGroups.length || groupIndex < 0) {
        return black.reply("❌ رقم المجموعة غير صحيح!");
      }

      const selectedGroup = this.pendingGroups[groupIndex];
      const threadID = selectedGroup.threadID;
      const groupName = selectedGroup.name || selectedGroup.threadName || "مجموعة بدون اسم";

      console.log(`🔄 محاولة رفض المجموعة: ${threadID}`);

      // محاولة رفض الطلب أولاً
      try {
        await new Promise((resolve, reject) => {
          api.handleMessageRequest(threadID, false, (err) => {
            if (err) {
              console.log("❌ فشل handleMessageRequest (reject):", err);
              resolve(); // نكمل حتى لو فشل
            } else {
              console.log("✅ نجح رفض الطلب");
              resolve();
            }
          });
        });
      } catch (error) {
        console.log("❌ فشل في رفض الطلب مباشرة، سنرسل رسالة ونغادر...");
      }

      // إرسال رسالة الرفض والمغادرة
      const rejectMessage = this.getRejectMessage();
      const gifs = this.getRejectGifs();
      const randomGif = gifs[Math.floor(Math.random() * gifs.length)];

      let messageSent = false;

      // محاولة إرسال رسالة الرفض مع الصورة
      try {
        const attachment = await axios({
          method: 'GET',
          url: randomGif,
          responseType: 'stream',
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        }).then(res => res.data).catch(() => null);

        await api.sendMessage(
          {
            body: rejectMessage,
            attachment: attachment
          },
          threadID
        );
        
        messageSent = true;
        console.log("✅ تم إرسال رسالة الرفض مع الصورة");
      } catch (error) {
        console.log("❌ فشل في إرسال الصورة، محاولة إرسال النص فقط...");
        
        try {
          await api.sendMessage(rejectMessage, threadID);
          messageSent = true;
          console.log("✅ تم إرسال رسالة الرفض (نص فقط)");
        } catch (textError) {
          console.log("❌ فشل في إرسال رسالة الرفض:", textError);
        }
      }

      // انتظار ثم مغادرة المجموعة
      setTimeout(() => {
        api.removeUserFromGroup(api.getCurrentUserID(), threadID, (err) => {
          if (err) {
            console.error("❌ خطأ في مغادرة المجموعة:", err);
          } else {
            console.log(`✅ تم رفض ومغادرة المجموعة: ${threadID}`);
          }
        });
      }, messageSent ? 3000 : 1000); // انتظار أطول إذا تم إرسال رسالة

      // إرسال تأكيد للمطور
      const statusMsg = messageSent ? "✅ تم إرسال رسالة الرفض والمغادرة!" : "⚠️ تم المغادرة (فشل في إرسال الرسالة)";
      black.reply(`❌ تم رفض المجموعة: ${groupName}\n${statusMsg}\n🆔 المعرف: ${threadID}`);

      // إزالة المجموعة من القائمة المعلقة
      this.pendingGroups.splice(groupIndex, 1);

    } catch (error) {
      console.error("❌ خطأ في رفض المجموعة:", error);
      black.reply(`❌ حدث خطأ أثناء رفض المجموعة:\n${error.message || "خطأ غير محدد"}`);
    }
  },

  // رسالة الترحيب (من groupJoin.js)
  getWelcomeMessage() {
    return `‌ ⚝      ✦••┈┈┈┈┈┈┈••✦      ⚝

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
  },

  // رسالة الرفض (من leave.js)
  getRejectMessage() {
    return `〔   🪄🎩 آعـڏࢪۆنْآ لُلُمغآدِࢪةّ لُڪنْہ ٱمࢪ آلُلُـۆࢪدِ    〕

金⭒ ︳𝕾̸̷̶ 𝐁͜𝐥𝐚𝐜͡𝐤 𝘛𝘩𝘦 𝘸𝘰𝘳𝘭𝘥
 𝘪𝘴 𝘷𝘦𝘳𝘺 𝘤𝘳𝘶𝘦𝘭 𝕾̸̷̶ 𝘵𝘰 𝘵𝘩𝘦 𝘸𝘦𝘢𝘬


𓆩⚝𓆪 :『 آلَفـًٌٍّ̨̥̬̩ـخـًٌٍّ̨̥̬̩ـآمـًٌٍّ̨̥̬̩ـةّ تـًٌٍّ̨̥̬̩ـغـًٌٍّ̨̥̬̩ـآدٍࢪ  』`;
  },

  // قائمة صور الترحيب
  getWelcomeGifs() {
    return [
      "https://c.top4top.io/p_3504s5fvl0.gif",
      "https://e.top4top.io/p_3504gtkev2.gif",
      "https://f.top4top.io/p_3504l88323.gif",
      "https://l.top4top.io/p_3504m44g20.gif",
      "https://c.top4top.io/p_350483grh3.gif",
      "https://b.top4top.io/p_35048r1i12.gif",
      "https://j.top4top.io/p_3504vu3gk0.gif",
      "https://d.top4top.io/p_35040rp6o1.gif"
    ];
  },

  // قائمة صور الرفض (نفس صور المغادرة)
  getRejectGifs() {
    return [
      "https://c.top4top.io/p_3504s5fvl0.gif",
      "https://e.top4top.io/p_3504gtkev2.gif",
      "https://f.top4top.io/p_3504l88323.gif",
      "https://l.top4top.io/p_3504m44g20.gif",
      "https://c.top4top.io/p_350483grh3.gif",
      "https://b.top4top.io/p_35048r1i12.gif",
      "https://j.top4top.io/p_3504vu3gk0.gif",
      "https://d.top4top.io/p_35040rp6o1.gif"
    ];
  },

  // دالة الحصول على طلبات المراسلة المعلقة
  async getPendingMessageRequests(api) {
    try {
      console.log("🔍 البحث عن طلبات المراسلة المعلقة...");
      
      // محاولة الحصول على طلبات المراسلة من مجلد PENDING
      const pendingList = await new Promise((resolve, reject) => {
        api.getThreadList(50, null, ["PENDING"], (err, list) => {
          if (err) {
            console.log("❌ فشل في الحصول على طلبات المراسلة:", err);
            resolve([]);
          } else {
            resolve(list || []);
          }
        });
      });

      console.log(`📨 تم العثور على ${pendingList.length} طلب مراسلة معلق`);
      
      // تصفية طلبات المراسلة (غير المجموعات)
      const messageRequests = pendingList.filter(thread => !thread.isGroup);
      
      console.log(`💌 طلبات المراسلة الشخصية: ${messageRequests.length}`);
      
      return messageRequests;

    } catch (error) {
      console.error("❌ خطأ في جلب طلبات المراسلة:", error);
      return [];
    }
  },

  // دالة قبول جميع الطلبات
  async acceptAllRequests(api, black, senderID) {
    try {
      console.log("🔄 بدء عملية قبول جميع الطلبات...");
      
      // الحصول على جميع الطلبات المعلقة
      const [pendingGroups, pendingMessages] = await Promise.all([
        this.getPendingGroupRequests(api),
        this.getPendingMessageRequests(api)
      ]);
      
      const allRequests = [...pendingGroups, ...pendingMessages];
      
      if (allRequests.length === 0) {
        return black.reply("✅ لا توجد طلبات معلقة لقبولها!");
      }

      black.reply(`🔄 جاري قبول ${allRequests.length} طلب...`);
      
      let acceptedCount = 0;
      let failedCount = 0;
      
      for (const request of allRequests) {
        try {
          const threadID = request.threadID;
          const isGroup = request.isGroup;
          
          console.log(`🔄 قبول ${isGroup ? 'مجموعة' : 'محادثة'}: ${threadID}`);
          
          // محاولة قبول الطلب
          try {
            await new Promise((resolve, reject) => {
              api.handleMessageRequest(threadID, true, (err) => {
                if (err) {
                  console.log(`❌ فشل handleMessageRequest لـ ${threadID}:`, err);
                  resolve(); // نكمل حتى لو فشل
                } else {
                  console.log(`✅ نجح قبول ${threadID}`);
                  resolve();
                }
              });
            });
          } catch (error) {
            console.log(`❌ فشل في قبول ${threadID} مباشرة`);
          }
          
          // إرسال رسالة ترحيب
          const welcomeMessage = isGroup ? this.getWelcomeMessage() : "✅ أهلاً بك! تم قبول طلب المراسلة";
          
          try {
            await api.sendMessage(welcomeMessage, threadID);
            acceptedCount++;
            console.log(`✅ تم قبول وإرسال ترحيب لـ ${threadID}`);
          } catch (msgError) {
            console.log(`❌ فشل في إرسال رسالة الترحيب لـ ${threadID}`);
            failedCount++;
          }
          
          // انتظار قصير بين الطلبات
          await new Promise(resolve => setTimeout(resolve, 1000));
          
        } catch (error) {
          console.error(`❌ خطأ في معالجة ${request.threadID}:`, error);
          failedCount++;
        }
      }
      
      const resultMessage = `✅ تم الانتهاء من عملية القبول الجماعي:
📊 إجمالي الطلبات: ${allRequests.length}
✅ تم قبولها: ${acceptedCount}
❌ فشل في: ${failedCount}`;
      
      black.reply(resultMessage);
      
    } catch (error) {
      console.error("❌ خطأ في قبول جميع الطلبات:", error);
      black.reply("❌ حدث خطأ أثناء قبول جميع الطلبات. حاول مرة أخرى.");
    }
  },

  // دالة رفض جميع الطلبات
  async rejectAllRequests(api, black, senderID) {
    try {
      console.log("🔄 بدء عملية رفض جميع الطلبات...");
      
      // الحصول على جميع الطلبات المعلقة
      const [pendingGroups, pendingMessages] = await Promise.all([
        this.getPendingGroupRequests(api),
        this.getPendingMessageRequests(api)
      ]);
      
      const allRequests = [...pendingGroups, ...pendingMessages];
      
      if (allRequests.length === 0) {
        return black.reply("✅ لا توجد طلبات معلقة لرفضها!");
      }

      black.reply(`🔄 جاري رفض ${allRequests.length} طلب...`);
      
      let rejectedCount = 0;
      let failedCount = 0;
      
      for (const request of allRequests) {
        try {
          const threadID = request.threadID;
          const isGroup = request.isGroup;
          
          console.log(`🔄 رفض ${isGroup ? 'مجموعة' : 'محادثة'}: ${threadID}`);
          
          // محاولة رفض الطلب
          try {
            await new Promise((resolve, reject) => {
              api.handleMessageRequest(threadID, false, (err) => {
                if (err) {
                  console.log(`❌ فشل handleMessageRequest (reject) لـ ${threadID}:`, err);
                  resolve(); // نكمل حتى لو فشل
                } else {
                  console.log(`✅ نجح رفض ${threadID}`);
                  resolve();
                }
              });
            });
          } catch (error) {
            console.log(`❌ فشل في رفض ${threadID} مباشرة`);
          }
          
          // إرسال رسالة رفض للمجموعات فقط
          if (isGroup) {
            try {
              const rejectMessage = this.getRejectMessage();
              await api.sendMessage(rejectMessage, threadID);
              
              // انتظار ثم مغادرة المجموعة
              setTimeout(() => {
                api.removeUserFromGroup(api.getCurrentUserID(), threadID, (err) => {
                  if (err) {
                    console.error(`❌ خطأ في مغادرة المجموعة ${threadID}:`, err);
                  } else {
                    console.log(`✅ تم رفض ومغادرة المجموعة: ${threadID}`);
                  }
                });
              }, 2000);
              
            } catch (msgError) {
              console.log(`❌ فشل في إرسال رسالة الرفض لـ ${threadID}`);
            }
          }
          
          rejectedCount++;
          console.log(`✅ تم رفض ${threadID}`);
          
          // انتظار قصير بين الطلبات
          await new Promise(resolve => setTimeout(resolve, 1500));
          
        } catch (error) {
          console.error(`❌ خطأ في معالجة ${request.threadID}:`, error);
          failedCount++;
        }
      }
      
      const resultMessage = `✅ تم الانتهاء من عملية الرفض الجماعي:
📊 إجمالي الطلبات: ${allRequests.length}
❌ تم رفضها: ${rejectedCount}
⚠️ فشل في: ${failedCount}`;
      
      black.reply(resultMessage);
      
    } catch (error) {
      console.error("❌ خطأ في رفض جميع الطلبات:", error);
      black.reply("❌ حدث خطأ أثناء رفض جميع الطلبات. حاول مرة أخرى.");
    }
  }
};