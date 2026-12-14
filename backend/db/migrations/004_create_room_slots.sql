BEGIN;

CREATE TABLE IF NOT EXISTS room_slots (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    room_id text NOT NULL REFERENCES rooms (id),
    starts_at timestamptz(3) NOT NULL,
    ends_at timestamptz(3) NOT NULL,
    CONSTRAINT room_slots_time_order CHECK (ends_at > starts_at),
    CONSTRAINT room_slots_room_interval_unique UNIQUE (room_id, starts_at, ends_at)
);

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS slot_id uuid UNIQUE REFERENCES room_slots (id);

COMMIT;
