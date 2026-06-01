require('dotenv').config();
const { Client, GatewayIntentBits, EmbedBuilder } = require('discord.js');
const http = require('http');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages
    ]
});

client.once('ready', () => {
    console.log(`✅ Bot is online as ${client.user.tag}`);
});

// HTTP server that receives report data from the Minecraft plugin
const server = http.createServer(async (req, res) => {
    if (req.method !== 'POST' || req.url !== '/report') {
        res.writeHead(404);
        res.end();
        return;
    }

    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', async () => {
        try {
            const data = JSON.parse(body);
            const { reporter, reported, server: serverName } = data;

            const embed = new EmbedBuilder()
                .setTitle('🚨 New Player Report')
                .setColor(0xFF0000)
                .addFields(
                    { name: '👤 Reporter',        value: reporter,    inline: true },
                    { name: '🎯 Reported Player', value: reported,    inline: true },
                    { name: '🖥️ Server',          value: serverName,  inline: true }
                )
                .setTimestamp()
                .setFooter({ text: 'Chroma MC Report System' });

            const staffChannel = await client.channels.fetch(process.env.STAFF_CHANNEL_ID);
            await staffChannel.send({
                content: '@here',
                embeds: [embed]
            });

            res.writeHead(200);
            res.end(JSON.stringify({ success: true }));
        } catch (err) {
            console.error('Error handling report:', err);
            res.writeHead(500);
            res.end(JSON.stringify({ error: err.message }));
        }
    });
});

server.listen(3000, () => {
    console.log('🌐 HTTP server listening on port 3000');
});

client.login(process.env.DISCORD_TOKEN);