-- MySQL Schema for Electrical Asset Management

-- Drop tables if they exist to allow re-running the script
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS work_orders;
DROP TABLE IF EXISTS fault_reports;
DROP TABLE IF EXISTS inspections;
DROP TABLE IF EXISTS maintenance_records;
DROP TABLE IF EXISTS electrical_assets;
DROP TABLE IF EXISTS locations;
DROP TABLE IF EXISTS users;
SET FOREIGN_KEY_CHECKS = 1;

-- Users Table
CREATE TABLE users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100),
    email VARCHAR(255) UNIQUE,
    phone VARCHAR(50),
    password_hash VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Locations Table
CREATE TABLE locations (
    location_id INT AUTO_INCREMENT PRIMARY KEY,
    building_name VARCHAR(255) NOT NULL,
    floor VARCHAR(100),
    room VARCHAR(100),
    description TEXT
) ENGINE=InnoDB;

-- Electrical Assets Table
CREATE TABLE electrical_assets (
    asset_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_name VARCHAR(255) NOT NULL,
    asset_type VARCHAR(100),
    manufacturer VARCHAR(255),
    serial_number VARCHAR(255),
    installation_date DATE,
    status VARCHAR(100),
    location_id INT,
    INDEX (location_id),
    CONSTRAINT fk_asset_location FOREIGN KEY (location_id) 
        REFERENCES locations(location_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Maintenance Records Table
CREATE TABLE maintenance_records (
    maintenance_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL,
    technician_id INT,
    maintenance_type VARCHAR(100),
    description TEXT,
    maintenance_date DATE,
    next_due_date DATE,
    status VARCHAR(100),
    INDEX (asset_id),
    INDEX (technician_id),
    CONSTRAINT fk_maintenance_asset FOREIGN KEY (asset_id) 
        REFERENCES electrical_assets(asset_id) ON DELETE CASCADE,
    CONSTRAINT fk_maintenance_technician FOREIGN KEY (technician_id) 
        REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Inspections Table
CREATE TABLE inspections (
    inspection_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL,
    inspector_id INT,
    inspection_date DATE,
    condition_status VARCHAR(100),
    remarks TEXT,
    INDEX (asset_id),
    INDEX (inspector_id),
    CONSTRAINT fk_inspection_asset FOREIGN KEY (asset_id) 
        REFERENCES electrical_assets(asset_id) ON DELETE CASCADE,
    CONSTRAINT fk_inspection_inspector FOREIGN KEY (inspector_id) 
        REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Fault Reports Table
CREATE TABLE fault_reports (
    fault_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL,
    reported_by INT,
    report_date DATE,
    fault_description TEXT,
    severity VARCHAR(100),
    status VARCHAR(100),
    INDEX (asset_id),
    INDEX (reported_by),
    CONSTRAINT fk_fault_asset FOREIGN KEY (asset_id) 
        REFERENCES electrical_assets(asset_id) ON DELETE CASCADE,
    CONSTRAINT fk_fault_reporter FOREIGN KEY (reported_by) 
        REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- Work Orders Table
CREATE TABLE work_orders (
    workorder_id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL,
    assigned_to INT,
    created_by INT,
    priority VARCHAR(100),
    status VARCHAR(100),
    created_date DATE,
    completed_date DATE,
    INDEX (asset_id),
    INDEX (assigned_to),
    INDEX (created_by),
    CONSTRAINT fk_workorder_asset FOREIGN KEY (asset_id) 
        REFERENCES electrical_assets(asset_id) ON DELETE CASCADE,
    CONSTRAINT fk_workorder_assigned FOREIGN KEY (assigned_to) 
        REFERENCES users(user_id) ON DELETE SET NULL,
    CONSTRAINT fk_workorder_creator FOREIGN KEY (created_by) 
        REFERENCES users(user_id) ON DELETE SET NULL
) ENGINE=InnoDB;
