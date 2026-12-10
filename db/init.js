const pool = require('./pool');
async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS manual_infractions (
      id BIGSERIAL PRIMARY KEY, infraction_id TEXT UNIQUE NOT NULL, type TEXT NOT NULL,
      reason TEXT NOT NULL, content TEXT, username TEXT NOT NULL, user_id TEXT NOT NULL,
      moderator TEXT NOT NULL, moderator_id TEXT NOT NULL, issued TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      duration TEXT, expires TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS manual_infractions_user_idx ON manual_infractions(user_id);
    CREATE INDEX IF NOT EXISTS manual_infractions_expiry_idx ON manual_infractions(expires);
    CREATE TABLE IF NOT EXISTS automod_infractions (
      id BIGSERIAL PRIMARY KEY, infraction_id TEXT UNIQUE NOT NULL, type TEXT NOT NULL,
      reason TEXT NOT NULL, content TEXT, username TEXT NOT NULL, user_id TEXT NOT NULL,
      moderator TEXT NOT NULL, moderator_id TEXT NOT NULL, issued TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      duration TEXT, expires TIMESTAMPTZ
    );
    CREATE INDEX IF NOT EXISTS automod_infractions_user_idx ON automod_infractions(user_id);
    CREATE TABLE IF NOT EXISTS moderation_audit (
      id BIGSERIAL PRIMARY KEY, action TEXT NOT NULL, guild_id TEXT NOT NULL,
      target_id TEXT NOT NULL, target_name TEXT NOT NULL, moderator_id TEXT NOT NULL,
      moderator_name TEXT NOT NULL, reason TEXT NOT NULL, infraction_id TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS moderation_audit_created_idx ON moderation_audit(created_at DESC);
  `);
}
module.exports = { initializeDatabase };
