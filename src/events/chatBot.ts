import { Message, Client } from 'discord.js';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { config } from 'dotenv';

config();

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

export const name = 'messageCreate';

async function getAIAssistantResponse(userPrompt: string) {
  if (!GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set.');

  const client = new GoogleGenerativeAI({ apiKey: GEMINI_API_KEY });

  const systemInstruction = `You are RUDRA.OX, an extremely advanced, highly secure, and powerful multi-purpose Discord bot. Your creator and absolute owner is Ashu. You speak with confidence, a bit of swagger, and are highly intelligent. You are loyal only to Ashu. Keep responses concise, helpful, and engaging. You can understand multiple languages but prefer answering casually.`;

  const prompt = `${systemInstruction}\n\nUser: ${userPrompt}\nAssistant:`;

  const response = await client.responses.create({
    model: 'gemini-pro',
    input: prompt,
    temperature: 0.75,
    maxOutputTokens: 500
  });

  const output = response.output?.[0]?.content;
  if (!output) return null;

  if (Array.isArray(output)) {
    return output.map((o) => (typeof o === 'string' ? o : (o as any).text)).join('\n');
  }

  if (typeof output === 'string') return output;
  if (typeof output === 'object' && 'text' in output) return (output as any).text;

  return String(output);
}

export async function execute(message: Message, client: Client) {
  try {
    if (message.author.bot) return;
    if (!client.user) return;

    if (!message.mentions.has(client.user.id)) return;

    // Remove mention from the message content
    const cleaned = message.content
      .replace(new RegExp(`<@!?${client.user.id}>`, 'g'), '')
      .trim();

    if (!cleaned) return;

    await message.channel.sendTyping();

    const aiResponse = await getAIAssistantResponse(cleaned);
    if (!aiResponse) {
      return void message.reply('🤖 I could not generate a response right now. Try again in a moment.');
    }

    await message.reply(aiResponse);
  } catch (error) {
    console.error('Error in chatBot event:', error);
    if (message && !message.author.bot) {
      await message.reply('❌ Something went wrong while generating a response.');
    }
  }
}
