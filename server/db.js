const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DB_PATH || path.join(__dirname, 'dukaanvoice.sqlite');
const db = new DatabaseSync(dbPath);

// Enable foreign keys
db.exec('PRAGMA foreign_keys = ON;');

// Helper wrappers for convenience
const dbHelper = {
  raw: db,
  exec(sql) {
    return db.exec(sql);
  },
  query(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.all(...params);
  },
  get(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.get(...params);
  },
  run(sql, params = []) {
    const stmt = db.prepare(sql);
    return stmt.run(...params);
  }
};

function initDatabase() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      store_name TEXT DEFAULT 'My Kirana Store',
      owner_name TEXT DEFAULT 'Dukaan Owner',
      phone TEXT DEFAULT '',
      language TEXT DEFAULT 'en',
      currency TEXT DEFAULT 'INR',
      gemini_api_key TEXT DEFAULT '',
      voice_feedback INTEGER DEFAULT 1,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      balance REAL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT DEFAULT 'General',
      unit TEXT DEFAULT 'packet',
      cost_price REAL NOT NULL,
      selling_price REAL NOT NULL,
      stock_quantity REAL DEFAULT 0,
      min_stock_level REAL DEFAULT 5,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL CHECK(type IN ('sale', 'expense', 'udhaar', 'repayment', 'purchase')),
      amount REAL NOT NULL,
      customer_id INTEGER,
      customer_name TEXT,
      description TEXT,
      category TEXT DEFAULT 'General',
      payment_mode TEXT DEFAULT 'cash' CHECK(payment_mode IN ('cash', 'upi', 'credit', 'bank')),
      voice_text TEXT,
      date TEXT NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS transaction_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      transaction_id INTEGER NOT NULL,
      product_id INTEGER,
      product_name TEXT NOT NULL,
      quantity REAL NOT NULL,
      unit_price REAL NOT NULL,
      total_price REAL NOT NULL,
      FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL
    );
  `);

  // Ensure initial settings row exists with clean defaults
  const existingSettings = dbHelper.get('SELECT id FROM settings WHERE id = 1');
  if (!existingSettings) {
    dbHelper.run(`
      INSERT INTO settings (id, store_name, owner_name, phone, language, currency, voice_feedback)
      VALUES (1, 'My Kirana Store', 'Shopkeeper', '', 'hi', 'INR', 1)
    `);
  }
}

// Clean all mock data
function clearAllData() {
  db.exec(`
    DELETE FROM transaction_items;
    DELETE FROM transactions;
    DELETE FROM products;
    DELETE FROM customers;
  `);
  console.log('All mock data cleared from database.');
}

function resetDatabase() {
  clearAllData();
  dbHelper.run(`
    UPDATE settings 
    SET store_name = 'My Kirana Store', owner_name = 'Shopkeeper', phone = '', language = 'hi', updated_at = CURRENT_TIMESTAMP
    WHERE id = 1
  `);
}

module.exports = {
  dbHelper,
  initDatabase,
  clearAllData,
  resetDatabase
};
