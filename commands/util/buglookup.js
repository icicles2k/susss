const { EmbedBuilder } = require('discord.js');
const config = require('../../config');
const { findError } = require('../../systems/error-logger');
const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '../../logs/errors.jsonl');
module.exports = {
  name: 'buglookup', description: 'Look up an error ID and its submitted reports.', usage: '>buglookup <error ID>', aliases: ['errorlookup'], staff: true,
  async execute(message, args) {
    if (!config.staff.includes(message.author.id) && !config.owners.includes(message.author.id)) return message.reply('You do not have permission to use this command.');
    const errorId = args[0]; if (!errorId) return message.reply('Usage: `>buglookup <error ID>`');
    const error = findError(errorId); if (!error) return message.reply('No error was found with that ID.');
    const reports = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean).flatMap(line => { try { const row = JSON.parse(line); return row.type === 'bug-report' && row.errorId === errorId ? [row] : []; } catch { return []; } }) : [];
    const embed = new EmbedBuilder().setColor('#fcd44f').setTitle(`Error ${errorId}`).setDescription(`**${error.name}:** ${error.message}`.slice(0, 4000)).addFields(
      { name: 'Occurred', value: error.timestamp, inline: true },
      { name: 'Context', value: `\`${JSON.stringify(error.context || {}).slice(0, 900)}\`` },
      { name: `Bug reports (${reports.length})`, value: reports.length ? reports.map(r => `**${r.reporter}** (${r.reporterId}): ${r.details}`).join('\n').slice(0, 1000) : 'No reports submitted.' }
    ).setFooter({ text: `Error ID: ${errorId}` });
    return message.channel.send({ embeds: [embed] });
  }
};
