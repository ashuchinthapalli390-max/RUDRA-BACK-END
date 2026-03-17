import {
  Message,
  EmbedBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  StringSelectMenuOptionBuilder
} from 'discord.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from 'dotenv';

config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export const name = 'help';
export const description = 'Show the help menu or fetch AI-driven assistance.';

async function generateAIAssistance(query: string) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY not set in environment variables.');

  const client = new GoogleGenerativeAI({ apiKey: GEMINI_API_KEY });

  const prompt = `Provide a clean, well-structured 2-paragraph explanation for the following topic:

${query}

Use an approachable tone and include practical examples where relevant.`;

  const response = await client.responses.create({
    model: 'gemini-pro',
    input: prompt,
    temperature: 0.7,
    maxOutputTokens: 600
  });

  const output = response.output?.[0]?.content;
  if (!output) throw new Error('No response from Gemini.');

  // Gemini may return text in different structures; join if array
  if (Array.isArray(output)) {
    return output.map((o) => (typeof o === 'string' ? o : o.text)).join('\n');
  }

  if (typeof output === 'string') {
    return output;
  }

  if (typeof output === 'object' && 'text' in output) {
    return (output as any).text;
  }

  return String(output);
}

export async function execute(message: Message, args: string[]) {
  try {
    const query = args.join(' ').trim();

    if (query.length > 0) {
      const reply = await message.reply({ content: '🤖 Thinking... please wait.', ephemeral: true });

      try {
        const aiText = await generateAIAssistance(query);

        const embed = new EmbedBuilder()
          .setColor('#4B0082')
          .setTitle('🧠 RUDRA.OX AI Assistant')
          .setDescription(aiText)
          .setFooter({ text: 'Powered by Gemini AI' })
          .setTimestamp();

        return await reply.edit({ content: null, embeds: [embed] });
      } catch (error) {
        console.error('AI help error:', error);
        return await reply.edit({
          content: '❌ Failed to fetch AI response. Please try again later.',
          embeds: []
        });
      }
    }

    const embed = new EmbedBuilder()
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

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId('help_module_selector')
      .setPlaceholder('Select a Module to Browse')
      .addOptions(
        new StringSelectMenuOptionBuilder({
          label: 'Back to Main Menu',
          description: 'Return to the main control panel.',
          value: 'help_main',
          emoji: '🔙'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Security & Antinuke',
          description: 'View security and anti-nuke modules.',
          value: 'security_antinuke',
          emoji: '🛡️'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Moderation',
          description: 'View moderation commands.',
          value: 'moderation',
          emoji: '🔨'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Automod',
          description: 'View automoderation tools.',
          value: 'automod',
          emoji: '🤖'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Music',
          description: 'View music commands.',
          value: 'music',
          emoji: '🎵'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Utility & Tickets',
          description: 'View utility and ticketing commands.',
          value: 'utility_tickets',
          emoji: '🧰'
        }),
        new StringSelectMenuOptionBuilder({
          label: 'Engagement',
          description: 'View engagement and fun commands.',
          value: 'engagement',
          emoji: '✨'
        })
      );

    await message.reply({
      embeds: [embed],
      components: [new ActionRowBuilder<StringSelectMenuBuilder>().addComponents(selectMenu)]
    });
  } catch (error) {
    console.error('Help command error:', error);
    await message.reply('❌ An error occurred while running the help command.');
  }
}
