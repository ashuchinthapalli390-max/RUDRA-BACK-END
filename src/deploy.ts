import { REST, Routes } from 'discord.js';
import { config } from 'dotenv';
import { readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

config();

const clientId = process.env.CLIENT_ID!;
const token = process.env.DISCORD_TOKEN!;

if (!clientId || !token) {
  console.error('CLIENT_ID and DISCORD_TOKEN must be set in .env');
  process.exit(1);
}

async function loadCommands() {
  const commands: any[] = [];
  const commandsPath = join(__dirname, 'commands');

  function scanDirectory(dir: string) {
    const files = readdirSync(dir);

    for (const file of files) {
      const filePath = join(dir, file);
      const stat = statSync(filePath);

      if (stat.isDirectory()) {
        scanDirectory(filePath);
      } else if (stat.isFile() && (extname(file) === '.ts' || extname(file) === '.js')) {
        try {
          const command = require(filePath);
          if (command.data) {
            commands.push(command.data.toJSON());
          }
        } catch (error) {
          console.warn(`Failed to load command from ${filePath}:`, error);
        }
      }
    }
  }

  scanDirectory(commandsPath);
  return commands;
}

async function deployCommands() {
  try {
    console.log('Loading commands...');
    const commandData = await loadCommands();

    console.log(`Found ${commandData.length} commands to deploy.`);

    const rest = new REST({ version: '10' }).setToken(token);

    console.log('Registering commands...');
    const data = await rest.put(Routes.applicationCommands(clientId), {
      body: commandData,
    });

    console.log(`Successfully registered ${(data as any).length} application commands.`);
  } catch (error) {
    console.error('Error deploying commands:', error);
  }
}

deployCommands();