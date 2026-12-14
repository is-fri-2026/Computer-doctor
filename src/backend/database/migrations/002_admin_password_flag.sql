ALTER TABLE users
    ADD COLUMN has_to_change_pass BOOLEAN NOT NULL DEFAULT FALSE
    AFTER role;

UPDATE users
SET has_to_change_pass = TRUE
WHERE role = 'admin';
