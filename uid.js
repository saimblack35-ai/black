module.exports = {
  config: {
    name: "ايدي",
    KJ: ["uid", "id"],
    Auth: 0,
    Owner: "سايم",
    Info: "معرفة الايدي",
    Hide: false,
    Class: "أدوات",
    How: "اكتب ايدي أو رد على رسالة",
    Time: 0
  },
  onType: async function({ args, black, message }) {
    const { senderID, messageReply } = message;
    
    let targetID = senderID;
    let targetName = "أنت";
    
    if (messageReply) {
      targetID = messageReply.senderID;
      targetName = "المستخدم المحدد";
    }
    
    const response = `
⚝ معلومات المستخدم ⚝
━━━━━━━━━━━━━━━━━━━
👤 ${targetName}
🆔 الايدي: ${targetID}
━━━━━━━━━━━━━━━━━━━
⚝ Black Bot ⚝
    `;
    
    black.reply(response);
  }
};
