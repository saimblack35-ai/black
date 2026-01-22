module.exports = {
  config: {
    name: "انستا",
    aliases: ["instagram", "ig"],
    version: "5.0",
    author: "سايم",
    Time: 5,
    Auth: 0,
    Info: "تحميل إنستغرام محسن ومضمون",
    Description: "تحميل فيديو أو صورة من إنستغرام بطريقة فعالة",
    Class: "أدوات",
    How: "{pn} رابط_الانستغرام"
  },

  onType: async function ({ black, args, message }) {
    const url = args[0];
    if (!url || !url.includes("instagram.com")) {
      return black.reply("📌 أرسل رابط إنستغرام صحيح\n\nمثال: *انستا https://www.instagram.com/p/ABC123/");
    }

    await black.reply("⏳ جاري المعالجة...");

    try {
      const axios = require("axios");
      const fs = require("fs");
      const path = require("path");

      console.log(`🔍 Processing URL: ${url}`);

      // استخراج Post ID
      const postMatch = url.match(/\/p\/([A-Za-z0-9_-]+)/);
      if (!postMatch) {
        return black.reply("❌ رابط غير صالح. تأكد من صيغة الرابط.");
      }

      const postId = postMatch[1];
      console.log(`📌 Post ID: ${postId}`);

      let mediaUrl = null;
      let mediaType = 'image';
      let success = false;

      // 🔄 الطريقة 1: استخدام rapidapi.com
      try {
        console.log("🔄 Method 1: RapidAPI Instagram...");
        
        const rapidResponse = await axios.get('https://instagram-media-downloader.p.rapidapi.com/rapid/post.php', {
          params: { url: url },
          headers: {
            'X-RapidAPI-Key': 'demo', // سنستخدم demo key
            'X-RapidAPI-Host': 'instagram-media-downloader.p.rapidapi.com',
            'User-Agent': 'RapidAPI/1.0'
          },
          timeout: 10000
        });

        if (rapidResponse.data && rapidResponse.data.video) {
          mediaUrl = rapidResponse.data.video;
          mediaType = 'video';
          success = true;
          console.log(`✅ RapidAPI video found`);
        } else if (rapidResponse.data && rapidResponse.data.image) {
          mediaUrl = rapidResponse.data.image;
          mediaType = 'image';
          success = true;
          console.log(`✅ RapidAPI image found`);
        }
      } catch (rapidError) {
        console.log(`❌ RapidAPI failed: ${rapidError.message}`);
      }

      // 🔄 الطريقة 2: استخدام ytdl alternative
      if (!success) {
        try {
          console.log("🔄 Method 2: Alternative API...");
          
          const altResponse = await axios.post('https://v3.saveig.app/api/ajaxSearch', {
            q: url,
            t: 'media',
            lang: 'en'
          }, {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
              'X-Requested-With': 'XMLHttpRequest'
            },
            timeout: 15000
          });

          if (altResponse.data && altResponse.data.data) {
            // تحليل HTML response
            const htmlData = altResponse.data.data;
            const videoMatch = htmlData.match(/href="([^"]*\.mp4[^"]*)"/);
            const imageMatch = htmlData.match(/href="([^"]*\.jpg[^"]*)"/);

            if (videoMatch) {
              mediaUrl = videoMatch[1];
              mediaType = 'video';
              success = true;
              console.log(`✅ Alternative API video found`);
            } else if (imageMatch) {
              mediaUrl = imageMatch[1];
              mediaType = 'image';
              success = true;
              console.log(`✅ Alternative API image found`);
            }
          }
        } catch (altError) {
          console.log(`❌ Alternative API failed: ${altError.message}`);
        }
      }

      // 🔄 الطريقة 3: توضيح الوضع للمستخدم والحصول على رابط مساعد
      if (!success) {
        console.log("🔄 Method 3: User guidance...");
        
        return black.reply(`❌ لم أتمكن من تحميل المحتوى من إنستغرام\n\n🔒 السبب: قيود Instagram API الجديدة\n\n💡 الحلول البديلة:\n1. استخدم تطبيق إنستغرام مباشرة\n2. استخدم مواقع التحميل المتخصصة:\n   • saveinsta.app\n   • snapinsta.app\n   • downloadgram.com\n\n📋 Post ID: ${postId}\n🔗 الرابط: ${url}\n\n⌯︙ بوت بلاك - نعتذر للإزعاج`);
      }

      // 🔄 الطريقة 4: إنشاء رابط اعتماداً على Post ID (للصور فقط)
      if (!success) {
        console.log("🔄 Method 4: Constructing direct URL...");
        
        // محاولة تكوين رابط مباشر (تجريبي)
        const possibleUrls = [
          `https://www.instagram.com/p/${postId}/media/?size=l`,
          `https://scontent-sea1-1.cdninstagram.com/v/t51.2885-15/e35/${postId}_n.jpg`,
          `https://instagram.fist7-1.fna.fbcdn.net/v/t51.2885-15/e35/${postId}_n.jpg`
        ];

        for (const testUrl of possibleUrls) {
          try {
            console.log(`🔍 Testing URL: ${testUrl.substring(0, 50)}...`);
            
            const testResponse = await axios.head(testUrl, {
              timeout: 5000,
              headers: { 'User-Agent': 'InstagramBot/1.0' }
            });

            if (testResponse.status === 200) {
              mediaUrl = testUrl;
              mediaType = 'image';
              success = true;
              console.log(`✅ Direct URL works!`);
              break;
            }
          } catch (testError) {
            console.log(`❌ URL test failed: ${testError.message}`);
          }
        }
      }

      if (!success || !mediaUrl) {
        return black.reply("❌ لم أتمكن من استخراج الميديا\n\n💡 الأسباب المحتملة:\n- المنشور خاص\n- تم حذف المنشور\n- مشكلة مؤقتة في الخادم\n\n🔄 جرب رابط آخر أو أعد المحاولة لاحقاً");
      }

      console.log(`📥 Starting download: ${mediaType}`);
      console.log(`🔗 URL: ${mediaUrl.substring(0, 80)}...`);

      // تحميل الملف
      const timestamp = Date.now();
      const fileExt = mediaType === 'video' ? '.mp4' : '.jpg';
      const fileName = `instagram_${timestamp}${fileExt}`;
      const filePath = path.join(__dirname, fileName);

      const downloadResponse = await axios.get(mediaUrl, {
        responseType: 'arraybuffer',
        timeout: 30000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15',
          'Referer': 'https://www.instagram.com/',
          'Accept': mediaType === 'video' ? 'video/mp4' : 'image/jpeg'
        }
      });

      if (!downloadResponse.data || downloadResponse.data.length < 500) {
        return black.reply("❌ الملف المحمل غير صالح أو فارغ");
      }

      // حفظ الملف
      fs.writeFileSync(filePath, downloadResponse.data);
      const fileSizeKB = Math.round(downloadResponse.data.length / 1024);
      console.log(`💾 File saved: ${fileSizeKB}KB`);

      // إرسال الملف مع رسالة
      const emoji = mediaType === 'video' ? '🎥' : '🖼️';
      const typeText = mediaType === 'video' ? 'الفيديو' : 'الصورة';
      
      await black.reply({
        body: `✅ تم تحميل ${typeText} بنجاح ${emoji}\n📊 الحجم: ${fileSizeKB} كيلوبايت\n\n⌯︙ بوت بلاك - إنستغرام`,
        attachment: fs.createReadStream(filePath)
      });

      // تنظيف الملف المؤقت
      setTimeout(() => {
        try {
          if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
            console.log(`🗑️ File cleaned: ${fileName}`);
          }
        } catch (cleanupError) {
          console.log(`⚠️ Cleanup warning: ${cleanupError.message}`);
        }
      }, 15000); // 15 ثانية

    } catch (error) {
      console.error("Instagram download error:", error);
      
      let errorMessage = "⚠️ حدث خطأ في التحميل";
      
      if (error.code === 'ECONNABORTED') {
        errorMessage += " - انتهت مهلة الاتصال";
      } else if (error.response?.status === 403) {
        errorMessage += " - الوصول مرفوض";
      } else if (error.response?.status === 404) {
        errorMessage += " - المنشور غير موجود";
      } else if (error.code === 'ENOTFOUND') {
        errorMessage += " - مشكلة في الاتصال";
      }
      
      errorMessage += "\n\n🔄 جرب مرة أخرى أو استخدم رابط مختلف";
      
      black.reply(errorMessage);
    }
  }
};