module.exports = {
  config: {
    name: "هلاك",
    KJ: ["halak", "doom"],
    Auth: 3,
    Owner: "سايم",
    Info: "نظام الهلاك الشامل - محصور بالأدمن",
    Hide: false,
    Class: "هجوم",
    How: "هلاك - لبدء النظام (للأدمن فقط)",
    Time: 0
  },

  onType: async function({ api, message, args, black }) {
    const { senderID, threadID } = message;
    
    // التحقق من صلاحيات الإدارة
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const adminIDs = config.ADMINBOT || [];
    
    if (!adminIDs.includes(senderID)) {
      return; // لا رد على غير الإدارة
    }

    // تهيئة المتغيرات العامة
    if (!global.halakSystem) {
      global.halakSystem = {
        activeTargets: {},
        messageVariations: [
          `𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝗡-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𝙀-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𝙆-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝘼-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙎-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙈-𐎅𐏍🟣-ⵣ-👾𒉺-𖢣-𝙊-𐎅𐏍🟣-ⵣ-👾𒉺𖢣-𝙆-𐎅𐏍🟣-ⵣ-👾

➥ 𝑺𝑨𝑰𝑴  -  𝑹𝑨𝑰𝒁𝑶 ⵣ`
        ],
        nicknameVariations: [
          "👨‍✈️☠️الجنرال🔥🇪🇸سايم️.يہبہؤڷ ب͛ب͛ڪسًمہ🙇‍♀️🍑{NAME}🤰🥒"
        ],
        inactivityMessages: [
          "اين هروب يےـآولد آل𝑲ےـ7️⃣ےـ♠𝒃ے🎬ـة 🤣🤣  شِــۦٰ۪۬ۦٰ۪۬ـᬼ҉⍣⃟ـــ𝜞ࢪمِۘــٚـ‹̷ٰٖ🔥٭̷ٰٖ›ــٚـمـ૭طٛـــ꯭​​​​​​​​​​​​​​​​​​​​​​​​​​​​​​​🥊ــ۬ꦿ ــةۘةۘ تعبد هروب",
          "تنفس͛س͛س͛س͛س͛ اين هࢪوب؟؟؟"
        ],
        lastActivity: {},
        nameProtection: {}
      };
    }

    const command = args[0]?.toLowerCase();

    // أمر "لاست" - عرض قائمة المحادثات
    if (command === "لاست") {
      try {
        const threads = await api.getThreadList(100, null, ["INBOX"]);
        let list = "📋 قائمة المحادثات المتاحة:\n\n";
        
        threads.forEach((thread, index) => {
          const name = thread.name || "محادثة خاصة";
          list += `${index + 1}. ${name}\n`;
        });
        
        list += "\n✍️ اكتب رقم المحادثة لبدء الهلاك";
        
        // حفظ القائمة للاستخدام لاحقاً
        global.halakSystem.threadList = threads;
        
        return black.send(list);
      } catch (error) {
        console.error("خطأ في جلب القائمة:", error);
      }
      return;
    }

    // أمر "اضافة جدد" - إضافة رسالة جديدة
    if (message.body.includes("اضافة جدد 2")) {
      const newNickname = message.body.split("اضافة جدد 2")[1]?.trim();
      if (newNickname) {
        global.halakSystem.nicknameVariations.push(newNickname);
        return black.send(`✅ تم إضافة كنية جديدة (المجموع: ${global.halakSystem.nicknameVariations.length})`);
      }
      return;
    }

    if (message.body.includes("اضافة جدد")) {
      const newMessage = message.body.split("اضافة جدد")[1]?.trim();
      if (newMessage) {
        global.halakSystem.messageVariations.push(newMessage);
        return black.send(`✅ تم إضافة رسالة جديدة (المجموع: ${global.halakSystem.messageVariations.length})`);
      }
      return;
    }

    // أمر "بدء" - بدء الهجوم على محادثة محددة
    if (command === "بدء") {
      const targetName = args.slice(1).join(" ");
      if (!targetName) {
        return black.send("⚠️ أدخل اسم الشخص المستهدف");
      }

      const selectedIndex = parseInt(args[args.length - 2]) - 1;
      
      if (!global.halakSystem.threadList || selectedIndex < 0) {
        return black.send("⚠️ اختر محادثة من القائمة أولاً");
      }

      const targetThread = global.halakSystem.threadList[selectedIndex];
      if (!targetThread) {
        return black.send("⚠️ رقم محادثة غير صحيح");
      }

      // إرسال رسالة (لا يهم إذا فشلت) ثم تنفيذ الهجوم
      black.send("يتم المعالجة...... ✓ دمار قيد العمل").catch(() => {});

      startHalakAttack(api, targetThread.threadID, targetName, senderID);
      return;
    }

    // إذا كان رقم (اختيار محادثة)
    const threadIndex = parseInt(args[0]) - 1;
    if (!isNaN(threadIndex) && global.halakSystem.threadList) {
      const selectedThread = global.halakSystem.threadList[threadIndex];
      if (selectedThread) {
        return black.send(`✅ تم اختيار: ${selectedThread.name || "محادثة خاصة"}\n\n✍️ اكتب: بدء [اسم الشخص]`);
      }
    }

    // إذا كان معرف مستخدم مباشر
    if (/^\d+$/.test(args[0])) {
      const targetID = args[0];
      const targetName = args.slice(1).join(" ") || "الضحية";
      
      // إرسال رسالة (لا يهم إذا فشلت) ثم تنفيذ الهجوم
      black.send("يتم المعالجة...... ✓ دمار قيد العمل").catch(() => {});
      
      startHalakAttack(api, targetID, targetName, senderID);
      return;
    }
  }
};

// دالة بدء الهجوم
async function startHalakAttack(api, targetID, targetName, adminID) {
  const system = global.halakSystem;
  
  // إيقاف أي هجوم سابق على نفس الهدف
  if (system.activeTargets[targetID]) {
    clearInterval(system.activeTargets[targetID].mainInterval);
    clearInterval(system.activeTargets[targetID].checkInterval);
  }

  // الحصول على معلومات المحادثة
  try {
    const threadInfo = await api.getThreadInfo(targetID);
    
    // حفظ الأسماء الأصلية
    system.nameProtection[targetID] = {
      originalName: threadInfo.threadName,
      targetNickname: system.nicknameVariations[0].replace("{NAME}", targetName)
    };

    // تغيير اسم المجموعة وكنيات الأعضاء
    if (threadInfo.isGroup) {
      try {
        await api.setTitle(targetName, targetID);
      } catch (e) {}

      // تغيير كنيات جميع الأعضاء
      const participants = threadInfo.participantIDs;
      for (const participantID of participants) {
        try {
          const nickname = system.nicknameVariations[Math.floor(Math.random() * system.nicknameVariations.length)].replace("{NAME}", targetName);
          await api.changeNickname(nickname, targetID, participantID);
          await new Promise(resolve => setTimeout(resolve, 2000));
        } catch (e) {}
      }
    }
  } catch (error) {
    console.error("خطأ في تغيير الأسماء:", error);
  }

  // تهيئة تتبع النشاط
  system.lastActivity[targetID] = Date.now();

  // إرسال الرسائل كل 4 ثواني
  const mainInterval = setInterval(async () => {
    try {
      const randomMessage = system.messageVariations[Math.floor(Math.random() * system.messageVariations.length)];
      
      // إرسال مع منشن صامت
      await api.sendMessage({
        body: randomMessage,
        mentions: [{
          tag: "/صامت",
          id: targetID
        }]
      }, targetID);
      
      system.lastActivity[targetID] = Date.now();
    } catch (error) {
      console.error("خطأ في إرسال الرسالة:", error);
    }
  }, 4000);

  // فحص النشاط كل 10 ثواني
  const checkInterval = setInterval(async () => {
    const timeSinceLastActivity = Date.now() - system.lastActivity[targetID];
    
    // إذا لم يرسل أحد لمدة 15 ثانية
    if (timeSinceLastActivity > 15000) {
      try {
        const randomInactivityMsg = system.inactivityMessages[Math.floor(Math.random() * system.inactivityMessages.length)];
        await api.sendMessage(randomInactivityMsg, targetID);
        system.lastActivity[targetID] = Date.now();
      } catch (error) {
        console.error("خطأ في رسالة الخمول:", error);
      }
    }
  }, 10000);

  // حفظ المؤقتات
  system.activeTargets[targetID] = {
    mainInterval,
    checkInterval,
    targetName
  };
}

// حماية الأسماء من التغيير
if (!global.halakNameProtectionHandler) {
  global.halakNameProtectionHandler = true;
  
  // سيتم التعامل مع هذا في main.js عبر handleProtectionEvents
}
