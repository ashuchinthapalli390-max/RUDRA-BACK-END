import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from 'discord.js';
import SocialAlert from '../../database/schemas/SocialAlert';

export const data = new SlashCommandBuilder()
  .setName('socialsetup')
  .setDescription('Configure YouTube notifications for this server.')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addStringOption(option =>
    option
      .setName('youtube_id')
      .setDescription('The YouTube channel ID (not username).')
      .setRequired(true)
  )
  .addChannelOption(option =>
    option
      .setName('channel')
      .setDescription('The channel where notifications should be posted.')
      .setRequired(true)
  );

export async function execute(interaction: CommandInteraction) {
  try {
    if (!interaction.guildId) {
      return await interaction.reply({ content: 'This command must be run in a server.', ephemeral: true });
    }

    const youtubeId = interaction.options.getString('youtube_id', true);
    const channel = interaction.options.getChannel('channel', true);

    if (!channel.isTextBased()) {
      return await interaction.reply({ content: 'Please select a text channel for notifications.', ephemeral: true });
    }

    await SocialAlert.findOneAndUpdate(
      { guildId: interaction.guildId },
      {
        guildId: interaction.guildId,
        discordChannelId: channel.id,
        youtubeChannelId: youtubeId
      },
      { upsert: true, new: true }
    );

    await interaction.reply({ content: '✅ YouTube notifications successfully configured!', ephemeral: true });
  } catch (error) {
    console.error('Error in socialsetup command:', error);
    await interaction.reply({ content: '❌ Failed to set up social alerts. Please try again later.', ephemeral: true });
  }
}
