module.exports = {
  config: {
    name: "ترجمة",
    KJ: ["translate", "trans"],
    Auth: 0,
    Owner: "سايم",
    Info: "ترجمة النصوص",
    Hide: false,
    Class: "أدوات",
    How: "اكتب ترجمة + النص",
    Time: 0
  },
  onType: async function({ args, black, message }) {
    const text = args.join(" ");
    
    if (!text) {
      return black.reply("🔤 يرجى كتابة النص المراد ترجمته\nمثال: ترجمة Hello World");
    }
    
    // Simple translation simulation for demo
    const translations = {
      "hello": "مرحبا",
      "world": "عالم",
      "good": "جيد",
      "morning": "صباح",
      "night": "ليل",
      "thank you": "شكراً لك",
      "welcome": "أهلاً وسهلاً",
      "مرحبا": "Hello",
      "عالم": "World",
      "شكراً": "Thank you"
    };
    
    let translatedText = text.toLowerCase();
    for (const [original, translated] of Object.entries(translations)) {
      translatedText = translatedText.replace(new RegExp(original, 'gi'), translated);
    }
    
    const response = `
⚝ نتيجة الترجمة ⚝
━━━━━━━━━━━━━━━━━━━
📝 النص الأصلي:
${text}

🔄 الترجمة:
${translatedText}

ملاحظة: هذه ترجمة أساسية للعرض
━━━━━━━━━━━━━━━━━━━
⚝ Black Translator ⚝
    `;
    
    black.reply(response);
  }
};
