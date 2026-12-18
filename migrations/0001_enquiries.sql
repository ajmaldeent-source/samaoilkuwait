-- Contact enquiries sent from the website's contact form.
CREATE TABLE IF NOT EXISTS enquiries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at  TEXT    NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  name        TEXT    NOT NULL,
  email       TEXT    NOT NULL,
  phone       TEXT,
  company     TEXT,
  topic       TEXT,
  message     TEXT    NOT NULL,
  lang        TEXT    NOT NULL DEFAULT 'en',          -- 'en' or 'ar' (which contact page)
  status      TEXT    NOT NULL DEFAULT 'new'
              CHECK (status IN ('new', 'read', 'handled', 'spam')),
  handled_at  TEXT,                                   -- set when status becomes 'handled'
  ip_hash     TEXT,                                   -- SHA-256 of visitor IP, for rate limiting only
  country     TEXT,                                   -- from Cloudflare (request.cf.country)
  user_agent  TEXT
);

CREATE INDEX IF NOT EXISTS idx_enquiries_created ON enquiries (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status  ON enquiries (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_ip      ON enquiries (ip_hash, created_at);
