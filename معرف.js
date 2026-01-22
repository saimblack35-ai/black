module.exports = {
  config: {
    name: "معرف",
    KJ: ["معرف"],
    Auth: 1,
    Owner: "سايم",
    Info: "عرض معرف المجموعة",
    Hide: false,
    Class: "معلومات",
    How: "اكتب معرف",
    Time: 3
  },
  onType: async function({ args, black, message, api }) {
    const { threadID } = message;
    
    try {
      black.reply(threadID);
    } catch (error) {
      black.reply(threadID);
    }
  }
};
