INSERT INTO rooms (id, number, building, capacity)
VALUES
    ('a-204', 'А-204', 'А', 24),
    ('b-312', 'Б-312', 'Б', 32)
ON CONFLICT (building, number) DO NOTHING;
