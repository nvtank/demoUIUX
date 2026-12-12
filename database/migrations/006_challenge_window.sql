ALTER TABLE participants ADD COLUMN joined_at timestamptz NOT NULL DEFAULT now();
CREATE OR REPLACE VIEW challenge_progress AS
 SELECT p.user_id,p.challenge_id,count(o.id) AS completed_pickups FROM participants p
 LEFT JOIN orders o ON o.user_id=p.user_id AND o.status='COMPLETED' AND EXISTS(
   SELECT 1 FROM order_history h WHERE h.order_id=o.id AND h.status='COMPLETED' AND h.created_at>=p.joined_at
 ) GROUP BY p.user_id,p.challenge_id;
