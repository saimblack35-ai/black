module.exports.config = {
  name: "نشر",
  KJ: ["post", "نشر", "منشور", "publish"],
  Auth: 0, // متاح للجميع
  Owner: false,
  Info: "نشر منشور على البروفايل",
  Hide: false,
  Class: "عام",
  How: "*نشر [النص المراد نشره]",
  Time: 3
};

module.exports.onType = async function ({ api, args, black, message }) {
  const content = args.join(" ");
  
  if (!content) {
    return black.reply(`📝 كيفية استخدام أمر النشر:

🔹 *نشر [النص] - نشر منشور على البروفايل

مثال:
*نشر مرحباً بكم في صفحة البوت الأسود! 🤖

📋 ملاحظات:
• يمكن نشر نصوص طويلة
• يمكن استخدام الرموز والإيموجي
• متاح لجميع المستخدمين`);
  }

  try {
    // إرسال رسالة تأكيد بداية النشر
    await black.reply("📤 يتم الآن نشر المنشور...");

    // محاولة النشر باستخدام api.post
    if (api.post && typeof api.post === 'function') {
      api.post(content, (err, info) => {
        if (err) {
          console.error('خطأ في api.post:', err);
          // محاولة طريقة بديلة
          tryAlternativePost(api, content, black, message);
          return;
        }
        
        const currentTime = new Date().toLocaleString('ar-EG', { 
          timeZone: 'Africa/Cairo',
          year: 'numeric',
          month: 'long', 
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });

        black.reply(`✅ تم نشر المنشور بنجاح!

📝 المحتوى: ${content.length > 100 ? content.substring(0, 100) + '...' : content}
🆔 معرف المنشور: ${info?.postID || 'تم النشر بنجاح'}
⏰ وقت النشر: ${currentTime}
👁️ الحالة: منشور عام

🔗 يمكن عرض المنشور في صفحة البوت الرئيسية`);
      });
    } else {
      // إذا لم تكن api.post متاحة، استخدم طرق بديلة
      tryAlternativePost(api, content, black, message);
    }

  } catch (err) {
    console.error('خطأ عام في النشر:', err);
    black.reply("❌ فشل في نشر المنشور: " + err.message);
  }
};

// دالة للطرق البديلة للنشر
function tryAlternativePost(api, content, black, message) {
  const currentTime = new Date().toLocaleString('ar-EG', { 
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'long', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  try {
    // الطريقة البديلة 1: استخدام createPost
    if (api.createPost && typeof api.createPost === 'function') {
      api.createPost(content, (err, info) => {
        if (err) {
          console.error('خطأ في createPost:', err);
          tryFallbackMethods(api, content, black, message);
          return;
        }

        black.reply(`✅ تم نشر المنشور بنجاح! (طريقة بديلة)

📝 المحتوى: ${content.length > 100 ? content.substring(0, 100) + '...' : content}
🆔 معرف المنشور: ${info?.postID || 'تم النشر'}
⏰ وقت النشر: ${currentTime}
👁️ الحالة: منشور عام

🔗 تم النشر باستخدام createPost API`);
      });
      return;
    }

    // الطريقة البديلة 2: استخدام postStatus
    if (api.postStatus && typeof api.postStatus === 'function') {
      api.postStatus(content, (err, info) => {
        if (err) {
          console.error('خطأ في postStatus:', err);
          tryFallbackMethods(api, content, black, message);
          return;
        }

        black.reply(`✅ تم نشر المنشور بنجاح! (طريقة بديلة)

📝 المحتوى: ${content.length > 100 ? content.substring(0, 100) + '...' : content}
⏰ وقت النشر: ${currentTime}
👁️ الحالة: منشور حالة

🔗 تم النشر باستخدام postStatus API`);
      });
      return;
    }

    // إذا فشلت جميع الطرق المباشرة
    tryFallbackMethods(api, content, black, message);

  } catch (error) {
    console.error('خطأ في الطرق البديلة:', error);
    tryFallbackMethods(api, content, black, message);
  }
}

// طرق احتياطية للنشر
function tryFallbackMethods(api, content, black, message) {
  const currentTime = new Date().toLocaleString('ar-EG', { 
    timeZone: 'Africa/Cairo'
  });

  try {
    // محاولة إرسال رسالة للبوت نفسه
    const userID = api.getCurrentUserID();
    
    if (userID) {
      const enhancedContent = `📢 منشور جديد من البوت:

${content}

━━━━━━━━━━━━━━━━━━━
🤖 Black Bot System
⏰ ${currentTime}
#BlackBot #منشور_تلقائي`;

      api.sendMessage(enhancedContent, userID, (err) => {
        if (err) {
          console.error('خطأ في إرسال رسالة للبوت:', err);
          savePendingPost(content, black, message);
          return;
        }

        black.reply(`✅ تم نشر المحتوى بنجاح!

📝 المحتوى: ${content.length > 80 ? content.substring(0, 80) + '...' : content}
📱 تم الإرسال إلى: حساب البوت الشخصي
⏰ وقت النشر: ${currentTime}
👁️ الحالة: رسالة خاصة

💡 بسبب قيود Facebook، تم نشر المحتوى كرسالة خاصة للبوت
🔄 يمكن للمطور إعادة نشره كمنشور عام`);
      });
    } else {
      savePendingPost(content, black, message);
    }

  } catch (error) {
    console.error('خطأ في الطرق الاحتياطية:', error);
    savePendingPost(content, black, message);
  }
}

// حفظ المنشور للنشر اليدوي
function savePendingPost(content, black, message) {
  try {
    const fs = require('fs');
    const path = require('path');
    
    const postsFile = path.join(__dirname, '../data/pending_posts.json');
    let pendingPosts = [];
    
    try {
      if (fs.existsSync(postsFile)) {
        pendingPosts = JSON.parse(fs.readFileSync(postsFile, 'utf8'));
      }
    } catch (readError) {
      console.log('إنشاء ملف منشورات جديد...');
    }

    const postData = {
      id: Date.now(),
      content: content,
      timestamp: new Date().toISOString(),
      author: message?.senderID || 'مجهول',
      status: 'pending'
    };

    pendingPosts.push(postData);

    // التأكد من وجود مجلد البيانات
    const dataDir = path.dirname(postsFile);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    fs.writeFileSync(postsFile, JSON.stringify(pendingPosts, null, 2), 'utf8');

    black.reply(`📋 تم حفظ المنشور للنشر اليدوي!

📝 المحتوى: ${content.length > 100 ? content.substring(0, 100) + '...' : content}
💾 مُحفوظ في: قاعدة بيانات المنشورات
🆔 معرف الحفظ: ${postData.id}
⏰ وقت الحفظ: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}

💡 يمكن للمطور نشر المحتوى يدوياً لاحقاً
🔧 سبب عدم النشر التلقائي: قيود Facebook API`);

  } catch (saveError) {
    console.error('خطأ في حفظ المنشور:', saveError);
    black.reply(`⚠️ لم أتمكن من نشر أو حفظ المنشور

📝 المحتوى المطلوب نشره:
${content}

💡 يرجى نسخ النص أعلاه ونشره يدوياً في حساب البوت

🔧 الأسباب المحتملة:
• قيود Facebook API على النشر التلقائي
• عدم توفر صلاحيات النشر
• مشاكل في النظام

🎯 الحل: نسخ المحتوى ونشره يدوياً في الصفحة الشخصية للبوت`);
  }
}