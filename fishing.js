module.exports = {
  config: {
    name: "صيد",
    KJ: ["fish", "fishing"],
    Auth: 0,
    Owner: "سايم",
    Info: "صيد الأسماك لكسب المال",
    Hide: false,
    Class: "الفلوس",
    How: "اكتب صيد",
    Time: 300 // 5 minutes
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    const now = Date.now();
    
    // Check cooldown
    const cooldown = 5 * 60 * 1000; // 5 minutes
    if (userData.lastFishing && (now - userData.lastFishing) < cooldown) {
      const timeLeft = cooldown - (now - userData.lastFishing);
      const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
      return black.reply(`🎣 يجب أن تنتظر ${minutesLeft} دقيقة قبل الصيد مرة أخرى`);
    }

    const fishes = [
      { name: "🐟 سمكة صغيرة", value: 10, chance: 40 },
      { name: "🐠 سمكة ملونة", value: 25, chance: 30 },
      { name: "🦈 قرش صغير", value: 100, chance: 15 },
      { name: "🐙 أخطبوط", value: 150, chance: 10 },
      { name: "🦞 جراد البحر", value: 200, chance: 4 },
      { name: "🐋 حوت صغير", value: 500, chance: 1 }
    ];
    
    // Random fishing result
    const random = Math.random() * 100;
    let cumulativeChance = 0;
    let caughtFish = null;
    
    for (const fish of fishes) {
      cumulativeChance += fish.chance;
      if (random <= cumulativeChance) {
        caughtFish = fish;
        break;
      }
    }
    
    if (!caughtFish) {
      return black.reply("🎣 لم تصطد شيئاً هذه المرة! حاول مرة أخرى لاحقاً.");
    }
    
    const exp = Math.floor(caughtFish.value / 3);
    
    await usersData.set(senderID, {
      money: userData.money + caughtFish.value,
      exp: userData.exp + exp,
      lastFishing: now
    });
    
    const response = `
⚝ نتائج الصيد ⚝
━━━━━━━━━━━━━━━━━━━
🎣 الصيد: ${caughtFish.name}
💰 القيمة: ${caughtFish.value} جوهرة
⭐ الخبرة: +${exp} نقطة
💳 رصيدك الآن: ${(userData.money + caughtFish.value).toLocaleString()} جوهرة
━━━━━━━━━━━━━━━━━━━
⚝ صيد موفق! ⚝
    `;
    
    black.reply(response);
  }
};
