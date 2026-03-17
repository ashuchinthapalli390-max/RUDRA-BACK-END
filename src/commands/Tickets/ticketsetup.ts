import { SlashCommandBuilder, PermissionFlagsBits, ChatInputCommandInteraction } from 'discord.js';
import TicketSetup from '../../database/schemas/TicketSetup';

export const data = new SlashCommandBuilder()
  .setName('ticketsetup')
  .setDescription('Set up the ticket system in this server.')
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
  .addChannelOption(option =>
    option
      .setName('category')
      .setDescription('The category where new tickets should be created.')
      .setRequired(true)
  )
  .addRoleOption(option =>
    option
      .setName('handler_role')
      .setDescription('Role that can view and respond to tickets.')
      .setRequired(true)
  );

export async function execute(interaction: ChatInputCommandInteraction) {
  try {
    if (!interaction.guildId) {
      return await interaction.reply({ content: 'This command must be run inside a server.', ephemeral: true });
    }

    const category = interaction.options.getChannel('category', true);
    const handlerRole = interaction.options.getRole('handler_role', true);

    if (category.type !== 4) {
      // In discord.js v14, category is type 4
      return await interaction.reply({
        content: 'Please select a valid category channel for ticket creation.',
        ephemeral: true
      });
    }

    await TicketSetup.findOneAndUpdate(
      { guildId: interaction.guildId },
      {
        guildId: interaction.guildId,
        channelId: interaction.channelId,
        categoryId: category.id,
        handlerRoleId: handlerRole.id
      },
      { upsert: true, new: true }
    );

    const embed = {
      color: 0x0099ff,
      title: '🎫 Ticket System Configured',
      description: 'Your ticket system is now configured. Click the button below to create a new ticket.',
      fields: [
        { name: 'Ticket Category', value: `<#${category.id}>`, inline: true },
        { name: 'Support Role', value: `<@&${handlerRole.id}>`, inline: true }
      ],
      timestamp: new Date().toISOString()
    };

    const button = {
      type: 1,
      components: [
        {
          type: 2,
          style: 2,
          label: '🎫 Create Ticket',
          custom_id: 'ticket_create'
        }
      ]
    };

    await interaction.reply({ embeds: [embed], components: [button] });
  } catch (error) {
    console.error('Error in ticketsetup command:', error);
    await interaction.reply({ content: '❌ Failed to set up ticket system. Please try again later.', ephemeral: true });
  }
}
