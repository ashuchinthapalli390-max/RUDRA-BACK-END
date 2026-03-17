import { Message, EmbedBuilder } from 'discord.js';
import { Player } from 'discord-player';

export const name = '8d';
export const description = 'Toggle 8D spatial audio mode for the current queue.';

export async function execute(message: Message, args: string[], client: any) {
  const player: Player = (client as any).player;

  if (!player) {
    return await message.reply('⛔ Music system not initialized.');
  }

  const queue = player.nodes.get(message.guild!.id);
  if (!queue) {
    return await message.reply('❌ There is no active queue right now.');
  }

  if (!queue.isPlaying()) {
    return await message.reply('❌ The queue is not currently playing.');
  }

  try {
    // Toggle 8D spatial audio filter (ffmpeg-based)
    const ffmpegFilters = queue.filters.ffmpeg;
    if (!ffmpegFilters) {
      return await message.reply('⚠️ Your current player version does not support ffmpeg filters.');
    }

    ffmpegFilters.toggle(['8D']);

    const embed = new EmbedBuilder()
      .setColor('#4B0082')
      .setTitle('🎧 8D Spatial Audio Mode has been toggled!')
      .setDescription('Put on your earbuds and enjoy the spatial audio experience.')
      .addFields(
        { name: 'Status', value: ffmpegFilters.isEnabled('8D') ? 'Enabled' : 'Disabled', inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('Error toggling 8D mode:', error);
    await message.reply('❌ Failed to toggle 8D mode.');
  }
}
