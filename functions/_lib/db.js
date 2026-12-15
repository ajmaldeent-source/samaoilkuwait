// D1 helpers. The table is created automatically on first use, so the owner only
// has to create an empty D1 database and bind it to the Pages project as "DB".

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS visits (
    id TEXT PRIMARY KEY,
    ts INTEGER NOT NULL,
    day TEXT NOT NULL,
    path TEXT NOT NULL,
    status INTEGER,
    ua TEXT,
    ua_class TEXT,
    agent TEXT,
    operator TEXT,
    purpose TEXT,
    country TEXT,
    asorg TEXT,
    dc INTEGER DEFAULT 0,
    ref TEXT,
    js INTEGER DEFAULT 0,
    wd INTEGER DEFAULT 0,
    act INTEGER DEFAULT 0,
    dwell INTEGER,
    cls TEXT NOT NULL
  )`,
  `CREATE INDEX IF NOT EXISTS visits_ts ON visits(ts)`,
  `CREATE INDEX IF NOT EXISTS visits_day_cls ON visits(day, cls)`,
];

let ready = false;
export async function ensureSchema(db) {
  if (ready) return;
  await db.batch(SCHEMA.map((s) => db.prepare(s)));
  ready = true;
}

export const RETENTION_DAYS = 180;
