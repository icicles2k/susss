const { EmbedBuilder } = require('discord.js');
const { findError } = require('../../systems/error-logger');
const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '../../logs/errors.jsonl');
module.exports = {
  name: 'reportbug', description: 'Report a command error ID to staff.', usage: '>reportbug <error ID> <details>', aliases: ['bugreport'],
  async execute(message, args) {
    const [errorId, ...details] = args;
    if (!errorId || !details.length) return message.reply('Usage: `>reportbug <error ID> <what happened>`');
    const error = findError(errorId);
    if (!error) return message.reply('That error ID could not be found. Check the ID and try again.');
    const report = { reportId: require('crypto').randomUUID(), type: 'bug-report', errorId, reporterId: message.author.id, reporter: message.author.username, details: details.join(' '), timestamp: new Date().toISOString() };
    fs.appendFileSync(FILE, `${JSON.stringify(report)}\n`, { encoding: 'utf8', mode: 0o600 });
    return message.reply({ embeds: [new EmbedBuilder().setColor('#10b77f').setDescription(`Thanks! Your bug report has been recorded. Reference: \`${report.reportId}\``)] });
  }
};
