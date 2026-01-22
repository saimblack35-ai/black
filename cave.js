module.exports = {
  config: {
    name: "كهف",
    KJ: ["cave", "explore"],
    Auth: 0,
    Owner: "سايم",
    Info: "استكشاف الكهف للبحث عن الكنوز",
    Hide: false,
    Class: "الفلوس",
    How: "اكتب كهف",
    Time: 900 // 15 minutes
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    const now = Date.now();
    
    // Check cooldown (15 minutes)
    const cooldown = 15 * 60 * 1000; // 15 minutes
    if (userData.lastCave && (now - userData.lastCave) < cooldown) {
      const timeLeft = cooldown - (now - userData.lastCave);
      const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
      return black.reply(`⏰ يجب أن تنتظر ${minutesLeft} دقيقة قبل استكشاف الكهف مرة أخرى`);
    }
    
    const discoveries = [
      { name: "💎 جوهرة صغيرة", value: 30, chance: 35, emoji: "💎" },
      { name: "⚡ كريستال طاقة", value: 60, chance: 25, emoji: "⚡" },
      { name: "🗿 حجر كريم", value: 120, chance: 20, emoji: "🗿" },
      { name: "👑 تاج ذهبي", value: 250, chance: 15, emoji: "👑" },
      { name: "💰 صندوق كنز", value: 400, chance: 4, emoji: "💰" },
      { name: "🌟 نجمة الحظ", value: 1000, chance: 1, emoji: "🌟" }
    ];
    
    // Random discovery
    const random = Math.random() * 100;
    let cumulativeChance = 0;
    let discovery = null;
    
    for (const item of discoveries) {
      cumulativeChance += item.chance;
      if (random <= cumulativeChance) {
        discovery = item;
        break;
      }
    }
    
    if (!discovery) {
      return black.reply("🕳️ لم تجد شيئاً في الكهف هذه المرة! الكهوف مليئة بالمخاطر أحياناً.");
    }
    
    const exp = Math.floor(discovery.value / 4);
    
    await usersData.set(senderID, {
      money: userData.money + discovery.value,
      exp: userData.exp + exp,
      lastCave: now
    });
    
    const response = `
⚝ استكشاف الكهف ⚝
━━━━━━━━━━━━━━━━━━━
🕳️ اكتشفت: ${discovery.name}
💰 القيمة: ${discovery.value} جوهرة
⭐ الخبرة: +${exp} نقطة
💳 رصيدك الآن: ${(userData.money + discovery.value).toLocaleString()} جوهرة
━━━━━━━━━━━━━━━━━━━
⚝ اكتشاف رائع! ⚝
    `;
    
    black.reply(response);
  }
};
