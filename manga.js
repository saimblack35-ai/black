const axios = require('axios');

module.exports = {
  config: {
    name: "مانغا",
    KJ: ["manga", "مانهوا", "manhwa", "مانجا"],
    Auth: 0,
    Owner: "سايم",
    Info: "البحث عن معلومات المانغا والمانهوا",
    Hide: false,
    Class: "ترفيه",
    How: "اكتب مانغا + اسم المانغا",
    Time: 0
  },

  onType: async function({ args, black, message }) {
    const { senderID } = message;
    
    if (!args[0]) {
      return black.reply(`
⚝ أمر المانغا والمانهوا ⚝
━━━━━━━━━━━━━━━━━━━
📖 الاستخدام:
• *مانغا [اسم المانغا] - البحث عن مانغا
• *مانهوا [اسم المانهوا] - البحث عن مانهوا

🔍 أمثلة:
• *مانغا Attack on Titan
• *مانهوا Solo Leveling
• *مانجا One Piece
━━━━━━━━━━━━━━━━━━━
⚝ اكتشف عالم المانغا! ⚝
      `);
    }

    const searchQuery = args.join(" ");
    
    try {
      await this.searchManga(black, searchQuery);
    } catch (error) {
      console.error('Manga search error:', error);
      black.reply("❌ حدث خطأ أثناء البحث عن المانغا. حاول مرة أخرى لاحقاً.");
    }
  },

  async searchManga(black, query) {
    // تنظيف النص المدخل
    const cleanQuery = query.trim().toLowerCase();
    
    // البحث في AniList مباشرة مع تحسينات
    try {
      console.log(`Searching for manga: ${cleanQuery}`);
      await this.searchAniListImproved(black, cleanQuery, query);
    } catch (error) {
      console.error('Search failed:', error);
      black.reply(`❌ لم يتم العثور على مانغا بالاسم "${query}". تأكد من كتابة الاسم بشكل صحيح.`);
    }
  },



  async searchAniListImproved(black, query, originalQuery) {
    const graphqlQuery = `
      query ($search: String) {
        Page(page: 1, perPage: 10) {
          media(search: $search, type: MANGA, sort: [SEARCH_MATCH, POPULARITY_DESC]) {
            id
            title {
              english
              romaji  
              native
              userPreferred
            }
            description
            coverImage {
              large
              medium
            }
            genres
            status
            chapters
            volumes
            averageScore
            startDate {
              year
              month
            }
            staff(page: 1, perPage: 5) {
              edges {
                node {
                  name {
                    full
                  }
                }
                role
              }
            }
            siteUrl
          }
        }
      }
    `;

    const response = await axios.post('https://graphql.anilist.co', {
      query: graphqlQuery,
      variables: { search: query }
    }, {
      headers: { 'Content-Type': 'application/json' },
      timeout: 15000
    });

    if (!response.data || !response.data.data || !response.data.data.Page) {
      throw new Error('Invalid API response');
    }

    const results = response.data.data.Page.media;
    if (!results || results.length === 0) {
      throw new Error('No results found');
    }

    // البحث عن أفضل مطابقة باستخدام خوارزمية محسنة ومطورة
    let bestMatch = null;
    let highestScore = 0;
    const queryLower = query.toLowerCase().trim();
    const queryWords = queryLower.split(/\s+/).filter(word => word.length > 0);
    
    // دالة حساب التشابه بين النصوص
    function calculateSimilarity(text1, text2) {
      const words1 = text1.toLowerCase().split(/\s+/);
      const words2 = text2.toLowerCase().split(/\s+/);
      let commonWords = 0;
      
      for (const word1 of words1) {
        for (const word2 of words2) {
          if (word1 === word2 || word1.includes(word2) || word2.includes(word1)) {
            commonWords++;
            break;
          }
        }
      }
      
      return commonWords / Math.max(words1.length, words2.length);
    }
    
    for (const manga of results) {
      const titles = [
        manga.title.english,
        manga.title.romaji,
        manga.title.native,
        manga.title.userPreferred
      ].filter(Boolean);
      
      let currentScore = 0;
      let exactMatch = false;
      
      for (const title of titles) {
        if (title) {
          const titleLower = title.toLowerCase().trim();
          
          // مطابقة كاملة دقيقة (أولوية عالية جداً)
          if (titleLower === queryLower) {
            currentScore = 10000;
            exactMatch = true;
            break;
          }
          
          // مطابقة كاملة مع تجاهل علامات الترقيم
          const titleClean = titleLower.replace(/[^\w\s]/g, '').trim();
          const queryClean = queryLower.replace(/[^\w\s]/g, '').trim();
          if (titleClean === queryClean) {
            currentScore = 9000;
            exactMatch = true;
            break;
          }
          
          // مطابقة في البداية
          if (titleLower.startsWith(queryLower)) {
            currentScore = Math.max(currentScore, 7000);
          }
          
          // مطابقة تحتوي على النص كاملاً
          if (titleLower.includes(queryLower)) {
            currentScore = Math.max(currentScore, 6000);
          }
          
          // مطابقة جميع الكلمات بنفس الترتيب
          let allWordsFound = true;
          let lastIndex = -1;
          for (const word of queryWords) {
            const index = titleLower.indexOf(word, lastIndex + 1);
            if (index === -1) {
              allWordsFound = false;
              break;
            }
            lastIndex = index;
          }
          if (allWordsFound && queryWords.length > 1) {
            currentScore = Math.max(currentScore, 5000);
          }
          
          // مطابقة جميع الكلمات (بأي ترتيب)
          let allWordsPresent = true;
          for (const word of queryWords) {
            if (!titleLower.includes(word)) {
              allWordsPresent = false;
              break;
            }
          }
          if (allWordsPresent && queryWords.length > 1) {
            currentScore = Math.max(currentScore, 4000);
          }
          
          // حساب التشابه النصي
          const similarity = calculateSimilarity(titleLower, queryLower);
          if (similarity > 0.7) {
            currentScore = Math.max(currentScore, similarity * 3000);
          } else if (similarity > 0.5) {
            currentScore = Math.max(currentScore, similarity * 2000);
          }
          
          // مطابقة جزئية للكلمات
          let partialMatches = 0;
          for (const qWord of queryWords) {
            for (const tWord of titleLower.split(/\s+/)) {
              if (tWord.includes(qWord) && qWord.length > 2) {
                partialMatches++;
                break;
              }
            }
          }
          
          if (partialMatches > 0) {
            currentScore = Math.max(currentScore, (partialMatches / queryWords.length) * 1000);
          }
        }
      }
      
      // للمطابقات الدقيقة، لا نضيف نقاط الشعبية
      if (!exactMatch) {
        // إضافة نقاط طفيفة للشعبية فقط إذا لم تكن مطابقة دقيقة
        currentScore += Math.min((manga.averageScore || 0) / 10, 100);
      }
      
      if (currentScore > highestScore) {
        highestScore = currentScore;
        bestMatch = manga;
      }
    }
    
    // إذا لم نجد مطابقة جيدة ونتائج البحث متعددة، نعرض خيارات متعددة
    if (!bestMatch || (highestScore < 3000 && results.length > 1)) {
      // ترتيب النتائج حسب الأهمية والتشابه
      const sortedResults = results.slice(0, 5).map(manga => {
        const titles = [
          manga.title.english,
          manga.title.romaji,
          manga.title.native,
          manga.title.userPreferred
        ].filter(Boolean);
        
        let relevanceScore = 0;
        for (const title of titles) {
          if (title && title.toLowerCase().includes(query.toLowerCase())) {
            relevanceScore += 100;
          }
        }
        
        return { manga, relevanceScore };
      }).sort((a, b) => b.relevanceScore - a.relevanceScore);
      
      let searchResults = `🔍 نتائج البحث عن "${originalQuery || query}":\n━━━━━━━━━━━━━━━━━━━\n`;
      
      sortedResults.slice(0, 3).forEach((result, index) => {
        const manga = result.manga;
        const title = manga.title.english || manga.title.romaji || manga.title.native || "غير محدد";
        const status = manga.status === 'RELEASING' ? 'مستمر' : 
                      manga.status === 'FINISHED' ? 'مكتمل' : 'غير محدد';
        
        searchResults += `\n${index + 1}. 📖 ${title}`;
        searchResults += `\n   📊 الحالة: ${status}`;
        searchResults += `\n   ⭐ التقييم: ${manga.averageScore ? (manga.averageScore/10).toFixed(1) + "/10" : "غير محدد"}`;
        searchResults += `\n   🏷️ النوع: ${manga.genres?.[0] || "غير محدد"}\n`;
      });
      
      searchResults += `\n━━━━━━━━━━━━━━━━━━━\n💡 أرسل رقم النتيجة للحصول على التفاصيل الكاملة\n⚝ أو أعد كتابة الاسم بدقة أكبر ⚝`;
      
      await black.reply(searchResults);
      return; // توقف هنا ولا تعرض معلومات إضافية
    } else {
      // إذا كانت نتيجة واحدة أو مطابقة جيدة، نعرض التفاصيل مباشرة
      const manga = bestMatch || results[0];
      await this.displayMangaInfo(black, manga);
      return;
    }
  },

  // دالة عرض معلومات المانغا
  async displayMangaInfo(black, manga) {
    // تنسيق العنوان
    const title = manga.title.english || manga.title.romaji || manga.title.native || manga.title.userPreferred || "غير محدد";
    
    // تنسيق الوصف
    let description = manga.description || "لا يوجد وصف متاح";
    description = description.replace(/<[^>]*>/g, '').trim();
    
    // ترجمة الوصف للعربية
    if (description !== "لا يوجد وصف متاح" && description.length > 20) {
      try {
        const translatedDesc = await this.translateToArabic(description);
        if (translatedDesc && translatedDesc.length > 10) {
          description = translatedDesc;
        }
      } catch (error) {
        console.error('Translation error:', error);
      }
    }
    
    if (description.length > 500) {
      description = description.substring(0, 500) + "...";
    }

    // تنسيق الأنواع
    const genres = manga.genres?.slice(0, 5).join("، ") || "غير محدد";

    // تنسيق الحالة
    const statusMap = {
      'RELEASING': 'مستمر',
      'FINISHED': 'مكتمل',
      'NOT_YET_RELEASED': 'لم يصدر بعد',
      'CANCELLED': 'ملغي',
      'HIATUS': 'متوقف مؤقتاً'
    };
    const status = statusMap[manga.status] || manga.status || "غير محدد";

    // الحصول على معلومات المؤلف
    let author = "غير معروف";
    if (manga.staff && manga.staff.edges && manga.staff.edges.length > 0) {
      const authorEdge = manga.staff.edges.find(edge => 
        edge.role && (edge.role.includes('Story') || edge.role.includes('Art') || edge.role.includes('Original'))
      ) || manga.staff.edges[0];
      
      if (authorEdge && authorEdge.node && authorEdge.node.name) {
        author = authorEdge.node.name.full;
      }
    }

    // تحضير النص
    const mangaInfo = `
⚝ معلومات المانغا ⚝
━━━━━━━━━━━━━━━━━━━
📖 العنوان: ${title}
✍️ المؤلف: ${author}
📊 الحالة: ${status}
📚 الفصول: ${manga.chapters || "غير محدد"}
📖 المجلدات: ${manga.volumes || "غير محدد"}
⭐ التقييم: ${manga.averageScore ? (manga.averageScore/10).toFixed(1) + "/10" : "غير محدد"}
📅 سنة البداية: ${manga.startDate?.year || "غير محدد"}
🏷️ الأنواع: ${genres}

📝 الوصف:
${description}

🔗 المزيد: ${manga.siteUrl || "غير متوفر"}
━━━━━━━━━━━━━━━━━━━
⚝ ${title} ⚝
    `;

    // إرسال النص أولاً
    await black.reply(mangaInfo);

    // إرسال الصورة منفصلة إذا كانت متوفرة
    if (manga.coverImage?.large || manga.coverImage?.medium) {
      try {
        const imageUrl = manga.coverImage.large || manga.coverImage.medium;
        const attachment = await axios.get(imageUrl, { 
          responseType: "stream",
          timeout: 15000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; MangaBot/1.0)'
          }
        }).then(res => res.data);
        
        await black.reply({
          body: `📸 غلاف المانغا: ${title}`,
          attachment: attachment
        });
      } catch (error) {
        console.error('Cover image error:', error);
      }
    }
  },

  // دالة ترجمة النص للعربية
  async translateToArabic(text) {
    if (!text || text.length < 10) return text; // تجاهل النصوص القصيرة جداً

    try {
      // استخدام Google Translate API المجاني
      const response = await axios.get('https://translate.googleapis.com/translate_a/single', {
        params: {
          client: 'gtx',
          sl: 'auto', // الكشف التلقائي عن اللغة
          tl: 'ar',   // الترجمة للعربية
          dt: 't',
          q: text
        },
        timeout: 8000
      });

      if (response.data && response.data[0] && response.data[0][0]) {
        // استخراج النص المترجم
        let translatedText = response.data[0][0][0];
        
        // تنظيف النص المترجم
        translatedText = translatedText.replace(/\s+/g, ' ').trim();
        
        return translatedText;
      }
      
      return text; // في حال فشلت الترجمة، نعيد النص الأصلي
    } catch (error) {
      console.error('Translation API error:', error);
      return text; // في حال فشلت الترجمة، نعيد النص الأصلي
    }
  }
};