import {
  Interaction,
  EmbedBuilder,
  StringSelectMenuInteraction,
  ButtonInteraction,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ChannelType,
  PermissionsBitField
} from 'discord.js';
import TicketSetup from '../database/schemas/TicketSetup';
import discordTranscripts from 'discord-html-transcripts';

export const name = 'interactionCreate';

const createHelpMenuEmbed = () => {
  return new EmbedBuilder()
    .setColor('#00BFFF')
    .setTitle('👑 RUDRA.OX | Advanced Control Panel')
    .setDescription('Welcome to the ultimate security and multipurpose bot. Select a category from the dropdown menu below to view specific commands.')
    .addFields(
      { name: 'Developer', value: 'Ashu', inline: true },
      { name: 'Bot Status', value: 'Online & Optimal', inline: true },
      { name: 'Total Functions', value: '500+', inline: true }
    )
    .setFooter({ text: 'Use the menu below to explore modules.' })
    .setTimestamp();
};

const getHelpEmbed = (selection: string) => {
  const createModuleEmbed = (title: string, description: string, commands: string[]) => {
    return new EmbedBuilder()
      .setColor('#00BFFF')
      .setTitle(title)
      .setDescription(description)
      .addFields({ name: 'Core Commands', value: commands.join('\n'), inline: false })
      .setFooter({ text: 'Select another module from the dropdown below.' })
      .setTimestamp();
  };

  switch (selection) {
    case 'help_main':
      return createHelpMenuEmbed();
    case 'security_antinuke':
      return createModuleEmbed(
        '🛡️ Security & Antinuke',
        'Advanced protection systems designed to keep your server safe from raids, unauthorized changes, and nuking attempts.',
        ['/antinuke-toggle', '/antinuke-ban', '/antinuke-role-delete', '/antinuke-channel-delete', '/antinuke-webhook-create']
      );
    case 'moderation':
      return createModuleEmbed(
        '🔨 Moderation',
        'Moderation utilities to keep your community safe and provide fast action tools for staff.',
        ['/ban', '/kick', '/mute', '/purge', '/warn']
      );
    case 'automod':
      return createModuleEmbed(
        '🤖 Automod',
        'Automated moderation tools that enforce rules and defend against spam/abuse.',
        ['/antispam', '/antilink', '/antiswear', '/antiemoji', '/autodelete']
      );
    case 'music':
      return createModuleEmbed(
        '🎵 Music',
        'Music playback features with queue control, filters, and 8D spatial audio.',
        ['/play', '/skip', '/queue', '/8d', '/volume']
      );
    case 'utility_tickets':
      return createModuleEmbed(
        '🧰 Utility & Tickets',
        'General-purpose utilities and ticketing systems for support and automations.',
        ['/help', '/ping', '/ticket-create', '/ticket-close', '/serverinfo']
      );
    case 'engagement':
      return createModuleEmbed(
        '✨ Engagement',
        'Fun and interactive commands to keep your community engaged and entertained.',
        ['/poll', '/remind', '/emoji', '/roleclaim', '/ai-chat']
      );
    default:
      return createHelpMenuEmbed();
  }
};

export async function execute(interaction: Interaction) {
  try {
    if (interaction.isStringSelectMenu()) {
      const selectInteraction = interaction as StringSelectMenuInteraction;
      if (selectInteraction.customId !== 'help_module_selector') return;

      const selection = selectInteraction.values[0];
      const embed = getHelpEmbed(selection);
      return await selectInteraction.update({ embeds: [embed] });
    }

    if (interaction.isButton()) {
      const buttonInteraction = interaction as ButtonInteraction;

      // Ticket creation flow
      if (buttonInteraction.customId === 'ticket_create') {
        const guild = buttonInteraction.guild;
        const user = buttonInteraction.user;
        if (!guild) return;

        const config = await TicketSetup.findOne({ guildId: guild.id });
        if (!config) {
          return await buttonInteraction.reply({
            content: '❌ Ticket system is not configured. Please ask an admin to run `/ticketsetup`.',
            ephemeral: true
          });
        }

        const category = guild.channels.cache.get(config.categoryId);
        if (!category || category.type !== ChannelType.GuildCategory) {
          return await buttonInteraction.reply({
            content: '❌ The configured ticket category is missing or invalid. Please reconfigure.',
            ephemeral: true
          });
        }

        // Create ticket channel
        const ticketChannel = await guild.channels.create({
          name: `ticket-${user.username}`.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
          type: ChannelType.GuildText,
          parent: category.id,
          permissionOverwrites: [
            {
              id: guild.roles.everyone,
              deny: [PermissionsBitField.Flags.ViewChannel]
            },
            {
              id: user.id,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ReadMessageHistory,
                PermissionsBitField.Flags.AttachFiles
              ]
            },
            {
              id: config.handlerRoleId,
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ReadMessageHistory
              ]
            },
            {
              id: guild.members.me?.id ?? '',
              allow: [
                PermissionsBitField.Flags.ViewChannel,
                PermissionsBitField.Flags.SendMessages,
                PermissionsBitField.Flags.ManageMessages,
                PermissionsBitField.Flags.ReadMessageHistory
              ]
            }
          ]
        });

        const closeButtonRow = new ActionRowBuilder<ButtonBuilder>().addComponents(
          new ButtonBuilder()
            .setCustomId('ticket_close')
            .setLabel('🔒 Close with Transcript')
            .setStyle(ButtonStyle.Danger)
        );

        const welcomeEmbed = new EmbedBuilder()
          .setColor('#00BFFF')
          .setTitle('🎫 Ticket Created')
          .setDescription(`Hello ${user}, a support representative will be here soon. Use the button below to close this ticket and generate a transcript.`)
          .setFooter({ text: 'RUDRA.OX Ticket System' })
          .setTimestamp();

        await ticketChannel.send({ embeds: [welcomeEmbed], components: [closeButtonRow] });

        return await buttonInteraction.reply({
          content: `✅ Your ticket has been created: <#${ticketChannel.id}>`,
          ephemeral: true
        });
      }

      if (buttonInteraction.customId === 'ticket_close') {
        const channel = buttonInteraction.channel;
        if (!channel || !channel.isTextBased()) {
          return await buttonInteraction.reply({ content: 'This must be used inside a ticket channel.', ephemeral: true });
        }

        const transcript = await discordTranscripts.createTranscript(channel, {
          fileName: `ticket-${channel.id}-transcript.html`,
          limit: -1
        });

        await channel.send({ files: [transcript] });
        await buttonInteraction.reply({ content: '🧾 Transcript generated, closing ticket...', ephemeral: true });

        setTimeout(() => {
          channel.delete().catch((err) => console.warn('Failed to delete ticket channel:', err));
        }, 5000);

        return;
      }
    }
  } catch (error) {
    console.error('Error in interactionCreate handler:', error);
  }
}
