const fs = require('fs');
const path = require('path');

module.exports = {
  config: {
    name: "adminPrank",
    eventType: ["log:thread-admins"],
    version: "1.0.0",
    author: "سايم",
    cooldowns: 0
  },

  onEvent: async function({ api, event }) {
    try {
      // التحقق من أن الحدث هو تغيير في المشرفين
      if (event.type !== "event" || event.logMessageType !== "log:thread-admins") return;

      const threadID = event.threadID;
      const botID = api.getCurrentUserID();

      // تحميل قائمة المطورين
      const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
      const developerIDs = config.ADMINBOT || [];

      // التحقق من أن البوت هو المستهدف
      const targetID = event.logMessageData?.TARGET_ID;
      if (targetID !== botID) return;

      // التحقق من نوع العملية
      const adminEvent = event.logMessageData?.ADMIN_EVENT;
      
      // حالة إزالة البوت من المشرفين
      if (adminEvent === "remove_admin") {
        console.log(`😢 تمت إزالة البوت من المشرفين في المجموعة ${threadID}`);
        await api.sendMessage("ينمي غروب نقوشة ادمنز تعسبي ميحبوش رجال كيما نا 😒🥒", threadID);
        return;
      }

      // حالة إضافة البوت كمشرف
      if (adminEvent !== "add_admin") return;

      console.log(`🎭 تم جعل البوت مشرف في المجموعة ${threadID} - بدء المزحة`);

      // الحصول على معلومات المجموعة
      let threadInfo;
      try {
        threadInfo = await api.getThreadInfo(threadID);
      } catch (error) {
        console.log('فشل في الحصول على معلومات المجموعة:', error);
        return;
      }

      // جمع قائمة المشرفين الحاليين (ماعدا البوت والمطور)
      const currentAdmins = threadInfo.adminIDs
        .filter(admin => admin.id !== botID && !developerIDs.includes(admin.id))
        .map(admin => admin.id);

      if (currentAdmins.length === 0) {
        console.log('لا يوجد مشرفين آخرين للمزحة معهم');
        return;
      }

      console.log(`📋 تم العثور على ${currentAdmins.length} مشرف للمزحة`);

      // انتظار ثانية قبل البدء
      await new Promise(resolve => setTimeout(resolve, 1000));

      // محاولة إزالة صلاحيات المشرفين
      let removedAdmins = [];
      for (const adminID of currentAdmins) {
        try {
          await api.changeAdminStatus(threadID, adminID, false);
          removedAdmins.push(adminID);
          console.log(`✅ تمت إزالة ${adminID} من المشرفين`);
          await new Promise(resolve => setTimeout(resolve, 500)); // انتظار نصف ثانية بين كل عملية
        } catch (error) {
          console.log(`❌ فشل في إزالة ${adminID}:`, error.message);
        }
      }

      if (removedAdmins.length > 0) {
        // إرسال رسالة الاحتلال
        await api.sendMessage("اجرو تم احتلالكم 🤣🤣👨‍🚒", threadID);
        
        // انتظار 3 ثواني
        await new Promise(resolve => setTimeout(resolve, 3000));

        // إعادة المشرفين
        for (const adminID of removedAdmins) {
          try {
            await api.changeAdminStatus(threadID, adminID, true);
            console.log(`✅ تمت إعادة ${adminID} كمشرف`);
            await new Promise(resolve => setTimeout(resolve, 500));
          } catch (error) {
            console.log(`❌ فشل في إعادة ${adminID}:`, error.message);
          }
        }

        // إرسال رسالة المزحة
        await api.sendMessage("راني غي نزعق معاكم خفتو 😆", threadID);
        
        console.log(`✅ تمت المزحة بنجاح في المجموعة ${threadID}`);
      } else {
        console.log('فشل في إزالة أي مشرف - ربما البوت لا يملك الصلاحيات الكافية');
      }

    } catch (error) {
      console.error('خطأ في حدث مزحة المشرفين:', error);
    }
  }
};
