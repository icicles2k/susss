const { EmbedBuilder } = require('discord.js');
const redis = require('./redis');

/**
 * Applies a global per-user, per-command cooldown using Redis.
 * Returns true when the command may run, otherwise false.
 */
async function checkCooldown(message, command) {
  const cooldownSeconds = Math.max(0, Number(command.cooldown) || 0);
  if (cooldownSeconds === 0) return true;

  const commandName = command.name.toLowerCase();
  const key = `lifeguard:cooldown:${commandName}:${message.author.id}`;
  const result = await redis.set(key, '1', 'PX', cooldownSeconds * 1000, 'NX');

  if (result === 'OK') return true;

  const remaining = await redis.pttl(key);
  const time = formatRemainingTime(Math.ceil(Math.max(0, remaining) / 1000));
  const embed = new EmbedBuilder()
    .setColor('#eb4034')
    .setDescription(`You may use the ${command.name} again in **${time}**.`);

  const reply = await message.channel.send({ embeds: [embed] });
  setTimeout(() => {
    message.delete().catch(() => {});
    reply.delete().catch(() => {});
  }, 3000);

  return false;
}

function formatRemainingTime(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  return [
    hours && `${hours} hour${hours === 1 ? '' : 's'}`,
    minutes && `${minutes} minute${minutes === 1 ? '' : 's'}`,
    secs && `${secs} second${secs === 1 ? '' : 's'}`
  ].filter(Boolean).join(' ') || 'a moment';
}

module.exports = { checkCooldown };
