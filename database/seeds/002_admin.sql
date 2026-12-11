INSERT INTO stations(name,address,fill_level,battery,temperature,sensor_code) VALUES
('Chợ Hàn','119 Trần Phú, Hải Châu',98,85,31,'IOT-DN-007'),('Cầu Rồng','Bờ Đông cầu Rồng, Sơn Trà',96,91,29,'IOT-DN-012'),('Hùng Vương','112 Hùng Vương, Hải Châu',88,76,30,'IOT-DN-021');
INSERT INTO users(name,email,password_hash,role,approved,demo)
SELECT 'Lê Quốc Bảo','application@ecoloop.demo',password_hash,'shipper',false,true FROM users WHERE email='shipper@ecoloop.demo';
INSERT INTO wallets(user_id) SELECT id FROM users WHERE email='application@ecoloop.demo';
INSERT INTO withdrawals(shipper_id,amount) SELECT id,1000 FROM users WHERE email='shipper@ecoloop.demo';
INSERT INTO station_dispatches(station_id,actor_id,vehicle,dispatched_at,finished_at)
SELECT s.id,u.id,'51D-284.16 · Lê Quốc Bảo',now()-interval '2 days',now()-interval '1 day' FROM stations s,users u WHERE s.name='Chợ Hàn' AND u.email='admin@ecoloop.demo';
INSERT INTO audit_logs(actor_id,action) SELECT id,'Thiết lập trạm tái chế Hải Châu' FROM users WHERE email='admin@ecoloop.demo';
INSERT INTO material_inspections (station_id,material_id,batch_code,received_at,received_weight,recycled_weight,impurity_weight)
SELECT s.id,m.id,'DN-'||s.id||'-'||m.id||'-'||d,
now()-d*interval '1 day',60+(d%8)*2,round((60+(d%8)*2)*(.76+(d%9)*.015),3),
round((60+(d%8)*2)*(CASE WHEN d%12=0 THEN .035 ELSE .011+(d%4)*.002 END),3)
FROM stations s JOIN materials m ON m.name IN ('Nhựa PET','Giấy bìa') CROSS JOIN generate_series(0,34) d WHERE s.name IN ('Trạm Hải Châu','Công viên 29/3');
