module.exports = {
  config: {
    name: "اضف",
    KJ: ["add", "اضافة", "ضيف"],
    Auth: 1,
    Owner: "سايم",
    Info: "إضافة شخص للمجموعة بالمعرف أو الرابط (يدعم الصفحات والملفات الشخصية)",
    Hide: false,
    Class: "المشرفين",
    How: "اضف [معرف أو رابط الحساب/الصفحة]",
    Time: 0
  },

  onType: async function({ api, message, black, args }) {
    const { threadID } = message;

    const extractUserID = (input) => {
      if (!input) return null;
      
      input = input.trim();
      
      if (/^\d+$/.test(input)) {
        return input;
      }
      
      try {
        let match;
        
        match = input.match(/profile\.php\?id=(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/facebook\.com\/(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/fb\.com\/(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/\/pages\/[^\/]+\/(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/page_id=(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/story\.php\?.*?id=(\d+)/);
        if (match && match[1]) return match[1];
        
        match = input.match(/(\d{10,})/);
        if (match && match[1]) return match[1];
        
      } catch (e) {
        console.log("خطأ في استخراج المعرف:", e.message);
      }
      
      return null;
    };

    try {
      if (!args[0]) {
        return black.reply("⚠️ يرجى إدخال معرف أو رابط الشخص/الصفحة المراد إضافتها\n\n📝 مثال:\n• اضف 123456789\n• اضف https://facebook.com/123456789");
      }

      const userIDs = [];
      const fullInput = args.join(" ");
      
      const links = fullInput.match(/https?:\/\/[^\s]+/g) || [];
      for (const link of links) {
        const id = extractUserID(link);
        if (id && !userIDs.includes(id)) {
          userIDs.push(id);
        }
      }
      
      for (const arg of args) {
        if (!arg.startsWith("http")) {
          const id = extractUserID(arg);
          if (id && !userIDs.includes(id)) {
            userIDs.push(id);
          }
        }
      }
      
      if (userIDs.length === 0) {
        return black.reply("❌ لم أتمكن من استخراج معرف صالح\n\n📝 تأكد من إدخال:\n• معرف رقمي (مثل: 123456789)\n• أو رابط الملف الشخصي/الصفحة");
      }

      let successCount = 0;
      let failedIDs = [];
      
      await black.reply(`⏳ جاري إضافة ${userIDs.length} شخص...`);
      
      for (let i = 0; i < userIDs.length; i++) {
        const userID = userIDs[i];
        
        try {
          await api.addUserToGroup(userID, threadID);
          successCount++;
          
          if (i < userIDs.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 1500));
          }
        } catch (addError) {
          console.log(`فشل إضافة ${userID}:`, addError.message || addError);
          failedIDs.push(userID);
        }
      }

      if (successCount > 0 && failedIDs.length === 0) {
        black.reply(`✅ تمت إضافة ${successCount} شخص بنجاح!`);
      } else if (successCount > 0 && failedIDs.length > 0) {
        black.reply(`✅ تمت إضافة ${successCount} شخص\n❌ فشل إضافة ${failedIDs.length}: ${failedIDs.join(", ")}`);
      } else {
        black.reply(`❌ فشلت الإضافة\n\n💡 الأسباب المحتملة:\n• الشخص ليس صديقاً للبوت\n• الشخص حظر الإضافة للمجموعات\n• المعرف غير صحيح\n• الصفحات لا يمكن إضافتها للمجموعات`);
      }

    } catch (error) {
      console.error("خطأ في أمر الإضافة:", error);
      black.reply("❌ حدث خطأ أثناء الإضافة");
    }
  }
};
