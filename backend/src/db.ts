import Database from 'better-sqlite3'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export type DB = Database.Database
const timestamps = `
 created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
 updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))`

const migrations = [
  `
 CREATE TABLE users(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT NOT NULL COLLATE NOCASE UNIQUE,
 email TEXT NOT NULL COLLATE NOCASE UNIQUE,
 password_hash TEXT NOT NULL,
 ${timestamps}
 );
 ${['categories', 'tags']
   .map(
     (table) => `
 CREATE TABLE ${table}(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name TEXT NOT NULL COLLATE NOCASE,
 ${timestamps},
 UNIQUE(user_id,name), UNIQUE(id,user_id)
 );`,
   )
   .join('')}
 CREATE TABLE documents(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 title TEXT NOT NULL, slug TEXT NOT NULL,
 summary TEXT NOT NULL DEFAULT '', content TEXT NOT NULL DEFAULT '',
 status TEXT NOT NULL CHECK(status IN ('draft','published')),
 category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
 published_at TEXT,
 ${timestamps},
 UNIQUE(user_id,slug), UNIQUE(id,user_id),
 FOREIGN KEY(category_id,user_id) REFERENCES categories(id,user_id)
 );
 CREATE INDEX documents_recent ON documents(user_id,updated_at DESC,id DESC);
 CREATE INDEX documents_status ON documents(user_id,status,updated_at DESC);
 CREATE INDEX documents_category ON documents(category_id,user_id);
 CREATE TABLE document_tags(
 document_id INTEGER NOT NULL, tag_id INTEGER NOT NULL, user_id INTEGER NOT NULL,
 ${timestamps},
 PRIMARY KEY(document_id,tag_id),
 FOREIGN KEY(document_id,user_id) REFERENCES documents(id,user_id) ON DELETE CASCADE,
 FOREIGN KEY(tag_id,user_id) REFERENCES tags(id,user_id) ON DELETE CASCADE
 );
 CREATE INDEX tags_documents ON document_tags(tag_id,user_id,document_id);
`,
]
export function openDB(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new Database(path)
  db.pragma('foreign_keys = ON')
  db.pragma('busy_timeout = 5000')
  db.pragma('journal_mode = WAL')
  db.transaction(() => {
    const version = Number(db.pragma('user_version', { simple: true }))
    if (version > migrations.length) throw new Error('Database schema too new')
    for (let i = version; i < migrations.length; i++) {
      db.exec(migrations[i])
      db.pragma('user_version = ' + (i + 1))
    }
  }).immediate()
  return db
}
