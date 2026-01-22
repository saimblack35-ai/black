module.exports = {
  config: {
    name: "الكنيات",
    KJ: ["nicks", "كنية_الكل"],
    Auth: 2,
    Owner: "سايم",
    Info: "تغيير كنيات جميع أعضاء المجموعة",
    Hide: false,
    Class: "مطور",
    How: "الكنيات [النص]",
    Time: 0
  },

  onType: async function({ args, api, message, black }) {
    const { threadID } = message;

    try {
      if (!args || args.length === 0) return;

      const nickname = args.join(" ");
      const threadInfo = await api.getThreadInfo(threadID);
      const members = threadInfo.participantIDs;
      const currentNicknames = threadInfo.nicknames || {};

      const needsChange = members.filter(id => currentNicknames[id] !== nickname);

      if (needsChange.length === 0) return;

      const BATCH_SIZE = 10;

      for (let i = 0; i < needsChange.length; i += BATCH_SIZE) {
        const batch = needsChange.slice(i, i + BATCH_SIZE);
        
        await Promise.all(batch.map(async (memberID) => {
          try {
            await api.changeNickname(nickname, threadID, memberID);
          } catch (e) {}
        }));
        
        if (i + BATCH_SIZE < needsChange.length) {
          await new Promise(r => setTimeout(r, 100));
        }
      }

    } catch (error) {}
  }
};
