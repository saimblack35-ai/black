module.exports = {
  config: {
    name: "عمل",
    KJ: ["work", "job"],
    Auth: 0,
    Owner: "سايم",
    Info: "العمل لكسب المال",
    Hide: false,
    Class: "الفلوس",
    How: "اكتب عمل",
    Time: 1200 // 20 minutes
  },
  onType: async function({ args, black, message, usersData }) {
    const { senderID } = message;
    const userData = await usersData.get(senderID);
    const now = Date.now();
    
    // Check cooldown
    const cooldown = 20 * 60 * 1000; // 20 minutes in milliseconds
    if (userData.lastWork && (now - userData.lastWork) < cooldown) {
      const timeLeft = cooldown - (now - userData.lastWork);
      const minutesLeft = Math.ceil(timeLeft / (60 * 1000));
      return black.reply(`⏰ يجب أن تنتظر ${minutesLeft} دقيقة قبل العمل مرة أخرى`);
    }

    const jobs = [
      { name: "طبيب", min: 100, max: 300 },
      { name: "مهندس", min: 80, max: 250 },
      { name: "معلم", min: 60, max: 200 },
      { name: "طباخ", min: 40, max: 150 },
      { name: "سائق", min: 30, max: 120 },
      { name: "عامل", min: 20, max: 100 }
    ];
    
    const randomJob = jobs[Math.floor(Math.random() * jobs.length)];
    const salary = Math.floor(Math.random() * (randomJob.max - randomJob.min + 1)) + randomJob.min;
    const exp = Math.floor(salary / 2);

    await usersData.set(senderID, {
      money: userData.money + salary,
      exp: userData.exp + exp,
      lastWork: now
    });
    
    const workMessage = `
⚝ نتائج العمل ⚝
━━━━━━━━━━━━━━━━━━━
👷 المهنة: ${randomJob.name}
💰 الراتب: ${salary} جوهرة
⭐ الخبرة: +${exp} نقطة
💳 رصيدك الآن: ${(userData.money + salary).toLocaleString()} جوهرة
━━━━━━━━━━━━━━━━━━━
⚝ عمل جيد! ⚝
    `;
    
    black.reply(workMessage);
  }
};
