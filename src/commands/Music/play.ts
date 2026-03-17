import { Message, EmbedBuilder } from 'discord.js';
import { Player } from 'discord-player';

export const name = 'play';
export const description = 'Play a song from YouTube, Spotify, or a direct URL.';

export async function execute(message: Message, args: string[], client: any) {
  const player: Player = (client as any).player;

  if (!player) {
    return await message.reply('⛔ Music system not initialized.');
  }

  const query = args.join(' ').trim();
  if (!query) {
    return await message.reply('❗ Please provide a song name or URL to play.');
  }

  const voiceChannel = message.member?.voice.channel;
  if (!voiceChannel) {
    return await message.reply('🎧 You must be in a voice channel to play music.');
  }

  const queue = player.nodes.get(message.guild!.id) ?? player.nodes.create(message.guild!, {
    metadata: {
      channel: message.channel,
      requestedBy: message.author
    },
    selfDeaf: true,
    leaveOnEmpty: true,
    leaveOnEmptyCooldown: 300000,
    leaveOnFinish: false,
    leaveOnStop: false
  });

  try {
    if (!queue.connection) await queue.connect(voiceChannel);

    const searchResult = await player.search(query, {
      requestedBy: message.author,
      searchEngine: 'youtube'
    });

    if (!searchResult || !searchResult.tracks.length) {
      return await message.reply('❌ No results found for your query.');
    }

    queue.addTrack(searchResult.tracks);

    if (!queue.isPlaying()) {
      await queue.node.play();
    }

    const track = searchResult.tracks[0];
    const embed = new EmbedBuilder()
      .setColor('#1DB954')
      .setTitle('▶️ Added to Queue')
      .setDescription(`**[${track.title}](${track.url})**`)
      .addFields(
        { name: 'Duration', value: track.duration, inline: true },
        { name: 'Requested by', value: `${message.author}`, inline: true }
      )
      .setThumbnail(track.thumbnail);

    await message.reply({ embeds: [embed] });
  } catch (error) {
    console.error('Error in play command:', error);
    return await message.reply('❌ Something went wrong while trying to play music.');
  }
}
