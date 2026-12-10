const pool = require('../db/pool');
const TABLES = new Set(['manual_infractions', 'automod_infractions']);
const COLUMNS = { infractionId: 'infraction_id', type: 'type', reason: 'reason', content: 'content', username: 'username', userId: 'user_id', moderator: 'moderator', moderatorId: 'moderator_id', issued: 'issued', duration: 'duration', expires: 'expires' };
function dateValue(value) { return value == null ? value : (value instanceof Date ? value : new Date(value)); }
function fromRow(row, Model) {
  if (!row) return null;
  return { _id: row.id, infractionId: row.infraction_id, type: row.type, reason: row.reason, content: row.content,
    username: row.username, userId: row.user_id, moderator: row.moderator, moderatorId: row.moderator_id,
    issued: dateValue(row.issued), duration: row.duration, expires: dateValue(row.expires), save: async function () { return Model.persist(this); } };
}
function whereClause(filter = {}, values = []) {
  const clauses = [];
  for (const [key, value] of Object.entries(filter)) {
    const col = COLUMNS[key]; if (!col) continue;
    if (value && typeof value === 'object' && !(value instanceof Date)) {
      for (const [op, operand] of Object.entries(value)) {
        const sqlOp = ({ $gte: '>=', $lte: '<=', $gt: '>', $lt: '<' })[op];
        if (sqlOp) { values.push(operand); clauses.push(`${col} ${sqlOp} $${values.length}`); }
      }
    } else { values.push(value); clauses.push(`${col} = $${values.length}`); }
  }
  return clauses.length ? ` WHERE ${clauses.join(' AND ')}` : '';
}
function createModel(table) {
  if (!TABLES.has(table)) throw new Error('Invalid infraction table');
  return class Infraction {
    constructor(data = {}) { Object.assign(this, data); }
    static async persist(doc) {
      const keys = Object.keys(COLUMNS).filter(k => doc[k] !== undefined);
      const values = keys.map(k => (k === 'issued' || k === 'expires') && doc[k] != null ? new Date(doc[k]) : doc[k]);
      const cols = keys.map(k => COLUMNS[k]);
      const updates = keys.filter(k => k !== 'infractionId').map(k => `${COLUMNS[k]} = EXCLUDED.${COLUMNS[k]}`).join(', ');
      const sql = `INSERT INTO ${table} (${cols.join(', ')}) VALUES (${values.map((_, i) => `$${i + 1}`).join(', ')}) ON CONFLICT (infraction_id) DO UPDATE SET ${updates || 'infraction_id = EXCLUDED.infraction_id'} RETURNING *`;
      const result = await pool.query(sql, values); Object.assign(doc, fromRow(result.rows[0], this)); return doc;
    }
    async save() { return this.constructor.persist(this); }
    static async findOne(filter = {}) { const values = []; const result = await pool.query(`SELECT * FROM ${table}${whereClause(filter, values)} LIMIT 1`, values); return fromRow(result.rows[0], this); }
    static async find(filter = {}) { const values = []; const result = await pool.query(`SELECT * FROM ${table}${whereClause(filter, values)} ORDER BY issued DESC`, values); return result.rows.map(row => fromRow(row, this)); }
    static async countDocuments(filter = {}) { const values = []; const result = await pool.query(`SELECT COUNT(*)::int AS count FROM ${table}${whereClause(filter, values)}`, values); return result.rows[0].count; }
    static async findOneAndDelete(filter = {}) { const values = []; const result = await pool.query(`DELETE FROM ${table}${whereClause(filter, values)} RETURNING *`, values); return fromRow(result.rows[0], this); }
    static async findByIdAndDelete(id) { const result = await pool.query(`DELETE FROM ${table} WHERE id = $1 RETURNING *`, [id]); return fromRow(result.rows[0], this); }
    static async findOneAndUpdate(filter = {}, update = {}) { const values = []; const set = update.$set || update; const sets = []; for (const [key, value] of Object.entries(set)) { if (!COLUMNS[key]) continue; values.push(value); sets.push(`${COLUMNS[key]} = $${values.length}`); } if (!sets.length) return this.findOne(filter); const where = whereClause(filter, values); const result = await pool.query(`UPDATE ${table} SET ${sets.join(', ')}${where} RETURNING *`, values); return fromRow(result.rows[0], this); }
  };
}
module.exports = { createModel };
