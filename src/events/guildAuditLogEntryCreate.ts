import {
  AuditLogEvent,
  EmbedBuilder,
  GuildAuditLogsEntry,
  TextChannel
} from 'discord.js';
import { config } from 'dotenv';
import UserVIP from '../database/schemas/UserVIP';

config();

const OWNER_ID = process.env.OWNER_ID;
const LOG_CHANNEL_ID = process.env.LOG_CHANNEL_ID;

export const name = 'guildAuditLogEntryCreate';

function getLogChannel(guild: any): TextChannel | null {
  if (!guild) return null;

  // Prefer explicitly configured log channel
  if (LOG_CHANNEL_ID) {
    const configured = guild.channels.cache.get(LOG_CHANNEL_ID);
    if (configured && configured.isTextBased()) return configured as TextChannel;
  }

  // Fallback: look for common names
  const fallback = guild.channels.cache.find((c: any) => {
    if (!c || !c.isTextBased) return false;
    const name = (c.name ?? '').toString().toLowerCase();
    return name.includes('mod') || name.includes('log') || name.includes('audit');
  });

  return (fallback && fallback.isTextBased && fallback.isTextBased()) ? (fallback as TextChannel) : null;
}

async function isWhitelisted(executorId: string, guildOwnerId: string): Promise<boolean> {
  if (!executorId) return true;
  if (executorId === OWNER_ID) return true;
  if (executorId === guildOwnerId) return true;

  try {
    const vipEntry = await UserVIP.findOne({
      userId: executorId,
      expiresAt: { $gt: new Date() }
    });

    return !!vipEntry;
  } catch (error) {
    console.error('Failed to query VIP status:', error);
    // If we cannot verify, err on the side of safety and allow (to avoid accidental bans)
    return true;
  }
}

function createAlertEmbed(entry: GuildAuditLogsEntry, banned: boolean) {
  const action = entry.action;
  const executor = entry.executor;
  const target = entry.target;
  const targetStr = typeof target === 'object' && target ? JSON.stringify(target) : `${target}`;

  return new EmbedBuilder()
    .setColor('#B30000')
    .setTitle('🚨 ANTINUKE ALERT — Unauthorized Action Detected')
    .addFields(
      { name: 'Action', value: `[1m${AuditLogEvent[action] ?? action}[0m`, inline: true },
      { name: 'Executor', value: `${executor?.tag ?? 'Unknown'} (${executor?.id ?? 'Unknown'})`, inline: true },
      { name: 'Target', value: targetStr ?? 'N/A', inline: true },
      { name: 'Result', value: banned ? '✅ Executor has been banned' : '⚠️ No action taken', inline: true }
    )
    .setTimestamp();
}

export async function execute(entry: GuildAuditLogsEntry) {
  try {
    if (!entry || !entry.guild) return;

    const relevantActions = new Set<AuditLogEvent>([
      AuditLogEvent.ChannelDelete,
      AuditLogEvent.RoleDelete,
      AuditLogEvent.MemberBanAdd,
      AuditLogEvent.MemberKick,
      AuditLogEvent.WebhookCreate,
      AuditLogEvent.BotAdd,
      AuditLogEvent.GuildUpdate
    ]);

    if (!relevantActions.has(entry.action)) return;

    const executor = entry.executor;
    if (!executor) return;

    const whitelisted = await isWhitelisted(executor.id, entry.guild.ownerId);
    if (whitelisted) return;

    // Attempt to ban the executor immediately
    let banned = false;
    try {
      await entry.guild.members.ban(executor.id, {
        reason: 'Antinuke: Unauthorized Server Modification'
      });
      banned = true;
    } catch (banError) {
      console.error('Failed to ban executor during antinuke response:', banError);
    }

    // Send alert to log channel
    const logChannel = getLogChannel(entry.guild);
    if (!logChannel) return;

    const alertEmbed = createAlertEmbed(entry, banned);
    await logChannel.send({ embeds: [alertEmbed] });
  } catch (error) {
    console.error('Error handling guildAuditLogEntryCreate event:', error);
  }
}
