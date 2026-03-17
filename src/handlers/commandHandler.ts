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
  defaultMeta: { service: 'command-handler' },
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

export async function loadCommands(client: Client) {
  const commandsPath = join(__dirname, '../commands');
  const commandFiles: string[] = [];

  function scanDirectory(dir: string) {
    const files = readdirSync(dir);

    for (const file of files) {
      const filePath = join(dir, file);
      const stat = statSync(filePath);

      if (stat.isDirectory()) {
        scanDirectory(filePath);
      } else if (stat.isFile() && (extname(file) === '.ts' || extname(file) === '.js')) {
        commandFiles.push(filePath);
      }
    }
  }

  try {
    scanDirectory(commandsPath);

    for (const filePath of commandFiles) {
      try {
        const command = require(filePath);

        if (!command.data || !command.execute) {
          logger.warn(`Command at ${filePath} is missing required "data" or "execute" property.`);
          continue;
        }

        (client as any).commands.set(command.data.name, command);
        logger.info(`Loaded command: ${command.data.name}`);
      } catch (error) {
        logger.error(`Error loading command from ${filePath}:`, error);
      }
    }

    logger.info(`Successfully loaded ${commandFiles.length} commands`);
  } catch (error) {
    logger.error('Error loading commands:', error);
  }
}
