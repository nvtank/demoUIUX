ALTER TABLE redemptions ADD COLUMN expires_at timestamptz, ADD COLUMN used_at timestamptz;
UPDATE redemptions SET expires_at=coalesce(created_at,now()) + interval '30 days';
ALTER TABLE redemptions ALTER COLUMN expires_at SET NOT NULL,
  ALTER COLUMN expires_at SET DEFAULT now()+interval '30 days';
CREATE INDEX redemption_owner ON redemptions(user_id,status,expires_at);
CREATE INDEX order_owner ON orders(user_id,id DESC);
CREATE INDEX order_queue ON orders(status,shipper_id,id DESC);
CREATE INDEX notification_inbox ON notifications(user_id,created_at DESC);
CREATE INDEX history_by_order ON order_history(order_id,id);

CREATE TABLE waste_scans (
  id serial PRIMARY KEY, user_id int NOT NULL REFERENCES users ON DELETE CASCADE,
  material_id int NOT NULL REFERENCES materials, photo text NOT NULL CHECK(length(photo)<=1600000),
  confidence double precision NOT NULL CHECK(confidence BETWEEN 0 AND 1), provider text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX scan_history ON waste_scans(user_id,created_at DESC);
CREATE TABLE waste_carts (
  user_id int PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  revision int NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE waste_cart_items (
  user_id int REFERENCES waste_carts ON DELETE CASCADE,
  material_id int REFERENCES materials, weight numeric(9,3) NOT NULL CHECK(weight>0),
  note varchar(400) NOT NULL DEFAULT '', PRIMARY KEY(user_id,material_id)
);
-- Import the last saved basket on upgrade. Ignore obsolete/invalid material references.
INSERT INTO waste_carts(user_id) SELECT id FROM users WHERE role='user' AND jsonb_typeof(preferences->'basket')='array';
INSERT INTO waste_cart_items(user_id,material_id,weight,note)
SELECT u.id,m.id,amount,left(coalesce(item->>'note',''),400)
FROM waste_carts c JOIN users u ON u.id=c.user_id
CROSS JOIN LATERAL jsonb_array_elements(u.preferences->'basket') AS x(item)
JOIN materials m ON m.id::text=item->>'material_id'
CROSS JOIN LATERAL (SELECT CASE WHEN item->>'weight' ~ '^[0-9]{1,5}(\.[0-9]{1,3})?$'
 THEN (item->>'weight')::numeric END AS amount) w
WHERE amount>0 ON CONFLICT DO NOTHING;
CREATE TABLE collector_verifications (
  user_id int PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  photo text NOT NULL CHECK(length(photo)<=1600000), submitted_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE iot_devices (
  id serial PRIMARY KEY, station_id int UNIQUE NOT NULL REFERENCES stations ON DELETE CASCADE
);
CREATE TABLE iot_readings (
  id serial PRIMARY KEY, device_id int NOT NULL REFERENCES iot_devices ON DELETE CASCADE,
  fill_level int NOT NULL CHECK(fill_level BETWEEN 0 AND 100),
  battery int NOT NULL CHECK(battery BETWEEN 0 AND 100), temperature numeric NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX device_history ON iot_readings(device_id,created_at DESC);
CREATE VIEW material_handoffs AS
 SELECT o.id AS order_id,o.shipper_id,o.station_id,h.created_at
 FROM orders o JOIN order_history h ON h.order_id=o.id WHERE h.status='HANDED_OVER';
CREATE VIEW challenge_progress AS
 SELECT p.user_id,p.challenge_id,count(o.id) AS completed_pickups FROM participants p
 LEFT JOIN orders o ON o.user_id=p.user_id AND o.status='COMPLETED' GROUP BY p.user_id,p.challenge_id;
