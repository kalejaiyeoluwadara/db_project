-- database/schema.sql
-- Hotel Management System Database Schema

CREATE DATABASE IF NOT EXISTS hotel_db;
USE hotel_db;

-- Guest Table
CREATE TABLE IF NOT EXISTS Guest (
  guest_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT,
  id_number VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Room Table
CREATE TABLE IF NOT EXISTS Room (
  room_id INT PRIMARY KEY AUTO_INCREMENT,
  room_number VARCHAR(10) UNIQUE NOT NULL,
  room_type ENUM('single', 'double', 'suite', 'deluxe', 'presidential') NOT NULL,
  price_per_night DECIMAL(10, 2) NOT NULL,
  capacity INT NOT NULL,
  description TEXT,
  status ENUM('available', 'occupied', 'maintenance', 'cleaning') DEFAULT 'available',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Reservation Table
CREATE TABLE IF NOT EXISTS Reservation (
  reservation_id INT PRIMARY KEY AUTO_INCREMENT,
  guest_id INT NOT NULL,
  room_id INT NOT NULL,
  check_in_date DATE NOT NULL,
  check_out_date DATE NOT NULL,
  num_guests INT NOT NULL,
  total_price DECIMAL(10, 2) NOT NULL,
  special_requests TEXT,
  status ENUM('confirmed', 'checked_in', 'checked_out', 'cancelled') DEFAULT 'confirmed',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (guest_id) REFERENCES Guest(guest_id) ON DELETE CASCADE,
  FOREIGN KEY (room_id) REFERENCES Room(room_id) ON DELETE CASCADE
);

-- Payment Table
CREATE TABLE IF NOT EXISTS Payment (
  payment_id INT PRIMARY KEY AUTO_INCREMENT,
  reservation_id INT NOT NULL,
  amount DECIMAL(10, 2) NOT NULL,
  payment_method ENUM('cash', 'credit_card', 'debit_card', 'bank_transfer', 'online') NOT NULL,
  transaction_id VARCHAR(100),
  status ENUM('pending', 'completed', 'failed', 'refunded') DEFAULT 'pending',
  payment_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (reservation_id) REFERENCES Reservation(reservation_id) ON DELETE CASCADE
);

-- Staff Table (for future use)
CREATE TABLE IF NOT EXISTS Staff (
  staff_id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  phone VARCHAR(20) NOT NULL,
  position VARCHAR(50) NOT NULL,
  salary DECIMAL(10, 2),
  hire_date DATE NOT NULL,
  status ENUM('active', 'inactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_guest_email ON Guest(email);
CREATE INDEX idx_room_status ON Room(status);
CREATE INDEX idx_reservation_dates ON Reservation(check_in_date, check_out_date);
CREATE INDEX idx_reservation_status ON Reservation(status);
CREATE INDEX idx_payment_reservation ON Payment(reservation_id);

-- Insert sample data
INSERT INTO Room (room_number, room_type, price_per_night, capacity, description, status) VALUES
('101', 'single', 50.00, 1, 'Cozy single room with city view', 'available'),
('102', 'single', 50.00, 1, 'Comfortable single room', 'available'),
('201', 'double', 80.00, 2, 'Spacious double room with queen bed', 'available'),
('202', 'double', 80.00, 2, 'Modern double room with balcony', 'available'),
('301', 'suite', 150.00, 4, 'Luxury suite with living area', 'available'),
('302', 'suite', 150.00, 4, 'Executive suite with ocean view', 'available'),
('401', 'deluxe', 200.00, 3, 'Deluxe room with premium amenities', 'available'),
('501', 'presidential', 500.00, 6, 'Presidential suite with private terrace', 'available');

-- Insert sample guest
INSERT INTO Guest (name, email, phone, address) VALUES
('John Doe', 'john.doe@example.com', '+1234567890', '123 Main St, City, Country'),
('Jane Smith', 'jane.smith@example.com', '+0987654321', '456 Oak Ave, Town, Country');

