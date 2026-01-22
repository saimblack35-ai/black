module.exports = {
  config: {
    name: "رتبة",
    KJ: ["rank", "level"],
    Auth: 0,
    Owner: "سايم",
    Info: "عرض رتبتك ومستواك",
    Hide: false,
    Class: "الأدوات",
    How: "اكتب رتبة",
    Time: 0
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    
    // Calculate level based on experience
    const level = Math.floor(userData.exp / 1000) + 1;
    const expForNextLevel = level * 1000;
    const expProgress = userData.exp % 1000;
    const progressPercent = Math.floor((expProgress / 1000) * 100);
    
    // Determine rank based on level
    let rank = "مبتدئ";
    let rankEmoji = "🥉";
    
    if (level >= 50) {
      rank = "أسطوري";
      rankEmoji = "👑";
    } else if (level >= 30) {
      rank = "خبير";
      rankEmoji = "💎";
    } else if (level >= 20) {
      rank = "محترف";
      rankEmoji = "🥇";
    } else if (level >= 10) {
      rank = "متقدم";
      rankEmoji = "🥈";
    } else if (level >= 5) {
      rank = "متوسط";
      rankEmoji = "🏅";
    }
    
    const progressBar = "█".repeat(Math.floor(progressPercent / 10)) + "░".repeat(10 - Math.floor(progressPercent / 10));
    
    const rankMessage = `
⚝ معلومات الرتبة ⚝
━━━━━━━━━━━━━━━━━━━
👤 الاسم: ${userData.name}
${rankEmoji} الرتبة: ${rank}
📊 المستوى: ${level}
⭐ الخبرة: ${userData.exp.toLocaleString()}
📈 التقدم: ${expProgress}/${1000} (${progressPercent}%)
▓ ${progressBar} ▓
💰 الرصيد: ${userData.money.toLocaleString()} جوهرة
━━━━━━━━━━━━━━━━━━━
🎯 الهدف التالي: المستوى ${level + 1}
⚝ استمر في التقدم! ⚝
    `;
    
    black.reply(rankMessage);
  }
};
