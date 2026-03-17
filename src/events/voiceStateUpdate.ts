import { VoiceState, PermissionFlagsBits } from 'discord.js';
import { config } from 'dotenv';

config();

const OWNER_ID = process.env.OWNER_ID;

// Tracks active status intervals per guild
const statusIntervals = new Map<string, NodeJS.Timer>();

const statusCycle = [
  'HIGHLY SECURITY PROTOCOL',
  'HEAVY SECURITY MODIFYING',
  'CHECKING SERVER LOGS',
  'CHECKING VOICE CHANNELS',
  'VERIFYING MEMBERS',
  'SECURITY MODULE'
];

function clearGuildInterval(guildId: string) {
  const interval = statusIntervals.get(guildId);
  if (interval) {
    clearInterval(interval);
    statusIntervals.delete(guildId);
  }
}

function setVoiceStatus(channel: any, status: string) {
  if (!channel?.setStatus) return;
  return channel.setStatus(status).catch((err: any) => {
    console.warn(`Failed to set voice channel status for ${channel.id}:`, err);
  });
}

export const name = 'voiceStateUpdate';

export async function execute(oldState: VoiceState, newState: VoiceState) {
  try {
    const guild = newState.guild ?? oldState.guild;
    if (!guild) return;

    // Determine bot's current voice channel
    const me = guild.members.me;
    const botVoiceChannel = me?.voice.channel;

    // If bot isn't in a voice channel, clear existing interval for this guild
    if (!botVoiceChannel) {
      clearGuildInterval(guild.id);
      return;
    }

    // Ensure we have ManageChannels permission to set status
    const permissions = botVoiceChannel.permissionsFor(me!);
    if (!permissions?.has(PermissionFlagsBits.ManageChannels)) {
      console.warn(`Missing ManageChannels permission in voice channel ${botVoiceChannel.id}. Cannot set status.`);
      clearGuildInterval(guild.id);
      return;
    }

    // Gather members currently in the bot's voice channel (excluding bots)
    const members = botVoiceChannel.members;
    const nonBotMembers = members.filter((m) => !m.user.bot);

    // Priority 1: Bot Owner present
    if (nonBotMembers.some((m) => m.id === OWNER_ID)) {
      clearGuildInterval(guild.id);
      await setVoiceStatus(botVoiceChannel, 'SERVER UNDER ASHU SECURITY MODULE');
      return;
    }

    // Priority 2: Guild Owner present
    if (nonBotMembers.some((m) => m.id === guild.ownerId)) {
      clearGuildInterval(guild.id);
      await setVoiceStatus(botVoiceChannel, 'THANKS FOR CHOOSING ME AND SERVER UNDER HIGH SECURITY PROTOCOL');
      return;
    }

    // Priority 3: Normal users present
    if (nonBotMembers.size > 0) {
      clearGuildInterval(guild.id);
      await setVoiceStatus(botVoiceChannel, '&play song and chill man');
      return;
    }

    // Priority 4: Bot is solo in channel
    if (members.size === 1) {
      // If interval already exists, do nothing
      if (statusIntervals.has(guild.id)) return;

      let index = 0;
      const interval = setInterval(async () => {
        try {
          const currentChannel = guild.members.me?.voice.channel;
          if (!currentChannel) {
            clearGuildInterval(guild.id);
            return;
          }

          await setVoiceStatus(currentChannel, statusCycle[index]);
          index = (index + 1) % statusCycle.length;
        } catch (err) {
          console.warn('Error cycling voice status:', err);
        }
      }, 20_000);

      statusIntervals.set(guild.id, interval);
      return;
    }

    // Otherwise (no one in channel but bot), clear interval and leave status alone
    clearGuildInterval(guild.id);
  } catch (error) {
    console.error('Error in voiceStateUpdate handler:', error);
  }
}
