const pool = require('../db/pool');
async function logModeration({ action, guild, target, moderator, reason, infractionId }) {
  await pool.query(`INSERT INTO moderation_audit (action, guild_id, target_id, target_name, moderator_id, moderator_name, reason, infraction_id) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`, [action, guild.id, target.id, target.user?.username || target.username || 'Unknown', moderator.id, moderator.username, reason, infractionId || null]);
}
module.exports = { logModeration };
