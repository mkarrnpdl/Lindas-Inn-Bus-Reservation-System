-- ============================================
-- Linda's InnBus Reservation System - Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS innbus_db;
USE innbus_db;

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(255) NOT NULL,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ADMINS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fullname VARCHAR(255) NOT NULL,
    username VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin', 'admin') DEFAULT 'admin',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- ROUTES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS routes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    distance_km DECIMAL(10, 2) DEFAULT 0,
    base_fare DECIMAL(10, 2) NOT NULL DEFAULT 400.00,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- ============================================
-- BOOKINGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    book_id VARCHAR(50) NOT NULL UNIQUE,
    user_id INT NOT NULL,
    passenger_name VARCHAR(255) NOT NULL,
    origin VARCHAR(255) NOT NULL,
    destination VARCHAR(255) NOT NULL,
    travel_date DATE NOT NULL,
    departure_time VARCHAR(50),
    seat_type ENUM('regular', 'premium') DEFAULT 'regular',
    bus_type VARCHAR(100),
    trip_type ENUM('one_way', 'round_trip') DEFAULT 'one_way',
    passengers INT DEFAULT 1,
    seat_numbers VARCHAR(255),
    total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0,
    contact_number VARCHAR(20),
    emergency_contact VARCHAR(20),
    special_requests TEXT,
    status ENUM('confirmed', 'cancelled', 'completed') DEFAULT 'confirmed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ============================================
-- INSERT DEFAULT ADMIN
-- Password: admin123
-- ============================================
INSERT INTO admins (fullname, username, password, role)
SELECT 'System Administrator', 'admin', '$2b$10$8KzaNxSomeHashedPasswordForAdmin123456789012345678', 'super_admin'
WHERE NOT EXISTS (SELECT 1 FROM admins WHERE username = 'admin');

-- ============================================
-- INSERT DEFAULT ROUTES
-- ============================================
INSERT INTO routes (origin, destination, distance_km, base_fare, status)
SELECT * FROM (
    SELECT 'Manila' AS origin, 'Baguio' AS destination, 250.00 AS distance_km, 700.00 AS base_fare, 'active' AS status
    UNION SELECT 'Manila', 'La Union', 230.00, 600.00, 'active'
    UNION SELECT 'La Union', 'Baguio', 60.00, 400.00, 'active'
    UNION SELECT 'Manila', 'Pangasinan', 170.00, 500.00, 'active'
    UNION SELECT 'Manila', 'Tarlac', 120.00, 400.00, 'active'
) AS defaults
WHERE NOT EXISTS (SELECT 1 FROM routes LIMIT 1);