-- Additive ownership constraints; transaction rolls back on existing mismatches.
BEGIN;
CREATE UNIQUE INDEX IF NOT EXISTS travelvia_journeys_id_owner_uidx ON travelvia_journeys(id,user_id);
CREATE UNIQUE INDEX IF NOT EXISTS travelvia_bookings_id_owner_uidx ON travelvia_bookings(id,user_id);
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='tv_bookings_journey_owner_fk' AND conrelid='travelvia_bookings'::regclass) THEN
 ALTER TABLE travelvia_bookings ADD CONSTRAINT tv_bookings_journey_owner_fk FOREIGN KEY(journey_id,user_id) REFERENCES travelvia_journeys(id,user_id) ON DELETE CASCADE;
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='tv_checklist_journey_owner_fk' AND conrelid='travelvia_checklist'::regclass) THEN
 ALTER TABLE travelvia_checklist ADD CONSTRAINT tv_checklist_journey_owner_fk FOREIGN KEY(journey_id,user_id) REFERENCES travelvia_journeys(id,user_id) ON DELETE CASCADE;
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='tv_documents_booking_owner_fk' AND conrelid='travelvia_documents'::regclass) THEN
 ALTER TABLE travelvia_documents ADD CONSTRAINT tv_documents_booking_owner_fk FOREIGN KEY(booking_id,user_id) REFERENCES travelvia_bookings(id,user_id) ON DELETE CASCADE;
 END IF;
END $$;
COMMIT;
