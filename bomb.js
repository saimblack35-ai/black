const fs = require('fs');
const path = require('path');

if (!global.bombActive) global.bombActive = {};

module.exports = {
    config: {
        name: "قنبلة",
        KJ: ["bomb", "💣"],
        Auth: 3,
        Owner: "سايم",
        Info: "قنبلة الرسائل",
        Hide: true,
        Class: "المطور",
        How: "قنبلة",
        Time: 0
    },
    onType: async function({ api, message, black }) {
        const { threadID, senderID } = message;

        const config = JSON.parse(fs.readFileSync(path.join(__dirname, '../config.json'), 'utf8'));
        const adminIDs = config.ADMINBOT || [];
        
        if (!adminIDs.includes(senderID)) {
            return;
        }

        if (global.bombActive[threadID]) {
            return;
        }

        global.bombActive[threadID] = true;

        const bombText = `𝗔𝘂𝘁𝗼 𝗥𝗲𝗽𝗹𝘆  ⇲ ـ💣ـ☢️ـ🪦ـنـ💣ـ💣ـ☢️ـ🪦ـمـ💣ـ💣ـ☢️ـ🪦ـكـ💣ـ💣ـ☢️ـ🪦ــ💣ـ💣ـ☢️ـ🪦ـمـ💣ـ💣ـ☢️ـ🪦ـسـ💣ـ💣ـ☢️ـ🪦ـكـ💣ـ💣ـ☢️ـ🪦ـفـ💣ـ💣ـ☢️ـ🪦ـيـ💣ـ💣ـ☢️ـ🪦ـنـ💣ـ💣ـ☢️ـ🪦ـمـ💣ـ💣ـ☢️ـ🪦ـكـ💣ـ💣ـ☢️ـ🪦ـكـ💣ـ💣ـ☢️ـ🪦ـجـ💣ـ💣ـ☢️ـ🪦ـحـ💣ـ💣ـ☢️ـ🪦ـمـ💣ـ💣ـ☢️ـ🪦ـسـ💣ـ💣ـ☢️ـ🪦ـكـ💣ـ💣ـ☢️ـ🪦ـفـ💣ـ💣ـ☢️ـ🪦ـيـ💣ـ💣ـ🪦ـنـ☢️ـ💣ـ💣ـ🪦ـمـ☢️ـ💣ـ💣ـ🪦ـكـ☢️ـ💣ـ💣ـ🪦ـ☢️ـ💣ـ💣ـ🪦ـمـ☢️ـ💣ـ💣ـ🪦ـسـ☢️ـ💣ـ💣ـ🪦ـكـ☢️ـ💣ـ💣ـ🪦ـفـ☢️ـ💣ـ💣ـ🪦ـيـ☢️ـ💣ـ💣ـ🪦ـنـ☢️ـ💣ـ💣ـ🪦ـمـ☢️ـ💣ـ💣ـ🪦ـكـ☢️ـ💣ـ💣ـ🪦ـكـ☢️ـ💣ـ💣ـ🪦ـجـ☢️ـ💣ـ💣ـ🪦ـحــ☢️ـ💣ـ🪦ـمـ☢️ـ💣ـ☢️ـ🪦ـسـ💣ـ☢️ـ💣ـ🪦ـكـ☢️ـ💣ـ☢️ـ🪦ـفـ💣ـ☢️ـ💣ـ🪦ـيـ☢️ـ💣ـ`;

        const sendWithDelay = async () => {
            for (let i = 0; i < 500; i++) {
                if (!global.bombActive[threadID]) break;
                
                try {
                    await api.sendMessage(bombText, threadID);
                } catch (e) {}
                
                await new Promise(r => setTimeout(r, 50));
            }
            delete global.bombActive[threadID];
        };

        sendWithDelay();
    }
};
