INSERT INTO schedule_entries (id, room_id, title, starts_at, ends_at)
VALUES
    ('a-204-databases', 'a-204', 'Базы данных',
     '2026-12-14 09:00 Asia/Almaty', '2026-12-14 10:30 Asia/Almaty'),
    ('a-204-web', 'a-204', 'Веб-разработка',
     '2026-12-14 13:00 Asia/Almaty', '2026-12-14 14:30 Asia/Almaty'),
    ('a-204-night-practice', 'a-204', 'Ночной практикум',
     '2026-12-14 23:30 Asia/Almaty', '2026-12-15 00:30 Asia/Almaty')
ON CONFLICT (id) DO NOTHING;
