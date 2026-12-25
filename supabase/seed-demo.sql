-- Вымышленные клиенты для пробной версии (НЕ настоящие данные).
insert into public.clients (name,email,phone,plan,status,notes) values
 ('Мария Д. (демо)','maria.demo@example.com','+375000000001','Месячное сопровождение','active','демо-клиент'),
 ('Ольга П. (демо)','olga.demo@example.com','+375000000002',null,'lead','демо-клиент'),
 ('Ирина К. (демо)','irina.demo@example.com',null,'Разовая консультация','paused','демо-клиент');
