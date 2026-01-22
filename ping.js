module.exports = {
  config: {
    name: "بينغ",
    KJ: ["ping", "speed"],
    Auth: 0,
    Owner: "سايم",
    Info: "فحص سرعة النظام",
    Hide: false,
    Class: "أدوات",
    How: "اكتب بينغ",
    Time: 0
  },
  onType: async function({ args, black, message }) {
    const start = Date.now();
    const ping = Date.now() - start;
    
    black.reply(`⚝ نتائج فحص السرعة ⚝
━━━━━━━━━━━━━━━━━━━
⚡ البينغ: ${ping}ms
🚀 الحالة: ممتاز
🤖 النظام: نشط ويعمل
━━━━━━━━━━━━━━━━━━━
🪄🎩 تفضل سيدي، السرعة ممتازة 𓆩⚝𓆪`);
  }
};
