BEGIN;

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at timestamptz;
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_slot_id_key;

CREATE UNIQUE INDEX IF NOT EXISTS bookings_active_slot_idx
    ON bookings (slot_id) WHERE cancelled_at IS NULL;

CREATE INDEX IF NOT EXISTS bookings_user_start_idx
    ON bookings (user_id, starts_at DESC);

COMMIT;
