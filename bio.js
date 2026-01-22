module.exports.config = {
  name: "بايو",
  KJ: ["bio", "about", "profile", "وصف"],
  Auth: 0, // متاح للجميع
  Owner: false,
  Info: "تغيير بايو/وصف حساب البوت",
  Hide: false,
  Class: "عام",
  How: "*بايو [النص الجديد للبايو]",
  Time: 3
};

module.exports.onType = async function ({ api, event, args, black }) {
  try {
    if (args.length === 0) {
      return black.reply(`✏️ كيفية استخدام أمر البايو:

🔹 *بايو [النص] - تغيير بايو حساب البوت

أمثلة:
*بايو 𓆩⚝𓆪 Black Bot Developer ⚝𓆪𓆩
*بايو 🤖 مطور البوت الأسود | نظام ذكي متطور
*بايو ⚝ سايم - مطور عربي ⚝

📋 ملاحظات:
• يمكن استخدام الرموز والإيموجي
• تجنب النصوص الطويلة جداً
• متاح لجميع المستخدمين
• قد يستغرق ظهور التحديث بضع دقائق`);
    }

    const newBio = args.join(" ");

    if (!newBio || newBio.trim() === "") {
      return black.reply("❌ يرجى كتابة النص الجديد للبايو!");
    }

    if (newBio.length > 500) {
      return black.reply(`⚠️ النص طويل جداً! 

📏 طول النص الحالي: ${newBio.length} حرف
📏 الحد الأقصى المسموح: 500 حرف

💡 يرجى تقصير النص والمحاولة مرة أخرى`);
    }

    await handleBioChange(api, newBio, black, event);

  } catch (error) {
    console.error('خطأ في أمر البايو:', error);
    return black.reply(`❌ حدث خطأ: ${error.message}`);
  }
};

// دالة تغيير البايو محسنة
async function handleBioChange(api, newBio, black, event) {
  try {
    black.reply("✏️ جاري تحديث البايو...");

    const currentTime = new Date().toLocaleString('ar-EG', { 
      timeZone: 'Africa/Cairo',
      year: 'numeric',
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    let bioUpdated = false;

    // الطريقة الأولى: changeBio API
    try {
      if (api.changeBio && typeof api.changeBio === 'function') {
        await new Promise((resolve, reject) => {
          api.changeBio(newBio, (err) => {
            if (err) {
              console.error('خطأ في changeBio:', err);
              reject(err);
              return;
            }

            black.reply(`✅ تم تحديث البايو بنجاح!

📝 البايو الجديد: ${newBio}
📏 طول النص: ${newBio.length} حرف
⏰ وقت التحديث: ${currentTime}
👁️ الحالة: تم التحديث

ℹ️ قد يستغرق ظهور التحديث بضع دقائق في الحساب
🔄 يمكن التحقق من البايو عبر عرض ملف البوت الشخصي`);
            bioUpdated = true;
            resolve();
          });
        });
      }
    } catch (error) {
      console.log('changeBio غير متاح، محاولة طريقة بديلة...');
    }

    // الطريقة الثانية: changeAbout API  
    if (!bioUpdated) {
      try {
        if (api.changeAbout && typeof api.changeAbout === 'function') {
          await new Promise((resolve, reject) => {
            api.changeAbout(newBio, (err) => {
              if (err) {
                console.error('خطأ في changeAbout:', err);
                reject(err);
                return;
              }

              black.reply(`✅ تم تحديث الوصف بنجاح!

📝 الوصف الجديد: ${newBio}
📏 طول النص: ${newBio.length} حرف
⏰ وقت التحديث: ${currentTime}
👁️ الحالة: تم التحديث عبر changeAbout

ℹ️ تم استخدام API بديل للتحديث
🔄 قد يظهر التحديث في قسم "حول" بدلاً من البايو الرئيسي`);
              bioUpdated = true;
              resolve();
            });
          });
        }
      } catch (error) {
        console.log('changeAbout غير متاح أيضاً...');
      }
    }

    // الطريقة الثالثة: محاولة تحديث معلومات الملف الشخصي
    if (!bioUpdated) {
      try {
        const userID = api.getCurrentUserID();
        
        if (userID) {
          // حفظ البايو الجديد لتحديث يدوي
          const fs = require('fs');
          const path = require('path');
          
          const bioFile = path.join(__dirname, '../data/bot_bio.json');
          const bioData = {
            content: newBio,
            timestamp: new Date().toISOString(),
            updatedBy: event.senderID || 'مجهول',
            length: newBio.length,
            status: 'pending_manual_update'
          };

          // التأكد من وجود مجلد البيانات
          const dataDir = path.dirname(bioFile);
          if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
          }

          fs.writeFileSync(bioFile, JSON.stringify(bioData, null, 2), 'utf8');

          black.reply(`📋 تم حفظ البايو الجديد للتحديث اليدوي!

📝 البايو المطلوب: ${newBio}
📏 طول النص: ${newBio.length} حرف
💾 مُحفوظ في: قاعدة بيانات البايو
⏰ وقت الحفظ: ${currentTime}

💡 خطوات التحديث اليدوي:
1. انتقل إلى ملف البوت الشخصي
2. اضغط على "تعديل الملف الشخصي"
3. انسخ النص المحفوظ أعلاه
4. ضعه في قسم البايو/الوصف
5. احفظ التغييرات

🔧 سبب عدم التحديث التلقائي: قيود Facebook API
📱 البايو محفوظ ويمكن الوصول إليه عبر أوامر أخرى`);

        } else {
          throw new Error('لم أتمكن من الحصول على معرف البوت');
        }

      } catch (saveError) {
        console.error('خطأ في حفظ البايو:', saveError);
        black.reply(`⚠️ لم أتمكن من تحديث البايو تلقائياً

📝 البايو المطلوب: ${newBio}
📏 طول النص: ${newBio.length} حرف

💡 التحديث اليدوي:
1. انسخ النص أعلاه
2. انتقل لصفحة البوت الشخصية
3. عدّل البايو/الوصف يدوياً
4. الصق النص المنسوخ
5. احفظ التغييرات

🔧 الأسباب المحتملة:
• قيود Facebook API على التحديث التلقائي
• عدم توفر صلاحيات تحديث الملف الشخصي
• مشاكل في الاتصال

🎯 الحل: تحديث البايو يدوياً كما هو موضح أعلاه`);
      }
    }

  } catch (error) {
    console.error('خطأ عام في تحديث البايو:', error);
    return black.reply(`❌ فشل في تحديث البايو: ${error.message}

💡 نصائح لحل المشكلة:
• تأكد من صحة صلاحيات البوت
• جرب نصاً أقصر (أقل من 200 حرف)
• تجنب الرموز الخاصة المحظورة
• تأكد من الاتصال بالإنترنت
• قد تحتاج لتحديث البايو يدوياً

📝 النص المطلوب: ${newBio}
🎯 يمكنك نسخ النص أعلاه واستخدامه يدوياً`);
  }
}