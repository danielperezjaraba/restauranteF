import * as SQLite from "expo-sqlite";

const db = SQLite.openDatabaseSync("tastego_v2.db");
export function initDatabase() {
  // USUARIOS
  db.execSync(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      birthDate TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      photo TEXT,
      bloodType TEXT DEFAULT 'O+'
    );
  `);

  try {
    db.execSync(`ALTER TABLE users ADD COLUMN photo TEXT;`);
  } catch {}
  try {
    db.execSync(`ALTER TABLE users ADD COLUMN bloodType TEXT DEFAULT 'O+';`);
  } catch {}

  // FAVORITOS
  db.execSync(`
    CREATE TABLE IF NOT EXISTS favoritos (
      id TEXT NOT NULL,
      userId INTEGER NOT NULL,
      nombre TEXT,
      imagen TEXT,
      rating REAL,
      categoria TEXT,
      distancia TEXT,
      descripcion TEXT,
      latitud REAL,
      longitud REAL,
      PRIMARY KEY (id, userId)
    );
  `);

  // Añade columnas si la tabla ya existía sin ellas
  try {
    db.execSync(`ALTER TABLE favoritos ADD COLUMN userId INTEGER;`);
  } catch {}
  try {
    db.execSync(`ALTER TABLE favoritos ADD COLUMN latitud REAL;`);
  } catch {}
  try {
    db.execSync(`ALTER TABLE favoritos ADD COLUMN longitud REAL;`);
  } catch {}

  // CONTACTOS DE EMERGENCIA
  db.execSync(`
    CREATE TABLE IF NOT EXISTS emergency_contacts (
      id TEXT PRIMARY KEY NOT NULL,
      userId INTEGER NOT NULL,
      name TEXT NOT NULL,
      relation TEXT NOT NULL,
      phone TEXT NOT NULL
    );
  `);
}

export default db;
