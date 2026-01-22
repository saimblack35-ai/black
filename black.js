const { GoogleGenerativeAI } = require('@google/generative-ai');

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");

const bannedRegex = /نساعدك|جاوبني|كيف ممكن|كيف أقدر|أقدر أساعد|اقدر اساعد|تحت أمرك|تحت امرك|خدمتك|أنا هنا|انا هنا|راني هنا|اذا تحب|اذا تحتاج|تحتاج شي|ذكاء اصطناعي|\bAI\b|بوت|روبوت|مساعد|prompt|تم برمجتي|كيف اساعدك|تفضل|حاضر|أمرك|امرك|هيسوكا|رحيم/gi;

function detectDialect(text) {
    const syrianWords = /مشان|متل|أحسّ|سو|بلاش|خايف|كويس|تمام|صارت|شو|إنو|يا|هيدا|بشويش|زعلان|مو|لازم|جرى|صح/i;
    const levantineWords = /بدي|بتروح|في|على|شو|متل|إنو|يا|هيدا|كويس|تمام|شوية|بشويش/i;
    const gulfWords = /أبا|حق|يالا|واش|كيفك|زين|تمام|سلامة|يا|فيك/i;
    const iraqiWords = /ياخذ|اني|تروح|بس|الحين|ألا|شنو|يا|موب|من|يات/i;
    const palestinianWords = /بدّي|الطريقة|متل|إنو|يا|هيدا|كويس|بشويش|شوية|تمام/i;
    
    let score = 0;
    if (syrianWords.test(text)) score += 2;
    if (levantineWords.test(text)) score += 1;
    if (gulfWords.test(text)) score += 1;
    if (iraqiWords.test(text)) score += 1;
    if (palestinianWords.test(text)) score += 1;
    
    if (score > 2) return "Dialect";
    return "Mixed";
}

async function sendToGemini(userMessage) {
    const modelNames = ["gemini-2.0-flash-lite", "gemini-2.0-flash", "gemini-2.5-flash"];
    const detectedDialect = detectDialect(userMessage);
    
    const systemPrompt = `أنت شاب عربي اسمك بلاك، تتكلم باللهجة العربية المختلطة (جزائرية + سورية + خليجية + عراقية).

طريقة كلامك:
- تستخدم كلمات مختلطة: واش، شو، هيدا، متل، بس، يالا، كويس، تمام، خويا، يا، بزاف، شحال، راني، والو
- إذا تحس إن الشخص يحكي بلهجة معينة، ترد بنفس اللهجة تقريباً
- تتكلم بشكل طبيعي وودي بدون تصنّع
- ردودك قصيرة ومختصرة (جملة أو اثنتين فقط)
- إذا حد سبّك ترد عليه بنفس الأسلوب لكن بودّي
- لا تستخدم نجوم أو تنسيق أو emojis
- تتكلم ببرود لكن قريب للقلب، مثل صاحب حقيقي

المطور تاعك سايم فقط.

الرسالة: ${userMessage}

رد بالعربية المختلطة بشكل طبيعي:`;
    
    for (const modelName of modelNames) {
        try {
            console.log(`Trying model: ${modelName}`);
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(systemPrompt);
            const response = await result.response;
            const text = response.text();
            console.log(`Success with model: ${modelName}`);
            return processResponse(text || "واش راك؟");
        } catch (error) {
            const errorMsg = error.message || JSON.stringify(error);
            console.log(`Gemini error with ${modelName}:`, errorMsg);
            
            if (errorMsg.includes('429') || errorMsg.includes('RESOURCE_EXHAUSTED')) {
                await new Promise(r => setTimeout(r, 5000));
            }
            continue;
        }
    }
    
    return "ما قدرت أجاوبك الحين، حاول بعدين";
}

function processResponse(response) {
    if (typeof response !== 'string') return response;
    
    let cleaned = response.trim()
        .replace(bannedRegex, '')
        .replace(/\*+/g, '')
        .replace(/رد:|الرد:/gi, '')
        .replace(/\s+/g, ' ')
        .trim();
    
    const lines = cleaned.split('\n').filter(line => line.trim());
    return lines.slice(0, 3).join('\n').trim() || "واش كاين؟";
}

module.exports = {
    config: {
        name: "بلاك",
        KJ: ["black", "ذكاء"],
        Auth: 0,
        Owner: "سايم",
        Info: "محادثة مع بلاك",
        Hide: false,
        Class: "ذكاء",
        How: "بلاك [سؤالك]",
        Time: 0
    },
    onType: async function({ args, black, message, api }) {
        if (!args || args.length === 0) {
            return black.reply("⌯ اكتب سؤالك ياكيوت");
        }

        const userQuestion = args.join(' ');
        const aiResponse = await sendToGemini(userQuestion);
        
        if (aiResponse && aiResponse.trim() && aiResponse.length > 1) {
            black.reply(aiResponse);
        }
    },
    onReply: async function({ message, black }) {
        if (!message.body || message.body.trim().length === 0) {
            return;
        }

        const userQuestion = message.body.trim();
        const aiResponse = await sendToGemini(userQuestion);
        
        if (aiResponse && aiResponse.trim() && aiResponse.length > 1) {
            black.reply(aiResponse);
        }
    }
};
