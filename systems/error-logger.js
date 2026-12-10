const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const FILE = path.join(__dirname, '..', 'logs', 'errors.jsonl');
function logError(error, context = {}) {
  const errorId = crypto.randomUUID();
  const record = { errorId, timestamp: new Date().toISOString(), name: error?.name || 'Error', message: error?.message || String(error), stack: error?.stack || null, context };
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.appendFileSync(FILE, `${JSON.stringify(record)}\n`, { encoding: 'utf8', mode: 0o600 });
  console.error(`[${errorId}]`, record.message);
  return errorId;
}
function findError(errorId) {
  if (!fs.existsSync(FILE)) return null;
  const lines = fs.readFileSync(FILE, 'utf8').split('\n').filter(Boolean);
  for (let i = lines.length - 1; i >= 0; i--) { try { const row = JSON.parse(lines[i]); if (row.errorId === errorId && row.message) return row; } catch {} }
  return null;
}
module.exports = { logError, findError };
