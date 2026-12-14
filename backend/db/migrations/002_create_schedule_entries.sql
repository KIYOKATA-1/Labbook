BEGIN;

CREATE TABLE IF NOT EXISTS schedule_entries (
    id text PRIMARY KEY,
    room_id text NOT NULL REFERENCES rooms (id),
    title text NOT NULL,
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    CONSTRAINT schedule_entries_time_order CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS schedule_entries_room_start_idx
    ON schedule_entries (room_id, starts_at);

COMMIT;
