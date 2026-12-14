CREATE TABLE IF NOT EXISTS rooms (
    id text PRIMARY KEY,
    number text NOT NULL,
    building text NOT NULL,
    capacity integer NOT NULL,
    CONSTRAINT rooms_capacity_positive CHECK (capacity > 0),
    CONSTRAINT rooms_building_number_unique UNIQUE (building, number)
);
