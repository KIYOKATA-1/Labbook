BEGIN;

CREATE TABLE IF NOT EXISTS registration_challenges (
    email text PRIMARY KEY,
    code_hash text,
    code_expires_at timestamptz NOT NULL,
    last_code_hash text NOT NULL,
    attempts integer NOT NULL DEFAULT 0 CHECK (attempts BETWEEN 0 AND 5),
    sent_at timestamptz NOT NULL,
    window_started_at timestamptz NOT NULL,
    send_count integer NOT NULL CHECK (send_count BETWEEN 1 AND 5),
    token_hash text UNIQUE,
    token_expires_at timestamptz
);

CREATE TABLE IF NOT EXISTS registration_ip_limits (
    ip_hash text PRIMARY KEY,
    window_started_at timestamptz NOT NULL,
    request_count integer NOT NULL CHECK (request_count BETWEEN 1 AND 20)
);

COMMIT;
