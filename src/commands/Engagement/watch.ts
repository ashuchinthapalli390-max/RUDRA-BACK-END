import { Message, EmbedBuilder } from 'discord.js';

export const name = 'watch';
export const description = 'Start a YouTube Watch Together session in your voice channel.';

export async function execute(message: Message, args: string[]) {
  try {
    const voiceChannel = message.member?.voice.channel;
    if (!voiceChannel) {
      return await message.reply('🎧 You need to be in a voice channel to start Watch Together.');
    }

    const token = process.env.DISCORD_TOKEN;
    if (!token) {
      return await message.reply('❌ Bot token is not configured.');
    }

    const endpoint = `https://discord.com/api/v10/channels/${voiceChannel.id}/invites`;
    const body = {
      max_age: 86400,
      max_uses: 0,
      target_application_id: '880218394199220334',
      target_type: 2
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bot ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Watch Together create invite error:', response.status, text);
      return await message.reply('❌ Failed to create Watch Together invite. Make sure I have the correct permissions.');
    }

    const data = await response.json();
    const inviteCode = data.code;

    const embed = new EmbedBuilder()
      .setColor('#FF4500')
      .setTitle('🍿 YouTube Watch Together is Ready!')
      .setDescription(`Click the link below to join the Watch Together session:`)
      .addFields(
        { name: 'Invite Link', value: `https://discord.com/invite/${inviteCode}` }
      )
      .setFooter({ text: 'Enjoy watching with your friends!' })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in watch command:', error);
    await message.reply('❌ An unexpected error occurred while trying to start Watch Together.');
  }
}
