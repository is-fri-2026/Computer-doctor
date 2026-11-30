
-- Test accounts (password: test)

INSERT INTO users (email, password_hash, role)
VALUES
(
    'customer@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo',
    'customer'
),
(
    'technician@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo',
    'technician'
),
(
    'admin@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo', //geslo : test
    'admin'
);

INSERT INTO customers (user_id, first_name, last_name)
SELECT user_id, 'Test', 'Customer'
FROM users
WHERE email = 'customer@test.com';

INSERT INTO technicians (user_id, first_name, last_name, hire_date)
SELECT user_id, 'Test', 'Technician', CURRENT_DATE
FROM users
WHERE email = 'technician@test.com';
