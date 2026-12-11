CREATE TABLE IF NOT EXISTS station_dispatches (
 id serial PRIMARY KEY,
 station_id integer NOT NULL,
 actor_id integer NOT NULL REFERENCES users(id),
 vehicle text NOT NULL CHECK (length(trim(vehicle)) > 0),
 dispatched_at timestamptz NOT NULL DEFAULT now(),
 finished_at timestamptz,
 CHECK (finished_at IS NULL OR finished_at >= dispatched_at)
);
CREATE UNIQUE INDEX IF NOT EXISTS station_dispatch_open ON station_dispatches(station_id) WHERE finished_at IS NULL;
CREATE TABLE IF NOT EXISTS admin_campaigns (
 id serial PRIMARY KEY, name text NOT NULL, voucher_id integer NOT NULL REFERENCES vouchers(id),
 starts_at timestamptz NOT NULL, ends_at timestamptz NOT NULL,
 points integer NOT NULL CHECK (points > 0), quantity integer NOT NULL CHECK (quantity > 0),
 audience text NOT NULL, created_by integer NOT NULL REFERENCES users(id),
 CHECK (ends_at > starts_at)
);
CREATE TABLE IF NOT EXISTS admin_preferences (
 id text PRIMARY KEY, value text NOT NULL
);
INSERT INTO admin_preferences VALUES ('station_name','Trạm tái chế Hải Châu'),('hours','07:00–18:00 · T2–CN'),('fill_threshold','85'),('iot_sync','true'),('email_report','true') ON CONFLICT DO NOTHING;
ALTER TABLE station_dispatches ADD FOREIGN KEY(station_id) REFERENCES stations(id);
ALTER TABLE stations ADD COLUMN capacity numeric(9,2) NOT NULL DEFAULT 120 CHECK(capacity > 0),ADD COLUMN material text NOT NULL DEFAULT 'Nhựa PET',ADD COLUMN sensor_code text UNIQUE,ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();
ALTER TABLE users ADD COLUMN created_at timestamptz NOT NULL DEFAULT now(),ADD COLUMN approval_status text NOT NULL DEFAULT 'PENDING' CHECK(approval_status IN ('PENDING','APPROVED','REJECTED')),ADD COLUMN rejection_reason text;
ALTER TABLE vouchers ADD COLUMN active boolean NOT NULL DEFAULT true;
ALTER TABLE posts ADD COLUMN hidden boolean NOT NULL DEFAULT false;
CREATE TABLE admin_broadcasts(id serial PRIMARY KEY,title text NOT NULL,body text NOT NULL,target text NOT NULL,audience text NOT NULL,send_at timestamptz NOT NULL,recipients integer NOT NULL,actor_id integer NOT NULL REFERENCES users);
CREATE INDEX notification_schedule ON notifications(user_id,created_at DESC);
CREATE INDEX idx_dispatch_station_history ON station_dispatches(station_id,dispatched_at DESC);
CREATE TABLE material_inspections(
 id serial PRIMARY KEY, station_id int NOT NULL REFERENCES stations,
 material_id int NOT NULL REFERENCES materials, batch_code text UNIQUE NOT NULL,
 received_at timestamptz NOT NULL, received_weight numeric(10,3) NOT NULL CHECK(received_weight>0),
 recycled_weight numeric(10,3) NOT NULL CHECK(recycled_weight>=0 AND recycled_weight<=received_weight),
 impurity_weight numeric(10,3) NOT NULL CHECK(impurity_weight>=0 AND impurity_weight<=received_weight)
);
CREATE INDEX material_inspection_date ON material_inspections(station_id,received_at);
