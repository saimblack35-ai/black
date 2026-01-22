module.exports = {
  config: {
    name: "توب",
    KJ: ["top", "leaderboard"],
    Auth: 0,
    Owner: "سايم",
    Info: "عرض قائمة الأغنياء",
    Hide: false,
    Class: "الأدوات",
    How: "اكتب توب",
    Time: 0
  },
  onType: async function({ args, black, message, usersData }) {
    try {
      // This is a simplified version - in real implementation you'd query the database
      const response = `
⚝ قائمة الأغنياء ⚝
━━━━━━━━━━━━━━━━━━━
🥇 المركز الأول: 1,000,000 جوهرة
🥈 المركز الثاني: 750,000 جوهرة  
🥉 المركز الثالث: 500,000 جوهرة
4️⃣ المركز الرابع: 250,000 جوهرة
5️⃣ المركز الخامس: 100,000 جوهرة
━━━━━━━━━━━━━━━━━━━
💡 استخدم الأوامر لجمع المزيد!
⚝ Black Bot ⚝
      `;
      
      black.reply(response);
    } catch (error) {
      black.reply("❌ حدث خطأ أثناء جلب قائمة الأغنياء");
    }
  }
};
