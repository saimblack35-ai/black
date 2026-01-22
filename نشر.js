module.exports.config = {
  name: "نشر",
  KJ: ["post", "منشور"],
  Auth: 2,
  Owner: true,
  Info: "نشر منشور على البروفايل للعامة",
  Hide: false,
  Class: "نشر",
  How: "*نشر [المحتوى]",
  Time: 10
};

module.exports.onType = async function({ api, args, message, black }) {
  const content = args.join(" ");
  if (!content) return black.reply("✏️ اكتب محتوى المنشور بعد الأمر.\n\n📝 مثال: *نشر هذا أول منشور لي عبر البوت!");

  await black.reply("🔄 جارٍ محاولة النشر للعامة...");

  try {
    const userID = api.getCurrentUserID();
    if (!userID) {
      return black.reply("❌ لا يمكن الحصول على معرف المستخدم");
    }

    // جرب عدة طرق للنشر
    const postMethods = [
      // الطريقة 1: Facebook Native Composer
      async () => {
        const form = {
          composer_session_id: `${Date.now()}_${Math.random()}`,
          fb_dtsg: api.getDtsg && api.getDtsg() || '',
          xhpc_message: content,
          xhpc_message_text: content,
          privacy: JSON.stringify({"value":"EVERYONE"}),
          composer_entry_point: "timeline",
          audience: JSON.stringify({"value":"EVERYONE"}),
          nctr: `[{"type":"click","data":[]}]`,
          __user: userID,
          __a: 1,
          __dyn: "",
          __req: Math.random().toString(36).substring(2)
        };
        
        console.log('🚀 طريقة 1: Facebook Native Composer');
        return await api.httpPost("https://www.facebook.com/composer/mbasic/", form);
      },
      
      // الطريقة 2: Mobile Composer
      async () => {
        const form = {
          message: content,
          privacy: "EVERYONE",
          fb_dtsg: api.getDtsg && api.getDtsg() || '',
          __user: userID,
          __a: 1,
          __dyn: "",
          __req: Math.random().toString(36).substring(2)
        };
        
        console.log('🚀 طريقة 2: Mobile Composer');
        return await api.httpPost("https://m.facebook.com/composer/mbasic/", form);
      },
      
      // الطريقة 3: Story Create
      async () => {
        const timestamp = Date.now();
        const form = {
          message: content,
          privacySetting: JSON.stringify({"value":"EVERYONE"}),
          composer_entry_point: "timeline",
          source: "timeline",
          fb_dtsg: api.getDtsg && api.getDtsg() || '',
          __user: userID,
          __a: 1,
          __req: timestamp.toString().slice(-8)
        };
        
        console.log('🚀 طريقة 3: Story Create');
        return await api.httpPost("https://www.facebook.com/ajax/updatestatus.php", form);
      },
      
      // الطريقة 4: Facebook Share
      async () => {
        console.log('🚀 طريقة 4: Facebook Share');
        const shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(`https://www.facebook.com/${userID}`)}&quote=${encodeURIComponent(content)}`;
        
        // محاولة نشر عبر Share API
        const form = {
          url: `https://www.facebook.com/${userID}`,
          quote: content,
          hashtag: "#BlackBot",
          __user: userID
        };
        
        return await api.httpPost("https://www.facebook.com/ajax/share.php", form);
      },
      
      // الطريقة 5: Direct HTTP Post
      async () => {
        const form = {
          status: content,
          privacy: "public",
          audience: "everyone",
          fb_dtsg: api.getDtsg && api.getDtsg() || '',
          __user: userID
        };
        
        console.log('🚀 طريقة 5: Direct HTTP Post');
        return await api.httpPost("https://www.facebook.com/ajax/timeline/story/create", form);
      }
    ];

    // جرب كل طريقة حتى تنجح واحدة
    let lastError = null;
    for (let i = 0; i < postMethods.length; i++) {
      try {
        console.log(`🔄 محاولة الطريقة ${i + 1}...`);
        const result = await postMethods[i]();
        
        // تحقق من نجاح النشر فعلياً
        if (result && !result.error && !result.errors) {
          console.log(`✅ نجحت الطريقة ${i + 1}:`, result);
          
          return black.reply(`✅ تم نشر المنشور بنجاح!

📝 المحتوى: ${content.length > 50 ? content.substring(0, 50) + '...' : content}
🌍 الخصوصية: عام للجميع
⏰ الوقت: ${new Date().toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })}
🔧 الطريقة: ${i + 1}

🎉 تم النشر فعلياً على الملف الشخصي!`);
          
        } else {
          throw new Error(`طريقة ${i + 1} فشلت: ${JSON.stringify(result)}`);
        }
        
      } catch (error) {
        console.log(`❌ فشلت الطريقة ${i + 1}:`, error.message);
        lastError = error;
        continue;
      }
    }
    
    // إذا فشلت جميع الطرق
    throw lastError || new Error('جميع طرق النشر فشلت');

  } catch (err) {
    console.error('❌ خطأ شامل في النشر:', err);
    
    return black.reply(`❌ فشل في النشر عبر جميع الطرق:

🔍 آخر خطأ: ${err.message}

💡 الأسباب المحتملة:
• الحساب محظور مؤقتاً من النشر
• انتهت صلاحية appstate.json
• قيود أمنية من Facebook
• تغييرات في API Facebook
• مشكلة في الاتصال

🔧 الحلول المقترحة:
• حدث ملف appstate.json
• انتظر بعض الوقت وأعد المحاولة
• تحقق من حالة الحساب على Facebook
• استخدم حساب آخر للاختبار

⚠️ ملاحظة: Facebook يقيد النشر التلقائي بشدة`);
  }
};