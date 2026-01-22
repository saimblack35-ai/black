module.exports = {
  config: {
    name: "رصيد",
    KJ: ["balance", "money", "cash"],
    Auth: 0,
    Owner: "سايم",
    Info: "عرض رصيدك",
    Hide: false,
    Class: "الفلوس",
    How: "اكتب رصيد",
    Time: 0
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    
    // Calculate level
    const level = Math.floor(userData.exp / 1000) + 1;
    
    const response = `
⚝ معلومات الرصيد ⚝
━━━━━━━━━━━━━━━━━━━
👤 الاسم: ${userData.name}
💰 الرصيد: ${userData.money.toLocaleString()} جوهرة
📊 المستوى: ${level}
⭐ الخبرة: ${userData.exp.toLocaleString()} نقطة
🎮 الألعاب المربوحة: ${userData.gamesWon}
😔 الألعاب المخسورة: ${userData.gamesLost}
📈 إجمالي الأوامر: ${userData.totalCommands}
━━━━━━━━━━━━━━━━━━━
🪄🎩 تفضل سيدي، هذا رصيدك 𓆩⚝𓆪
    `;
    
    black.reply(response);
  }
};
