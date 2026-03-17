import { Client, GatewayIntentBits, Collection } from 'discord.js';
import { config } from 'dotenv';
import mongoose from 'mongoose';
import { createClient } from 'redis';
import winston from 'winston';

import { loadCommands } from './handlers/commandHandler';
import { loadEvents } from './handlers/eventHandler';
import { initSocialTracker } from './handlers/socialHandler';

config();

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'rudra-ox-bot' },
  transports: [
    new winston.transports.File({ filename: 'error.log', level: 'error' }),
    new winston.transports.File({ filename: 'combined.log' })
  ]
});

if (process.env.NODE_ENV !== 'production') {
  logger.add(
    new winston.transports.Console({
      format: winston.format.simple()
    })
  );
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildVoiceStates
  ]
});

// Attach custom properties
(client as any).commands = new Collection();

async function connectMongoDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI!);
    logger.info('Connected to MongoDB');
  } catch (error) {
    logger.error('Failed to connect to MongoDB:', error);
    process.exit(1);
  }
}

async function connectRedis() {
  try {
    const redisClient = createClient({ url: process.env.REDIS_URL });
    await redisClient.connect();
    (client as any).redis = redisClient;
    logger.info('Connected to Redis');
  } catch (error) {
    logger.error('Failed to connect to Redis:', error);
    process.exit(1);
  }
}

async function init() {
  try {
    await connectMongoDB();
    await connectRedis();

    await loadCommands(client);
    await loadEvents(client);

    // Start social alert tracker
    initSocialTracker(client);

    await client.login(process.env.DISCORD_TOKEN);
    logger.info('RUDRA.OX bot is online!');
  } catch (error) {
    logger.error('Failed to initialize bot:', error);
    process.exit(1);
  }
}

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('SIGINT', async () => {
  logger.info('Shutting down gracefully...');
  await mongoose.connection.close();
  if ((client as any).redis) {
    await (client as any).redis.disconnect();
  }
  client.destroy();
  process.exit(0);
});

init();
