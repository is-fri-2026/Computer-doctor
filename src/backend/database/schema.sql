CREATE DATABASE IF NOT EXISTS computer_doctor
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE computer_doctor;

CREATE TABLE IF NOT EXISTS users (
    user_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('customer', 'technician', 'admin') NOT NULL,
    PRIMARY KEY (user_id),
    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS customers (
    customer_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(32) NULL,
    address VARCHAR(255) NULL,
    PRIMARY KEY (customer_id),
    UNIQUE KEY uq_customers_user_id (user_id),
    CONSTRAINT fk_customers_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS technicians (
    technician_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    user_id INT UNSIGNED NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(32) NULL,
    PRIMARY KEY (technician_id),
    UNIQUE KEY uq_technicians_user_id (user_id),
    CONSTRAINT fk_technicians_user
        FOREIGN KEY (user_id) REFERENCES users (user_id)
        ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tickets (
    ticket_id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    customer_id INT UNSIGNED NOT NULL,
    technician_id INT UNSIGNED NULL,
    description TEXT NOT NULL,
    status ENUM('pending', 'in progress', 'waiting for parts', 'completed')
        NOT NULL DEFAULT 'pending',
    date_created TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    date_completed TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (ticket_id),
    KEY ix_tickets_customer_id (customer_id),
    KEY ix_tickets_technician_id (technician_id),
    CONSTRAINT fk_tickets_customer
        FOREIGN KEY (customer_id) REFERENCES customers (customer_id),
    CONSTRAINT fk_tickets_technician
        FOREIGN KEY (technician_id) REFERENCES technicians (technician_id)
) ENGINE=InnoDB;
