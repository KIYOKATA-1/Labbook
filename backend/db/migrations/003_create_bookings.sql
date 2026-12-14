BEGIN;

CREATE TABLE IF NOT EXISTS bookings (
    id uuid PRIMARY KEY,
    room_id text NOT NULL REFERENCES rooms (id),
    starts_at timestamptz NOT NULL,
    ends_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    CONSTRAINT bookings_time_order CHECK (ends_at > starts_at)
);

CREATE INDEX IF NOT EXISTS bookings_room_start_idx ON bookings (room_id, starts_at);

COMMIT;
