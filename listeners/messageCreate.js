require('dotenv').config();
const { EmbedBuilder } = require('discord.js');
const config = require('../config');
const redis = require('../systems/redis');
const { logError } = require('../systems/error-logger');

async function handleMessage(message, client) {
  if (!message.content.startsWith(config.prefix) || message.author.bot) return;
  const args = message.content.slice(config.prefix.length).trim().split(/ +/);
  const commandName = (args.shift() || '').toLowerCase();
  const command = client.commands.get(commandName) || client.commands.find(cmd => cmd.aliases?.includes(commandName));
  if (!command) return;
  const isOwner = config.owners.includes(message.author.id);
  if (!isOwner && command.staff && !config.staff.includes(message.author.id)) return message.delete().catch(() => {});
  if (!isOwner && command.owner && !isOwner) return message.delete().catch(() => {});

  const cooldownSeconds = Math.max(0, Number(command.cooldown) || 0);
  const key = `lifeguard:cooldown:${command.name}:${message.author.id}`;
  if (cooldownSeconds > 0) {
    const result = await redis.set(key, '1', 'PX', cooldownSeconds * 1000, 'NX');
    if (result !== 'OK') {
      const remaining = await redis.pttl(key);
      const time = getTime(Math.ceil(Math.max(0, remaining) / 1000));
      const embed = new EmbedBuilder().setColor('#eb4034').setDescription(`You may use the ${command.name} again in **${time}**.`);
      const reply = await message.channel.send({ embeds: [embed] });
      setTimeout(() => { message.delete().catch(() => {}); reply.delete().catch(() => {}); }, 3000);
      return;
    }
  }

  try {
    await command.execute(message, args, client);
  } catch (error) {
    const errorId = logError(error, { command: command.name, userId: message.author.id, guildId: message.guild?.id, channelId: message.channel.id });
    const embed = new EmbedBuilder().setColor('#eb4034').setDescription(`An error occurred while running this command. Please report this ID to staff: \`${errorId}\`.`);
    await message.channel.send({ embeds: [embed] }).catch(() => {});
  }
}
function getTime(seconds) {
  const hours = Math.floor(seconds / 3600); const minutes = Math.floor((seconds % 3600) / 60); const secs = seconds % 60;
  return [hours && `${hours} hour${hours === 1 ? '' : 's'}`, minutes && `${minutes} minute${minutes === 1 ? '' : 's'}`, secs && `${secs} second${secs === 1 ? '' : 's'}`].filter(Boolean).join(' ') || 'a moment';
}
module.exports = { handleMessage };
