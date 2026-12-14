INSERT INTO room_slots (room_id, starts_at, ends_at)
SELECT room.id,
       (campus.today + days.offset_days + hours.start_hour) AT TIME ZONE 'Asia/Almaty',
       (campus.today + days.offset_days + hours.start_hour + interval '1 hour') AT TIME ZONE 'Asia/Almaty'
FROM rooms AS room
CROSS JOIN (SELECT (now() AT TIME ZONE 'Asia/Almaty')::date AS today) AS campus
CROSS JOIN generate_series(0, 13) AS days(offset_days)
CROSS JOIN (VALUES (time '09:00'), (time '10:00'), (time '11:00'), (time '12:00'),
                   (time '16:00'), (time '17:00')) AS hours(start_hour)
WHERE room.id IN ('a-204', 'b-312')
ON CONFLICT (room_id, starts_at, ends_at) DO NOTHING;
