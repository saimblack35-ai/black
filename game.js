module.exports = {
  config: {
    name: "لعبة",
    KJ: ["game", "play"],
    Auth: 0,
    Owner: "سايم",
    Info: "ألعاب متنوعة",
    Hide: false,
    Class: "ألعاب",
    How: "اكتب لعبة + نوع اللعبة",
    Time: 0
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    
    const gameType = args[0]?.toLowerCase();
    
    if (!gameType) {
      return black.reply(`🎮 الألعاب المتاحة:
━━━━━━━━━━━━━━━━━━━
🎲 لعبة أرقام - اكتب: لعبة ارقام
✂️ حجر ورقة مقص - اكتب: لعبة حجر
🎯 تخمين الرقم - اكتب: لعبة تخمين
━━━━━━━━━━━━━━━━━━━
⚝ اختر لعبتك! ⚝`);
    }
    
    if (gameType === "ارقام" || gameType === "numbers") {
      return await this.playNumberGame(black, userData, usersData, senderID);
    }
    
    if (gameType === "حجر" || gameType === "rock") {
      const choice = args[1];
      return await this.playRockPaperScissors(black, userData, usersData, senderID, choice);
    }
    
    if (gameType === "تخمين" || gameType === "guess") {
      const guess = parseInt(args[1]);
      return await this.playGuessNumber(black, userData, usersData, senderID, guess);
    }
    
    black.reply("❌ نوع لعبة غير معروف! اكتب 'لعبة' لرؤية الألعاب المتاحة.");
  },
  
  async playNumberGame(black, userData, usersData, senderID) {
    const userNumber = Math.floor(Math.random() * 6) + 1;
    const botNumber = Math.floor(Math.random() * 6) + 1;
    
    let result, prize = 0, exp = 5;
    
    if (userNumber > botNumber) {
      result = "فزت!";
      prize = 50;
      exp = 10;
      userData.gamesWon++;
    } else if (userNumber < botNumber) {
      result = "خسرت!";
      userData.gamesLost++;
    } else {
      result = "تعادل!";
      prize = 25;
    }
    
    await usersData.set(senderID, {
      money: userData.money + prize,
      exp: userData.exp + exp,
      gamesWon: userData.gamesWon,
      gamesLost: userData.gamesLost
    });
    
    const response = `
⚝ لعبة الأرقام ⚝
━━━━━━━━━━━━━━━━━━━
🎲 رقمك: ${userNumber}
🤖 رقم النظام: ${botNumber}
🏆 النتيجة: ${result}
💰 الجائزة: ${prize} جوهرة
⭐ الخبرة: +${exp} نقطة
━━━━━━━━━━━━━━━━━━━
⚝ ${result} ⚝
    `;
    
    black.reply(response);
  },
  
  async playRockPaperScissors(black, userData, usersData, senderID, choice) {
    if (!choice) {
      return black.reply("✂️ اختر: حجر، ورقة، مقص\nمثال: لعبة حجر حجر");
    }
    
    const choices = ["حجر", "ورقة", "مقص"];
    const botChoice = choices[Math.floor(Math.random() * choices.length)];
    const userChoice = choice.toLowerCase();
    
    if (!choices.includes(userChoice)) {
      return black.reply("❌ اختيار غير صحيح! اختر: حجر، ورقة، مقص");
    }
    
    let result, prize = 0, exp = 5;
    
    if (userChoice === botChoice) {
      result = "تعادل!";
      prize = 25;
    } else if (
      (userChoice === "حجر" && botChoice === "مقص") ||
      (userChoice === "ورقة" && botChoice === "حجر") ||
      (userChoice === "مقص" && botChoice === "ورقة")
    ) {
      result = "فزت!";
      prize = 75;
      exp = 15;
      userData.gamesWon++;
    } else {
      result = "خسرت!";
      userData.gamesLost++;
    }
    
    await usersData.set(senderID, {
      money: userData.money + prize,
      exp: userData.exp + exp,
      gamesWon: userData.gamesWon,
      gamesLost: userData.gamesLost
    });
    
    const response = `
⚝ حجر ورقة مقص ⚝
━━━━━━━━━━━━━━━━━━━
✂️ اختيارك: ${userChoice}
🤖 اختيار النظام: ${botChoice}
🏆 النتيجة: ${result}
💰 الجائزة: ${prize} جوهرة
⭐ الخبرة: +${exp} نقطة
━━━━━━━━━━━━━━━━━━━
⚝ ${result} ⚝
    `;
    
    black.reply(response);
  },
  
  async playGuessNumber(black, userData, usersData, senderID, guess) {
    if (!guess || guess < 1 || guess > 10) {
      return black.reply("🎯 خمن رقماً من 1 إلى 10\nمثال: لعبة تخمين 7");
    }
    
    const correctNumber = Math.floor(Math.random() * 10) + 1;
    let result, prize = 0, exp = 5;
    
    if (guess === correctNumber) {
      result = "مبروك! خمنت الرقم الصحيح!";
      prize = 100;
      exp = 20;
      userData.gamesWon++;
    } else {
      result = "للأسف، لم تخمن الرقم الصحيح!";
      userData.gamesLost++;
    }
    
    await usersData.set(senderID, {
      money: userData.money + prize,
      exp: userData.exp + exp,
      gamesWon: userData.gamesWon,
      gamesLost: userData.gamesLost
    });
    
    const response = `
⚝ تخمين الرقم ⚝
━━━━━━━━━━━━━━━━━━━
🎯 توقعك: ${guess}
🎲 الرقم الصحيح: ${correctNumber}
🏆 النتيجة: ${result}
💰 الجائزة: ${prize} جوهرة
⭐ الخبرة: +${exp} نقطة
━━━━━━━━━━━━━━━━━━━
⚝ ${result} ⚝
    `;
    
    black.reply(response);
  }
};
