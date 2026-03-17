import { Client } from 'discord.js';
import { readdirSync, statSync } from 'fs';
import { join, extname } from 'path';
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  defaultMeta: { service: 'event-handler' },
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

export async function loadEvents(client: Client) {
  const eventsPath = join(__dirname, '../events');
  const eventFiles: string[] = [];

  function scanDirectory(dir: string) {
    const files = readdirSync(dir);

    for (const file of files) {
      const filePath = join(dir, file);
      const stat = statSync(filePath);

      if (stat.isDirectory()) {
        scanDirectory(filePath);
      } else if (stat.isFile() && (extname(file) === '.ts' || extname(file) === '.js')) {
        eventFiles.push(filePath);
      }
    }
  }

  try {
    scanDirectory(eventsPath);

    for (const filePath of eventFiles) {
      try {
        const event = require(filePath);

        if (!event.name || !event.execute) {
          logger.warn(`Event at ${filePath} is missing required "name" or "execute" property.`);
          continue;
        }

        if (event.once) {
          client.once(event.name, (...args: any[]) => event.execute(...args, client));
        } else {
          client.on(event.name, (...args: any[]) => event.execute(...args, client));
        }

        logger.info(`Loaded event: ${event.name}`);
      } catch (error) {
        logger.error(`Error loading event from ${filePath}:`, error);
      }
    }

    logger.info(`Successfully loaded ${eventFiles.length} events`);
  } catch (error) {
    logger.error('Error loading events:', error);
  }
}
