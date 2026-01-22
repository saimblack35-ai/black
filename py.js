module.exports = {
  config: {
    name: "py",
    KJ: ["نشر", "منشور", "بايو", "post", "bio"],
    Auth: 3, // للمطور الرئيسي فقط
    Owner: "سايم",
    Info: "نشر منشورات أو تغيير البايو في حساب البوت - محصور بالمطور وأدمن البوت",
    Hide: false,
    Class: "مطور",
    How: "*py منشور [النص] أو *py بايو [النص] (للمطور وأدمن البوت فقط)",
    Time: 5
  },

  onType: async function ({ api, event, args, black }) {
    const { senderID } = event;
    
    // المطورون المعتمدون فقط
    const fs = require('fs');
    const path = require('path');
    const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
    const developerIDs = config.ADMINBOT || [];
    
    // تحقق من الصلاحية
    if (!developerIDs.includes(senderID)) {
      return black.reply(`⛔ هذا الأمر محصور بالإدارة المعتمدة فقط!

🔒 المصرح لهم:
• إدارة البوت المعتمدة

❌ غير مسموح لك باستخدام هذا الأمر

💡 هذا الأمر يتحكم في حساب البوت الشخصي ولذلك محصور بالإدارة المعتمدة`);
    }
    
    try {
      if (args.length < 2) {
        return black.reply(`📝 استخدام الأمر:

🔹 *py منشور [النص] - نشر منشور في حساب البوت
🔹 *py بايو [النص] - تغيير البايو

مثال:
*py منشور مرحباً بكم في صفحة البوت الأسود!
*py بايو 𓆩⚝𓆪 Black Bot Developer ⚝𓆪𓆩`);
      }

      const action = args[0].toLowerCase();
      const text = args.slice(1).join(" ");

      if (!text || text.trim() === "") {
        return black.reply("❌ يرجى كتابة النص المطلوب!");
      }

      switch (action) {
        case "منشور":
        case "post":
          await handlePost(api, text, black);
          break;
          
        case "بايو":
        case "bio":
          await handleBio(api, text, black);
          break;
          
        default:
          return black.reply(`❌ إجراء غير مدعوم: ${action}

الإجراءات المتاحة:
🔹 منشور - نشر منشور
🔹 بايو - تغيير البايو`);
      }

    } catch (error) {
      console.error('خطأ في أمر PY:', error);
      return black.reply(`❌ حدث خطأ: ${error.message}`);
    }
  }
};

// دالة نشر منشور
async function handlePost(api, text, black) {
  try {
    black.reply("📝 جاري نشر المنشور...");

    // محاولة نشر المنشور بطرق مختلفة
    try {
      // الطريقة الأولى: استخدام createPost إذا كان متاحاً
      if (api.createPost && typeof api.createPost === 'function') {
        api.createPost(text, (err, postID) => {
          if (err) {
            console.error('خطأ في createPost:', err);
            tryAlternativePost(api, text, black);
            return;
          }

          black.reply(`✅ تم نشر المنشور بنجاح!

📝 النص: ${text}
🆔 معرف المنشور: ${postID || 'غير متاح'}
⏰ الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

🔗 يمكنك عرض المنشور في timeline البوت`);
        });
      } else {
        // استخدام طريقة بديلة
        tryAlternativePost(api, text, black);
      }

    } catch (error) {
      console.error('خطأ في نشر المنشور:', error);
      tryAlternativePost(api, text, black);
    }

  } catch (error) {
    console.error('خطأ عام في نشر المنشور:', error);
    return black.reply(`❌ فشل في نشر المنشور: ${error.message}`);
  }
}

// طريقة بديلة لنشر المنشور
function tryAlternativePost(api, text, black) {
  try {
    // محاولة إرسال رسالة لنفس البوت كمنشور
    const userID = api.getCurrentUserID();
    
    if (userID) {
      api.sendMessage(`📢 منشور جديد من البوت:

${text}

⏰ ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

#BlackBot #سايم`, userID, (err) => {
        if (err) {
          console.error('خطأ في الطريقة البديلة:', err);
          black.reply(`⚠️ لم أتمكن من نشر المنشور تلقائياً

📝 النص المطلوب نشره:
${text}

💡 يمكنك نسخ النص ونشره يدوياً في حساب البوت

🔧 السبب: قيود Facebook API على النشر التلقائي`);
          return;
        }

        black.reply(`✅ تم إرسال المنشور كرسالة شخصية للبوت!

📝 النص: ${text}
📱 تم الإرسال إلى: معرف البوت
⏰ الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

ℹ️ بسبب قيود Facebook، تم إرسال المحتوى كرسالة بدلاً من منشور عام`);
      });
    } else {
      black.reply(`❌ لم أتمكن من الحصول على معرف البوت

💡 يرجى المحاولة لاحقاً أو نشر المحتوى يدوياً:
${text}`);
    }

  } catch (error) {
    console.error('خطأ في الطريقة البديلة:', error);
    black.reply(`❌ فشل في نشر المنشور: ${error.message}

💡 نصائح:
- تأكد من صحة اتصال البوت
- جرب نصاً أقصر
- قد تحتاج لنشر المحتوى يدوياً`);
  }
}

// دالة تغيير البايو
async function handleBio(api, text, black) {
  try {
    black.reply("✏️ جاري تحديث البايو...");

    // تحديث البايو
    if (api.changeBio && typeof api.changeBio === 'function') {
      api.changeBio(text, (err) => {
        if (err) {
          console.error('خطأ في تحديث البايو:', err);
          
          // محاولة بديلة باستخدام API مختلف
          if (api.changeAbout && typeof api.changeAbout === 'function') {
            api.changeAbout(text, (err2) => {
              if (err2) {
                return black.reply(`❌ فشل في تحديث البايو: ${err.message || 'خطأ غير معروف'}

💡 نصائح:
- تأكد من أن النص ليس طويلاً جداً
- تجنب الرموز الخاصة المحظورة
- تأكد من صحة صلاحيات البوت`);
              }

              black.reply(`✅ تم تحديث البايو بنجاح!

📝 البايو الجديد: ${text}
⏰ الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

ℹ️ قد يستغرق ظهور التحديث بضع دقائق`);
            });
          } else {
            return black.reply(`❌ فشل في تحديث البايو: ${err.message || 'خطأ غير معروف'}`);
          }
          return;
        }

        black.reply(`✅ تم تحديث البايو بنجاح!

📝 البايو الجديد: ${text}
⏰ الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

ℹ️ قد يستغرق ظهور التحديث بضع دقائق`);
      });
    } else {
      return black.reply("❌ وظيفة تحديث البايو غير متوفرة في API الحالي");
    }

  } catch (error) {
    console.error('خطأ في تحديث البايو:', error);
    
    return black.reply(`❌ فشل في تحديث البايو: ${error.message}

💡 نصائح لحل المشكلة:
- تأكد من صحة صلاحيات البوت
- جرب نصاً أقصر
- تأكد من الاتصال بالإنترنت

📝 النص المطلوب: ${text}
💡 يمكنك نسخ النص أعلاه ووضعه يدوياً في البايو`);
  }
}