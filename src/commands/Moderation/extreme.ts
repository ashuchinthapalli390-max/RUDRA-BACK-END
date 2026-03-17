import { Message, PermissionFlagsBits, EmbedBuilder, Guild, ChannelType } from 'discord.js';
import { config } from 'dotenv';
import UserVIP from '../../database/schemas/UserVIP';

config();

const OWNER_ID = process.env.OWNER_ID;

export const name = 'extreme';
export const description = 'Initiate full server lockdown (VIP/Owner + Admin only).';

export async function execute(message: Message, args: string[]) {
  if (!message.guild || !message.member) return;

  // Permission check: must be server admin
  if (!message.member.permissions.has(PermissionFlagsBits.Administrator)) {
    return void message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('⛔ Permission Denied')
          .setDescription('You must have **Administrator** permissions to run this command.')
      ]
    });
  }

  // Owner or active VIP check
  const isOwner = message.author.id === OWNER_ID;
  let isVIP = false;

  if (!isOwner) {
    try {
      const vip = await UserVIP.findOne({
        userId: message.author.id,
        expiresAt: { $gt: new Date() }
      });

      isVIP = !!vip;
    } catch (error) {
      console.error('Failed checking VIP status:', error);
    }
  }

  if (!isOwner && !isVIP) {
    return void message.reply({
      embeds: [
        new EmbedBuilder()
          .setColor('#FF0000')
          .setTitle('⛔ Access Restricted')
          .setDescription('Only the bot owner or active VIPs may execute **EXTREME LOCKDOWN**.')
      ]
    });
  }

  const guild: Guild = message.guild;
  const everyoneRole = guild.roles.everyone;

  const lockEmbed = new EmbedBuilder()
    .setColor('#B30000')
    .setTitle('🚨 EXTREME LOCKDOWN INITIATED 🚨')
    .setDescription(`All Text and Voice channels have been locked down by <@${message.author.id}>.`)
    .setTimestamp();

  await message.channel.send({ embeds: [lockEmbed] });

  // Lockdown channels
  const promises: Promise<any>[] = [];

  guild.channels.cache.forEach((channel) => {
    if (channel.type === ChannelType.GuildText) {
      promises.push(
        channel.permissionOverwrites.edit(everyoneRole, {
          SendMessages: false
        }).catch((err) => {
          console.warn(`Failed to lock text channel ${channel.id}:`, err);
        })
      );
    }

    if (channel.type === ChannelType.GuildVoice) {
      promises.push(
        channel.permissionOverwrites.edit(everyoneRole, {
          Connect: false
        }).catch((err) => {
          console.warn(`Failed to lock voice channel ${channel.id}:`, err);
        })
      );
    }
  });

  // Update verification level if possible
  promises.push(
    guild.setVerificationLevel('High').catch((err) => {
      console.warn('Unable to set verification level:', err);
    })
  );

  await Promise.all(promises);

  const doneEmbed = new EmbedBuilder()
    .setColor('#FF0000')
    .setTitle('✅ STATUS: LOCKDOWN COMPLETE')
    .setDescription('All applicable channels have been locked and server verification set to Highest where possible.')
    .setTimestamp();

  await message.channel.send({ embeds: [doneEmbed] });
}
