module.exports = {
  config: {
    name: "ايدي",
    KJ: ["id", "uid"],
    Auth: 1, // متاح للجميع
    Owner: "سايم",
    Info: "عرض معرف حسابك",
    Hide: false,
    Class: "معلومات",
    How: "اكتب ايدي",
    Time: 3
  },
  onType: async function({ args, black, message, api }) {
    const { senderID, messageReply } = message;
    
    try {
      let targetID = senderID;
      
      if (messageReply && messageReply.senderID) {
        targetID = messageReply.senderID;
      } else if (message.messageReply && message.messageReply.senderID) {
        targetID = message.messageReply.senderID;
      } else if (message.messageReply && message.messageReply.userID) {
        targetID = message.messageReply.userID;
      }
      
      black.reply(targetID);
      
    } catch (error) {
      black.reply(senderID);
    }
  }
};