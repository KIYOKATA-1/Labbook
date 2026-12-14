BEGIN;

LOCK TABLE public.rooms IN ACCESS EXCLUSIVE MODE;

DO $$
DECLARE
    duplicate_number text;
BEGIN
    SELECT regexp_replace(number, '^[[:space:]]+|[[:space:]]+$', '', 'g')
    INTO duplicate_number
    FROM public.rooms
    GROUP BY 1
    HAVING count(*) > 1
    ORDER BY 1
    LIMIT 1;

    IF FOUND THEN
        RAISE EXCEPTION 'Duplicate room number after trimming: %', duplicate_number;
    END IF;
END
$$;

UPDATE public.rooms
SET number = regexp_replace(number, '^[[:space:]]+|[[:space:]]+$', '', 'g')
WHERE number IS DISTINCT FROM regexp_replace(number, '^[[:space:]]+|[[:space:]]+$', '', 'g');

ALTER TABLE public.rooms
    ALTER COLUMN building DROP NOT NULL,
    ALTER COLUMN capacity DROP NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS rooms_number_unique ON public.rooms (number);

ALTER TABLE public.bookings ADD COLUMN IF NOT EXISTS subject_name text
    CHECK (subject_name IS NULL OR (
        char_length(subject_name) BETWEEN 1 AND 120
        AND subject_name !~ '^[[:space:]]*$'
    ));

COMMIT;
