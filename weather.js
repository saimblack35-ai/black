module.exports = {
  config: {
    name: "طقس",
    KJ: ["weather", "climate"],
    Auth: 0,
    Owner: "سايم",
    Info: "معرفة حالة الطقس",
    Hide: false,
    Class: "أدوات",
    How: "اكتب طقس + اسم المدينة",
    Time: 0
  },
  onType: async function({ args, black, message }) {
    const city = args.join(" ");
    
    if (!city) {
      return black.reply("🌤️ يرجى كتابة اسم المدينة\nمثال: طقس الرياض");
    }
    
    // Simple weather simulation for demo
    const weathers = [
      { condition: "مشمس", temp: 32, humidity: 45, emoji: "☀️" },
      { condition: "غائم جزئياً", temp: 28, humidity: 60, emoji: "⛅" },
      { condition: "ممطر", temp: 22, humidity: 85, emoji: "🌧️" },
      { condition: "عاصف", temp: 18, humidity: 70, emoji: "🌪️" },
      { condition: "ضبابي", temp: 15, humidity: 90, emoji: "🌫️" }
    ];
    
    const randomWeather = weathers[Math.floor(Math.random() * weathers.length)];
    
    const response = `
⚝ حالة الطقس ⚝
━━━━━━━━━━━━━━━━━━━
📍 المدينة: ${city}
${randomWeather.emoji} الحالة: ${randomWeather.condition}
🌡️ درجة الحرارة: ${randomWeather.temp}°C
💧 الرطوبة: ${randomWeather.humidity}%
🕐 التوقيت: ${new Date().toLocaleTimeString('ar-SA')}
━━━━━━━━━━━━━━━━━━━
⚝ Black Bot Weather ⚝
    `;
    
    black.reply(response);
  }
};
