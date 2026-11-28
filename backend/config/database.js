const fs = require("node:fs");
const path = require("node:path");
const sqlite3 = require("sqlite3").verbose();

const storageDirectory = path.join(__dirname, "..", "storage");
fs.mkdirSync(storageDirectory, { recursive: true });

const database = new sqlite3.Database(path.join(storageDirectory, "medidesk.db"));

database.serialize(() => {
  database.run(`
    CREATE TABLE IF NOT EXISTS patients (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      allergies TEXT NOT NULL DEFAULT '[]',
      vitals TEXT NOT NULL DEFAULT '{}',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  database.run(`
    CREATE TABLE IF NOT EXISTS visits (
      id TEXT PRIMARY KEY,
      patient_id TEXT NOT NULL,
      token INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'Waiting',
      diagnosis TEXT,
      medicines TEXT NOT NULL DEFAULT '[]',
      instructions TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (patient_id) REFERENCES patients(id)
    )
  `);
  database.run(`
    CREATE TABLE IF NOT EXISTS disease_templates (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      diagnosis TEXT NOT NULL,
      medicines TEXT NOT NULL DEFAULT '[]',
      instructions TEXT NOT NULL DEFAULT ''
    )
  `);
});

module.exports = database;
