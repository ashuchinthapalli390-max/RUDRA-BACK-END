import fs from 'fs';
import path from 'path';

interface CommandDefinition {
  name: string;
  description: string;
  folder: string;
}

const baseCommandPath = path.join(__dirname, '../src/commands');

const commandDefinitions: CommandDefinition[] = [
  // Moderation
  { name: 'ban', description: 'Ban a user from the server.', folder: 'Moderation' },
  { name: 'kick', description: 'Kick a user from the server.', folder: 'Moderation' },
  { name: 'mute', description: 'Mute a user in voice and text.', folder: 'Moderation' },
  { name: 'unmute', description: 'Unmute a user in voice and text.', folder: 'Moderation' },
  { name: 'warn', description: 'Warn a user and log the warning.', folder: 'Moderation' },
  { name: 'warnings', description: 'List warnings for a user.', folder: 'Moderation' },
  { name: 'clearwarnings', description: 'Clear warnings for a user.', folder: 'Moderation' },
  { name: 'purge', description: 'Bulk delete messages in a channel.', folder: 'Moderation' },
  { name: 'lock', description: 'Lock a text channel.', folder: 'Moderation' },
  { name: 'unlock', description: 'Unlock a text channel.', folder: 'Moderation' },
  { name: 'slowmode', description: 'Set channel slowmode.', folder: 'Moderation' },
  { name: 'nick', description: 'Change a user nickname.', folder: 'Moderation' },
  { name: 'softban', description: 'Softban a user (ban + unban).', folder: 'Moderation' },
  { name: 'hackban', description: 'Ban a user by ID (not in server).', folder: 'Moderation' },
  { name: 'role', description: 'Add or remove roles from a user.', folder: 'Moderation' },
  { name: 'unban', description: 'Unban a user by ID.', folder: 'Moderation' },
  { name: 'unbanall', description: 'Unban all users from the server.', folder: 'Moderation' },
  { name: 'freeze', description: 'Freeze a user (remove roles).', folder: 'Moderation' },
  { name: 'thaw', description: 'Thaw a previously frozen user.', folder: 'Moderation' },
  { name: 'modlog', description: 'Configure the moderation logging channel.', folder: 'Moderation' },

  // Antinuke (44 toggles)
  { name: 'antinuke-toggle', description: 'Toggle the entire anti-nuke system.', folder: 'Antinuke' },
  { name: 'antinuke-ban', description: 'Protect against unauthorized bans.', folder: 'Antinuke' },
  { name: 'antinuke-kick', description: 'Protect against unauthorized kicks.', folder: 'Antinuke' },
  { name: 'antinuke-role-create', description: 'Protect against unauthorized role creation.', folder: 'Antinuke' },
  { name: 'antinuke-role-delete', description: 'Protect against unauthorized role deletion.', folder: 'Antinuke' },
  { name: 'antinuke-role-update', description: 'Protect against unauthorized role updates.', folder: 'Antinuke' },
  { name: 'antinuke-channel-create', description: 'Protect against unauthorized channel creation.', folder: 'Antinuke' },
  { name: 'antinuke-channel-delete', description: 'Protect against unauthorized channel deletion.', folder: 'Antinuke' },
  { name: 'antinuke-channel-update', description: 'Protect against unauthorized channel updates.', folder: 'Antinuke' },
  { name: 'antinuke-webhook-create', description: 'Protect against unauthorized webhook creation.', folder: 'Antinuke' },
  { name: 'antinuke-webhook-delete', description: 'Protect against unauthorized webhook deletion.', folder: 'Antinuke' },
  { name: 'antinuke-webhook-update', description: 'Protect against unauthorized webhook updates.', folder: 'Antinuke' },
  { name: 'antinuke-nickname-change', description: 'Protect against mass nickname changes.', folder: 'Antinuke' },
  { name: 'antinuke-prune', description: 'Protect against mass prune actions.', folder: 'Antinuke' },
  { name: 'antinuke-emoji-create', description: 'Protect against unauthorized emoji uploads.', folder: 'Antinuke' },
  { name: 'antinuke-emoji-delete', description: 'Protect against unauthorized emoji deletion.', folder: 'Antinuke' },
  { name: 'antinuke-emoji-update', description: 'Protect against unauthorized emoji updates.', folder: 'Antinuke' },
  { name: 'antinuke-invite-create', description: 'Protect against unauthorized invite creation.', folder: 'Antinuke' },
  { name: 'antinuke-invite-delete', description: 'Protect against unauthorized invite deletion.', folder: 'Antinuke' },
  { name: 'antinuke-apikey-leak', description: 'Protect against API key leakage.', folder: 'Antinuke' },
  { name: 'antinuke-url-ban', description: 'Protect against rogue URL posting.', folder: 'Antinuke' },
  { name: 'antinuke-membership-screening', description: 'Protect membership screening settings.', folder: 'Antinuke' },
  { name: 'antinuke-integration-create', description: 'Protect against application integration creation.', folder: 'Antinuke' },
  { name: 'antinuke-integration-delete', description: 'Protect against application integration deletion.', folder: 'Antinuke' },
  { name: 'antinuke-integration-update', description: 'Protect against application integration updates.', folder: 'Antinuke' },
  { name: 'antinuke-role-position', description: 'Protect against role position changes.', folder: 'Antinuke' },
  { name: 'antinuke-audit-log', description: 'Monitor audit log for suspicious actions.', folder: 'Antinuke' },
  { name: 'antinuke-room-raid', description: 'Protect against mass room creation.', folder: 'Antinuke' },
  { name: 'antinuke-boost', description: 'Protect against boost-related abuses.', folder: 'Antinuke' },
  { name: 'antinuke-nuke', description: 'Protect against server nukes.', folder: 'Antinuke' },
  { name: 'antinuke-permission-reset', description: 'Protect against permission resets.', folder: 'Antinuke' },
  { name: 'antinuke-anti-spam', description: 'Enable anti-spam protections.', folder: 'Antinuke' },
  { name: 'antinuke-anti-raid', description: 'Enable anti-raid protections.', folder: 'Antinuke' },
  { name: 'antinuke-anti-alt', description: 'Protect against alt account join floods.', folder: 'Antinuke' },
  { name: 'antinuke-anti-vanity', description: 'Protect against vanity URL changes.', folder: 'Antinuke' },
  { name: 'antinuke-banlist-check', description: 'Check banned users list for anomalies.', folder: 'Antinuke' },
  { name: 'antinuke-action-logger', description: 'Log anti-nuke actions to a channel.', folder: 'Antinuke' },
  { name: 'antinuke-role-protection', description: 'Protect admin roles from being modified.', folder: 'Antinuke' },
  { name: 'antinuke-permission-lock', description: 'Lock down permissions to safe defaults.', folder: 'Antinuke' },
  { name: 'antinuke-dm-protection', description: 'Protect against malicious DM actions.', folder: 'Antinuke' },
  { name: 'antinuke-ban-protection', description: 'Protect against mass banning.', folder: 'Antinuke' },
  { name: 'antinuke-blacklist', description: 'Manage user blacklist for anti-nuke.', folder: 'Antinuke' },

  // Utility
  { name: 'ping', description: 'Check bot latency.', folder: 'Utility' },
  { name: 'uptime', description: 'Show bot uptime.', folder: 'Utility' },
  { name: 'stats', description: 'Show bot statistics.', folder: 'Utility' },
  { name: 'serverinfo', description: 'Show server information.', folder: 'Utility' },
  { name: 'userinfo', description: 'Show user information.', folder: 'Utility' },
  { name: 'avatar', description: 'Show user avatar.', folder: 'Utility' },
  { name: 'roleinfo', description: 'Show role information.', folder: 'Utility' },
  { name: 'botinfo', description: 'Show bot information.', folder: 'Utility' },
  { name: 'poll', description: 'Create a quick reaction poll.', folder: 'Utility' },
  { name: 'remind', description: 'Set a reminder.', folder: 'Utility' },
  { name: 'translate', description: 'Translate text to another language.', folder: 'Utility' },
  { name: 'weather', description: 'Get weather information for a location.', folder: 'Utility' },
  { name: 'time', description: 'Get time for a timezone.', folder: 'Utility' },
  { name: 'roleclaim', description: 'Let members claim roles.', folder: 'Utility' },
  { name: 'color', description: 'Generate a random color embed.', folder: 'Utility' },
  { name: 'invite', description: 'Generate an invite link.', folder: 'Utility' },
  { name: 'emoji', description: 'Show an emoji preview.', folder: 'Utility' },
  { name: 'emojify', description: 'Emoji-fy your text.', folder: 'Utility' },
  { name: 'pollresults', description: 'Show poll results.', folder: 'Utility' },

  // Voice
  { name: 'join', description: 'Make the bot join your voice channel.', folder: 'Voice' },
  { name: 'leave', description: 'Make the bot leave voice channel.', folder: 'Voice' },
  { name: 'mutevoice', description: 'Mute a user in voice.', folder: 'Voice' },
  { name: 'unmutevoice', description: 'Unmute a user in voice.', folder: 'Voice' },
  { name: 'vc-deafen', description: 'Deafen a user in voice.', folder: 'Voice' },
  { name: 'vc-undeafen', description: 'Undeafen a user in voice.', folder: 'Voice' },
  { name: 'vc-move', description: 'Move a user to another voice channel.', folder: 'Voice' },
  { name: 'vc-lock', description: 'Lock a voice channel.', folder: 'Voice' },
  { name: 'vc-unlock', description: 'Unlock a voice channel.', folder: 'Voice' },
  { name: 'vc-volume', description: 'Set voice volume for the channel.', folder: 'Voice' },

  // Music
  { name: 'pause', description: 'Pause the current song.', folder: 'Music' },
  { name: 'resume', description: 'Resume paused music.', folder: 'Music' },
  { name: 'skip', description: 'Skip the current song.', folder: 'Music' },
  { name: 'stop', description: 'Stop the music and clear the queue.', folder: 'Music' },
  { name: 'queue', description: 'Show current music queue.', folder: 'Music' },
  { name: 'nowplaying', description: 'Show the current song.', folder: 'Music' },
  { name: 'volume', description: 'Set the music volume.', folder: 'Music' },
  { name: 'loop', description: 'Toggle loop for the queue.', folder: 'Music' },
  { name: 'shuffle', description: 'Shuffle the queue.', folder: 'Music' },
  { name: 'seek', description: 'Seek to a position in the song.', folder: 'Music' },
  { name: 'lyrics', description: 'Fetch lyrics for the current song.', folder: 'Music' },
  { name: 'bassboost', description: 'Toggle bass boost filter.', folder: 'Music' },
  { name: 'nightcore', description: 'Toggle nightcore filter.', folder: 'Music' },
  { name: 'vaporwave', description: 'Toggle vaporwave filter.', folder: 'Music' },
  { name: 'earrape', description: 'Toggle earrape filter.', folder: 'Music' },
  { name: '8d', description: 'Toggle 8D spatial audio filter.', folder: 'Music' },

  // Tickets
  { name: 'ticket-create', description: 'Create a new support ticket.', folder: 'Tickets' },
  { name: 'ticket-close', description: 'Close an open ticket.', folder: 'Tickets' },
  { name: 'ticket-claim', description: 'Claim a ticket for support.', folder: 'Tickets' },
  { name: 'ticket-setup', description: 'Set up the ticket system.', folder: 'Tickets' },
  { name: 'ticket-add', description: 'Add a member to a ticket.', folder: 'Tickets' },
  { name: 'ticket-remove', description: 'Remove a member from a ticket.', folder: 'Tickets' },
  { name: 'ticket-rename', description: 'Rename the ticket channel.', folder: 'Tickets' },
  { name: 'ticket-lock', description: 'Lock a ticket from new messages.', folder: 'Tickets' },
  { name: 'ticket-unlock', description: 'Unlock a ticket.', folder: 'Tickets' },
  { name: 'ticket-transcript', description: 'Create a transcript of a ticket.', folder: 'Tickets' },

  // Giveaway
  { name: 'giveaway-start', description: 'Start a new giveaway.', folder: 'Giveaway' },
  { name: 'giveaway-reroll', description: 'Reroll a giveaway winner.', folder: 'Giveaway' },
  { name: 'giveaway-end', description: 'End an active giveaway.', folder: 'Giveaway' },
  { name: 'giveaway-list', description: 'List active giveaways.', folder: 'Giveaway' },
  { name: 'giveaway-edit', description: 'Edit a giveaway.', folder: 'Giveaway' },

  // Automod
  { name: 'antilink', description: 'Toggle link protection.', folder: 'Automod' },
  { name: 'antiswear', description: 'Toggle swear filter.', folder: 'Automod' },
  { name: 'antiemoji', description: 'Toggle emoji spam protection.', folder: 'Automod' },
  { name: 'antispam', description: 'Toggle anti-spam filter.', folder: 'Automod' },
  { name: 'antirole', description: 'Protect role changes.', folder: 'Automod' },
  { name: 'antimention', description: 'Protect against mass mentions.', folder: 'Automod' },
  { name: 'antiimage', description: 'Protect against image spam.', folder: 'Automod' },
  { name: 'antibots', description: 'Protect against bot join floods.', folder: 'Automod' },
  { name: 'autodelete', description: 'Automatically delete messages based on rules.', folder: 'Automod' },

  // Welcomer
  { name: 'welcome-setup', description: 'Set up welcome messages.', folder: 'Welcomer' },
  { name: 'welcome-disable', description: 'Disable welcome messages.', folder: 'Welcomer' },
  { name: 'goodbye-setup', description: 'Set up goodbye messages.', folder: 'Welcomer' },
  { name: 'goodbye-disable', description: 'Disable goodbye messages.', folder: 'Welcomer' },
  { name: 'welcome-preview', description: 'Preview the welcome message.', folder: 'Welcomer' },
  { name: 'welcome-image', description: 'Configure the welcome image template.', folder: 'Welcomer' },

  // AI
  { name: 'ai-chat', description: 'Chat with the AI assistant.', folder: 'AI' },
  { name: 'ai-image', description: 'Generate images with AI.', folder: 'AI' },
  { name: 'ai-translate', description: 'Translate text with AI.', folder: 'AI' },
  { name: 'ai-moderation', description: 'Check content with AI moderation.', folder: 'AI' },
  { name: 'ai-summarize', description: 'Summarize text using AI.', folder: 'AI' },
  { name: 'ai-complete', description: 'Complete text with AI.', folder: 'AI' },
  { name: 'ai-voice', description: 'Generate voice using AI.', folder: 'AI' },
  { name: 'ai-music', description: 'Generate music with AI.', folder: 'AI' }
];

async function ensureDir(dir: string) {
  await fs.promises.mkdir(dir, { recursive: true });
}

function createCommandBoilerplate(name: string, description: string) {
  return `import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('${name}')
  .setDescription('${description}')
  .setDMPermission(false);

export async function execute(interaction: any) {
  await interaction.reply({ content: '🔥 ${name} is active and ready for logic!', ephemeral: true });
}
`;
}

async function run() {
  console.log('Bulk generator started...');

  // Ensure base command directory exists
  await ensureDir(baseCommandPath);

  // Create folders
  const folders = [
    'Moderation',
    'Antinuke',
    'Utility',
    'Voice',
    'Music',
    'Tickets',
    'Giveaway',
    'Automod',
    'Welcomer',
    'AI'
  ];

  for (const folder of folders) {
    await ensureDir(path.join(baseCommandPath, folder));
  }

  // Create command files
  for (const command of commandDefinitions) {
    const folderPath = path.join(baseCommandPath, command.folder);
    const filePath = path.join(folderPath, `${command.name}.ts`);

    const content = createCommandBoilerplate(command.name, command.description);
    await fs.promises.writeFile(filePath, content, 'utf8');
  }

  console.log('✅ Bulk command generation complete!');
  console.log('You can now run your bot and the handler will load all commands.');
}

run().catch((error) => {
  console.error('Bulk generator failed:', error);
  process.exit(1);
});
