const axios = require('axios');

module.exports = {
  config: {
    name: "بنترست",
    KJ: ["pinterest", "بحث", "صور"],
    Auth: 0,
    Owner: "Yuki",
    Info: "البحث الحقيقي في Unsplash - صور عالية الجودة مطابقة للنص",
    Hide: false,
    Class: "صور",
    How: "بنترست [كلمة مفتاحية]",
    Time: 5
  },

  onType: async function ({ black, args, message }) {
    const originalKeyword = args.join(" ");
    if (!originalKeyword) {
      return black.reply("✏️ اكتب كلمة للبحث عن صورة");
    }

    try {
      black.reply("🔍 جاري البحث عن صور عالية الجودة...");

      let searchTerm = originalKeyword;
      
      // ترجمة ذكية للكلمات العربية
      const arabicToEnglish = {
        'قطط': 'cats',
        'قط': 'cat',
        'كلاب': 'dogs',
        'كلب': 'dog',
        'طبيعة': 'nature',
        'جبال': 'mountains',
        'جبل': 'mountain',
        'بحر': 'ocean sea',
        'قمر': 'moon',
        'ورود': 'roses',
        'وردة': 'rose',
        'أزهار': 'flowers',
        'زهرة': 'flower',
        'غروب': 'sunset',
        'شروق': 'sunrise',
        'نجوم': 'stars',
        'نجمة': 'star',
        'سماء': 'sky',
        'غابة': 'forest',
        'صحراء': 'desert',
        'مدينة': 'city',
        'سيارة': 'car',
        'سيارات': 'cars',
        'طعام': 'food',
        'حب': 'love',
        'انمي': 'anime manga',
        'أنمي': 'anime manga',
        'ليبي': 'libya',
        'ليبيا': 'libya',
        'جزائر': 'algeria',
        'الجزائر': 'algeria',
        'إسلام': 'islamic',
        'مسجد': 'mosque',
        'جميل': 'beautiful',
        'جمال': 'beauty',
        'توكيتو': 'muichiro tokito anime',
        'مويتشيرو': 'muichiro tokito anime', 
        'ناروتو': 'naruto anime',
        'لوفي': 'luffy one piece anime',
        'غوكو': 'goku dragon ball anime',
        'زينيتسو': 'zenitsu demon slayer anime',
        'تانجيرو': 'tanjiro demon slayer anime',
        'ايتشيغو': 'ichigo bleach anime',
        'ساسكي': 'sasuke naruto anime',
        'فن': 'art',
        'رسم': 'drawing art',
        'لوحة': 'painting',
        'مناظر': 'landscape scenery',
        'منظر': 'landscape',
        'شتاء': 'winter snow',
        'صيف': 'summer',
        'ربيع': 'spring',
        'خريف': 'autumn fall',
        'مطر': 'rain',
        'ثلج': 'snow',
        'نار': 'fire',
        'ماء': 'water',
        'حديقة': 'garden',
        'شجرة': 'tree',
        'أشجار': 'trees',
        'عصفور': 'bird',
        'طيور': 'birds',
        'فراشة': 'butterfly',
        'فراشات': 'butterflies'
      };

      // استخدام الترجمة إذا وجدت
      if (arabicToEnglish[originalKeyword.toLowerCase()]) {
        searchTerm = arabicToEnglish[originalKeyword.toLowerCase()];
      } else {
        // للنصوص المركبة، ترجم كل كلمة
        const words = originalKeyword.split(' ');
        const translatedWords = words.map(word => 
          arabicToEnglish[word.toLowerCase()] || word
        );
        searchTerm = translatedWords.join(' ');
      }
      
      console.log(`🎯 البحث عن: "${searchTerm}" للنص الأصلي: "${originalKeyword}"`);

      let imageUrl = null;
      let imageDescription = '';

      // محاولة استخدام Unsplash API أولاً
      const unsplashApiKey = process.env.UNSPLASH_ACCESS_KEY;
      
      if (unsplashApiKey) {
        try {
          console.log('🔍 البحث في Unsplash API...');
          
          const unsplashResponse = await axios.get('https://api.unsplash.com/search/photos', {
            params: {
              query: searchTerm,
              per_page: 10,
              orientation: 'all',
              order_by: 'relevant'
            },
            headers: {
              'Authorization': `Client-ID ${unsplashApiKey}`,
              'Accept-Version': 'v1'
            },
            timeout: 10000
          });

          if (unsplashResponse.data && unsplashResponse.data.results && unsplashResponse.data.results.length > 0) {
            const randomIndex = Math.floor(Math.random() * unsplashResponse.data.results.length);
            const selectedImage = unsplashResponse.data.results[randomIndex];
            
            imageUrl = selectedImage.urls.regular || selectedImage.urls.small;
            imageDescription = selectedImage.description || selectedImage.alt_description || '';
            
            console.log(`✅ تم العثور على صورة من Unsplash: ${imageUrl}`);
          }
        } catch (unsplashError) {
          console.log(`❌ خطأ في Unsplash API: ${unsplashError.message}`);
        }
      }

      // إذا فشل Unsplash، استخدم مكتبة الصور المحددة كبديل
      if (!imageUrl) {
        console.log('🔄 استخدام مكتبة الصور الاحتياطية...');
        
        const specificImages = {
          'cats': [
            'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1533743983669-94fa5c4338ec?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=800&h=600&fit=crop'
          ],
          'dogs': [
            'https://images.unsplash.com/photo-1551717743-49959800b1f6?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1552053831-71594a27632d?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800&h=600&fit=crop'
          ],
          'anime': [
            'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1611915387288-fd8d2f5f928b?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1613376023733-0a73315d9b06?w=800&h=600&fit=crop'
          ],
          'nature': [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=800&h=600&fit=crop'
          ],
          'roses': [
            'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1455659817273-f2fddfaa927a?w=800&h=600&fit=crop'
          ],
          'flowers': [
            'https://images.unsplash.com/photo-1518709268805-4e9042af2176?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1563789031959-4c02bcb41319?w=800&h=600&fit=crop'
          ],
          'mountains': [
            'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1464822759844-d150baec3d56?w=800&h=600&fit=crop'
          ],
          'ocean': [
            'https://images.unsplash.com/photo-1505142468610-359e7d316be0?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1439066615861-d1af74d74000?w=800&h=600&fit=crop'
          ],
          'car': [
            'https://images.unsplash.com/photo-1494905998402-395d579af36f?w=800&h=600&fit=crop',
            'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop'
          ],
          'sunset': [
            'https://images.unsplash.com/photo-1495616811223-4d98c6e9c869?w=800&h=600&fit=crop'
          ],
          'moon': [
            'https://images.unsplash.com/photo-1446776653964-20c1d3a81b06?w=800&h=600&fit=crop'
          ]
        };

        // بحث ذكي في المكتبة الاحتياطية
        let matchedImages = null;
        
        // البحث المباشر
        matchedImages = specificImages[searchTerm.toLowerCase()];
        
        // بحث في أجزاء النص
        if (!matchedImages) {
          for (const [key, images] of Object.entries(specificImages)) {
            if (searchTerm.toLowerCase().includes(key) || 
                key.includes(searchTerm.toLowerCase()) ||
                originalKeyword.toLowerCase().includes(key)) {
              matchedImages = images;
              console.log(`🎯 تطابق جزئي: ${key}`);
              break;
            }
          }
        }

        if (matchedImages && matchedImages.length > 0) {
          imageUrl = matchedImages[Math.floor(Math.random() * matchedImages.length)];
          console.log(`✅ استخدام صورة من المكتبة الاحتياطية`);
        }
      }

      if (!imageUrl) {
        return black.reply(`❌ لم أجد صوراً مناسبة للبحث "${originalKeyword}"\n💡 جرب البحث عن: قطط، كلاب، طبيعة، ورود، جبال، بحر، سيارة، انمي`);
      }

      // تحميل وإرسال الصورة
      try {
        console.log(`📤 تحميل الصورة...`);
        
        const imageResponse = await axios.get(imageUrl, {
          responseType: 'stream',
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        
        if (imageResponse.data) {
          const messageBody = `🎯 صور عالية الجودة | "${originalKeyword}"\n✨ ${imageDescription || 'صورة مطابقة لبحثك'}`;
          
          return black.reply({
            body: messageBody,
            attachment: imageResponse.data
          });
        }
        
      } catch (downloadError) {
        console.log('❌ فشل تحميل الصورة، إرسال الرابط...');
        return black.reply(`🎯 صور عالية الجودة | "${originalKeyword}"\n📌 ${imageUrl}\n✨ صورة مطابقة - انقر للعرض`);
      }

    } catch (mainError) {
      console.error(`❌ خطأ في البحث: ${mainError.message}`);
      return black.reply(`❌ حدث خطأ أثناء البحث عن "${originalKeyword}"`);
    }
  }
};