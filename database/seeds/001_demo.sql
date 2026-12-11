INSERT INTO materials(name,rate) VALUES ('Nhựa PET',100),('Giấy bìa',60),('Lon nhôm',250),('Thủy tinh',40);
INSERT INTO stations(name,address,fill_level) VALUES ('Công viên 29/3','Nguyễn Tri Phương, Đà Nẵng',85),('Trạm Hải Châu','24 Nguyễn Thị Minh Khai',42);
INSERT INTO vouchers(name,brand,cost,category,stock) VALUES ('Giảm 30.000đ','Lá Coffee',1200,'Ăn uống',25),('Giảm 15% giỏ xanh','GreenMart',900,'Mua sắm',40),('Túi vải tái sử dụng','Nhà Xanh',1600,'Đồ dùng',20),('Bộ ống hút tre','Nhà Xanh',800,'Đồ dùng',15);
INSERT INTO categories(name) VALUES ('Đồ dùng'),('Mua sắm');
INSERT INTO products(name,category_id,price,stock) SELECT p.name,c.id,p.price,p.stock FROM (VALUES ('Túi vải tái sử dụng',45000,18),('Bộ ống hút tre',35000,25),('Bình nước thủy tinh',79000,12)) p(name,price,stock) CROSS JOIN categories c WHERE c.name='Đồ dùng';
INSERT INTO challenges(name,description) VALUES ('7 ngày xanh hơn','Mang bình nước cá nhân mỗi ngày.'),('Gom giấy cuối tuần','Phân loại và thu gom giấy sạch cùng khu phố.');
DO $$
DECLARE u int:=(SELECT id FROM users WHERE email='user@ecoloop.demo');s int:=(SELECT id FROM users WHERE email='shipper@ecoloop.demo');station int:=(SELECT min(id) FROM stations);o int;st text;
BEGIN
INSERT INTO addresses(user_id,address) VALUES(u,'24 Nguyễn Thị Minh Khai, Hải Châu, Đà Nẵng');
FOREACH st IN ARRAY ARRAY['COMPLETED','HANDED_OVER','ACCEPTED','PENDING'] LOOP
INSERT INTO orders(user_id,shipper_id,station_id,address,scheduled_at,status) VALUES(u,CASE WHEN st!='PENDING' THEN s END,CASE WHEN st IN ('HANDED_OVER','COMPLETED') THEN station END,'24 Nguyễn Thị Minh Khai, Hải Châu',now()+interval '1 day',st) RETURNING id INTO o;
INSERT INTO order_items SELECT o,id,2.5,rate FROM materials WHERE name='Nhựa PET';
INSERT INTO order_history(order_id,status,actor_id) VALUES(o,st,u);
IF st='COMPLETED' THEN
INSERT INTO earnings(shipper_id,order_id,amount) VALUES(s,o,10500);
INSERT INTO inventory SELECT station,material_id,weight FROM order_items WHERE order_id=o;
INSERT INTO wallet_transactions(user_id,order_id,amount,description) VALUES(u,o,250,'Thu gom nhựa PET');
END IF;END LOOP;
-- Prior settled trips give the demo partner a withdrawable balance.
FOR trip IN 1..10 LOOP
 INSERT INTO orders(user_id,shipper_id,station_id,address,scheduled_at,status,created_at)
 VALUES(u,s,station,'18 Nguyễn Văn Linh, Hải Châu',now()-trip*interval '1 day','COMPLETED',now()-trip*interval '1 day') RETURNING id INTO o;
 INSERT INTO order_items SELECT o,id,2.5,rate FROM materials WHERE name='Nhựa PET';
 INSERT INTO order_history(order_id,status,actor_id,created_at) VALUES(o,'COMPLETED',s,now()-trip*interval '1 day');
 INSERT INTO earnings(shipper_id,order_id,amount,created_at) VALUES(s,o,10500,now()-trip*interval '1 day');
 INSERT INTO inventory SELECT station,material_id,weight FROM order_items WHERE order_id=o
 ON CONFLICT(station_id,material_id) DO UPDATE SET weight=inventory.weight+excluded.weight;
 INSERT INTO wallet_transactions(user_id,order_id,amount,description,created_at) VALUES(u,o,250,'Thu gom nhựa PET',now()-trip*interval '1 day');
 UPDATE wallets SET balance=balance+250 WHERE user_id=u;
END LOOP;
INSERT INTO wallet_transactions(user_id,amount,description) VALUES(u,2200,'Điểm tích lũy kỳ trước');
INSERT INTO posts(user_id,title,body) VALUES(u,'Tái chế từ điều nhỏ','Cuối tuần này nhà mình đã phân loại được một túi lớn chai nhựa. Cùng chia sẻ cách bạn sống xanh nhé!');
INSERT INTO notifications(user_id,title,body) VALUES(u,'Chào mừng trở lại','Chợ quà xanh có ưu đãi mới dành cho bạn.'),(s,'Đơn quanh đây','Có yêu cầu mới tại Hải Châu.');
END $$;
