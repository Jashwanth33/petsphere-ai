const Database = require('better-sqlite3');
const path = require('path');
require('dotenv').config();

const dbPath = path.join(__dirname, '..', '..', 'petsphere.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

console.log('Connected to SQLite database');

// PostgreSQL-compatible query interface
const query = (text, params = []) => {
  try {
    // Convert PostgreSQL $1, $2 to SQLite ? placeholders
    let sqliteQuery = text.replace(/\$(\d+)/g, '?');
    
    // Handle gen_random_uuid() - SQLite doesn't have this
    sqliteQuery = sqliteQuery.replace(/gen_random_uuid\(\)/g, "lower(hex(randomblob(16)))");
    
    // Handle NOW()
    sqliteQuery = sqliteQuery.replace(/NOW\(\)/g, "datetime('now')");
    
    if (sqliteQuery.trim().toUpperCase().startsWith('SELECT') || sqliteQuery.trim().toUpperCase().startsWith('WITH')) {
      const rows = db.prepare(sqliteQuery).all(...params);
      return { rows, rowCount: rows.length };
    } else if (sqliteQuery.trim().toUpperCase().startsWith('INSERT')) {
      const stmt = db.prepare(sqliteQuery);
      const info = stmt.run(...params);
      // Try to return the inserted row
      try {
        const lastRow = db.prepare('SELECT * FROM (' + sqliteQuery.split('RETURNING')[0] + ') ORDER BY rowid DESC LIMIT 1').get(...params);
        return { rows: lastRow ? [lastRow] : [], rowCount: info.changes };
      } catch {
        return { rows: [], rowCount: info.changes };
      }
    } else {
      const stmt = db.prepare(sqliteQuery);
      const info = stmt.run(...params);
      return { rows: [], rowCount: info.changes };
    }
  } catch (err) {
    console.error('Query error:', err.message, '\nQuery:', text);
    throw err;
  }
};

const getClient = () => {
  return {
    query: (text, params = []) => query(text, params),
    release: () => {},
  };
};

module.exports = {
  query,
  getClient,
  db,
  // Transaction support
  transaction: (fn) => db.transaction(fn)(),
};
