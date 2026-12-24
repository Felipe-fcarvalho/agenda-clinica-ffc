\set ON_ERROR_STOP off
BEGIN;

INSERT INTO clinics (name, slug)
VALUES (
  'Exclusion test clinic',
  'exclusion-test-' || txid_current()::text
)
RETURNING id AS clinic_id \gset

INSERT INTO professionals (clinic_id, name)
VALUES (:'clinic_id', 'Exclusion test professional')
RETURNING id AS professional_id \gset

INSERT INTO services (clinic_id, name, duration_minutes)
VALUES (:'clinic_id', 'Exclusion test service', 30)
RETURNING id AS service_id \gset

-- 09:00-09:30 local time: this appointment must be inserted.
INSERT INTO appointments (
  professional_id, service_id, client_id, starts_at, ends_at
)
VALUES (
  :'professional_id', :'service_id', 'test-exclusion',
  '2026-12-21T12:00:00Z', '2026-12-21T12:30:00Z'
);

-- This overlap must fail without aborting the rest of the test.
SAVEPOINT overlapping_appointment;
INSERT INTO appointments (
  professional_id, service_id, client_id, starts_at, ends_at
)
VALUES (
  :'professional_id', :'service_id', 'test-exclusion',
  '2026-12-21T12:15:00Z', '2026-12-21T12:45:00Z'
);
ROLLBACK TO SAVEPOINT overlapping_appointment;

-- Adjacent appointments are valid for half-open [start, end) ranges.
INSERT INTO appointments (
  professional_id, service_id, client_id, starts_at, ends_at
)
VALUES (
  :'professional_id', :'service_id', 'test-exclusion',
  '2026-12-21T12:30:00Z', '2026-12-21T13:00:00Z'
);

UPDATE appointments
SET status = 'cancelled'
WHERE professional_id = :'professional_id'
  AND client_id = 'test-exclusion'
  AND starts_at = '2026-12-21T12:00:00Z';

-- The first slot is now free, but this still overlaps the adjacent appointment.
SAVEPOINT overlap_after_cancellation;
INSERT INTO appointments (
  professional_id, service_id, client_id, starts_at, ends_at
)
VALUES (
  :'professional_id', :'service_id', 'test-exclusion',
  '2026-12-21T12:15:00Z', '2026-12-21T12:45:00Z'
);
ROLLBACK TO SAVEPOINT overlap_after_cancellation;

ROLLBACK;
