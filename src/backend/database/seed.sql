
-- Test accounts (password: test)

INSERT INTO users (email, password_hash, role, has_to_change_pass)
VALUES
(
    'customer@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo',
    'customer',
    FALSE
),
(
    'technician@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo',
    'technician',
    FALSE
),
(
    'admin@test.com',
    '$argon2id$v=19$m=65536,t=3,p=4$hMXTHZS756fiMj6T0o9L4Q$X5heGFUv+qcN3PUVttbPqkvtVEZZTOc52PdM03Q1jTo',
    'admin',
    TRUE
);

INSERT INTO customers (user_id, first_name, last_name)
SELECT user_id, 'Test', 'Customer'
FROM users
WHERE email = 'customer@test.com';

INSERT INTO technicians (user_id, first_name, last_name, hire_date)
SELECT user_id, 'Test', 'Technician', CURRENT_DATE
FROM users
WHERE email = 'technician@test.com';
