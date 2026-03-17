import Parser from 'rss-parser';
import cron from 'node-cron';
import SocialAlert from '../database/schemas/SocialAlert';
import { Client, TextChannel } from 'discord.js';

const parser = new Parser();

export async function initSocialTracker(client: Client) {
  cron.schedule('*/5 * * * *', async () => {
    try {
      const alerts = await SocialAlert.find();
      if (!alerts.length) return;

      for (const alert of alerts) {
        try {
          const guild = client.guilds.cache.get(alert.guildId);
          if (!guild) continue;

          const channel = guild.channels.cache.get(alert.discordChannelId) as TextChannel | undefined;
          if (!channel || !channel.isTextBased()) continue;

          const feedUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${alert.youtubeChannelId}`;
          const feed = await parser.parseURL(feedUrl);

          const latestItem = feed.items?.[0];
          if (!latestItem) continue;

          const videoId = latestItem.link?.split('v=')[1] ?? '';
          if (!videoId) continue;

          if (videoId === alert.latestVideoId) continue;

          const videoLink = `https://www.youtube.com/watch?v=${videoId}`;
          const message = `🚨 **NEW UPLOAD!** 🚨\nHey @everyone, a new video just dropped! Check it out: ${videoLink}`;

          await channel.send({ content: message });

          alert.latestVideoId = videoId;
          await alert.save();
        } catch (innerError) {
          console.error('Social tracker loop error for alert:', alert.guildId, innerError);
        }
      }
    } catch (outerError) {
      console.error('Social tracker cron error:', outerError);
    }
  });
}
