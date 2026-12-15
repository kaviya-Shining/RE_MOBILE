-- RE-MOBILE Normalized MySQL Database Schema (20 Core Tables)
-- Engine: InnoDB | Charset: utf8mb4

CREATE DATABASE IF NOT EXISTS remobile_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE remobile_db;

-- 1. users
CREATE TABLE users (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('CUSTOMER', 'DELIVERY_PARTNER', 'MANUFACTURER', 'RECYCLING_PARTNER', 'ADMIN') NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  phone VARCHAR(32) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_role (role)
);

-- 2. customer_profiles
CREATE TABLE customer_profiles (
  user_id BIGINT UNSIGNED PRIMARY KEY,
  default_address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  postal_code VARCHAR(20) NOT NULL,
  data_wipe_acknowledged_count INT UNSIGNED NOT NULL DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 3. manufacturer_profiles
CREATE TABLE manufacturer_profiles (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  company_name VARCHAR(150) NOT NULL,
  supported_brands JSON NOT NULL,
  api_integration_ready BOOLEAN NOT NULL DEFAULT FALSE,
  registration_status ENUM('PENDING', 'APPROVED', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 4. delivery_partners
CREATE TABLE delivery_partners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  vehicle_type VARCHAR(80) NOT NULL,
  service_zone VARCHAR(120) NOT NULL,
  availability_status ENUM('AVAILABLE', 'ON_ROUTE', 'INACTIVE') NOT NULL DEFAULT 'AVAILABLE',
  completed_pickups INT UNSIGNED NOT NULL DEFAULT 0,
  rating DECIMAL(3,2) NOT NULL DEFAULT 5.00,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 5. recycling_partners
CREATE TABLE recycling_partners (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL UNIQUE,
  facility_name VARCHAR(160) NOT NULL,
  authorization_license VARCHAR(100) NOT NULL UNIQUE,
  facility_address VARCHAR(255) NOT NULL,
  processing_capabilities JSON NOT NULL,
  registration_status ENUM('PENDING', 'APPROVED', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 6. collection_centres
CREATE TABLE collection_centres (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  manufacturer_id BIGINT UNSIGNED NOT NULL,
  centre_name VARCHAR(150) NOT NULL,
  address VARCHAR(255) NOT NULL,
  city VARCHAR(100) NOT NULL,
  latitude DECIMAL(9,6) NOT NULL,
  longitude DECIMAL(9,6) NOT NULL,
  FOREIGN KEY (manufacturer_id) REFERENCES manufacturer_profiles(id) ON DELETE CASCADE
);

-- 7. mobile_devices
CREATE TABLE mobile_devices (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  manufacturer_id BIGINT UNSIGNED NOT NULL,
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(120) NOT NULL,
  imei_hash CHAR(64) NOT NULL,
  imei_last4 CHAR(4) NOT NULL,
  device_age_months SMALLINT UNSIGNED NOT NULL,
  declared_condition ENUM('Excellent', 'Good', 'Fair', 'Poor') NOT NULL,
  storage_gb SMALLINT UNSIGNED NOT NULL,
  powers_on BOOLEAN NOT NULL DEFAULT TRUE,
  data_erased_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  qr_token VARCHAR(64) NOT NULL UNIQUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_devices_customer (customer_id),
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (manufacturer_id) REFERENCES manufacturer_profiles(id)
);

-- 8. device_images
CREATE TABLE device_images (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  image_url VARCHAR(500) NOT NULL,
  ai_preliminary_grade ENUM('Excellent', 'Good', 'Fair', 'Poor') NULL,
  ai_findings JSON NULL,
  uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE
);

-- 9. pickup_requests
CREATE TABLE pickup_requests (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  request_code VARCHAR(32) NOT NULL UNIQUE,
  device_id BIGINT UNSIGNED NOT NULL UNIQUE,
  customer_id BIGINT UNSIGNED NOT NULL,
  manufacturer_id BIGINT UNSIGNED NOT NULL,
  collection_centre_id BIGINT UNSIGNED NULL,
  pickup_address VARCHAR(255) NOT NULL,
  pickup_date DATE NOT NULL,
  pickup_window VARCHAR(40) NOT NULL,
  current_status ENUM(
    'Pickup Requested',
    'Partner Assigned',
    'Pickup Confirmed',
    'Device Collected',
    'In Transit',
    'Received at Collection Centre',
    'Under Inspection',
    'Refurbishment / Recycling',
    'Completed'
  ) NOT NULL DEFAULT 'Pickup Requested',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pickup_status (current_status),
  FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id),
  FOREIGN KEY (manufacturer_id) REFERENCES manufacturer_profiles(id),
  FOREIGN KEY (collection_centre_id) REFERENCES collection_centres(id)
);

-- 10. pickup_assignments
CREATE TABLE pickup_assignments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pickup_request_id BIGINT UNSIGNED NOT NULL,
  delivery_partner_id BIGINT UNSIGNED NOT NULL,
  assignment_status ENUM('ASSIGNED', 'ACCEPTED', 'REJECTED', 'COMPLETED') NOT NULL DEFAULT 'ASSIGNED',
  qr_verified_at TIMESTAMP NULL,
  assigned_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pickup_request_id) REFERENCES pickup_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
);

-- 11. tracking_history
CREATE TABLE tracking_history (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pickup_request_id BIGINT UNSIGNED NOT NULL,
  stage VARCHAR(80) NOT NULL,
  actor_label VARCHAR(120) NOT NULL,
  notes TEXT NULL,
  event_timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tracking_request (pickup_request_id, event_timestamp),
  FOREIGN KEY (pickup_request_id) REFERENCES pickup_requests(id) ON DELETE CASCADE
);

-- 12. device_inspections
CREATE TABLE device_inspections (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  inspector_user_id BIGINT UNSIGNED NOT NULL,
  verified_condition ENUM('Excellent', 'Good', 'Fair', 'Poor') NOT NULL,
  screen_status VARCHAR(80) NOT NULL,
  battery_health_pct TINYINT UNSIGNED NOT NULL,
  reusable_components JSON NULL,
  inspection_notes TEXT NULL,
  inspected_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE,
  FOREIGN KEY (inspector_user_id) REFERENCES users(id)
);

-- 13. refurbishment_records
CREATE TABLE refurbishment_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  partner_id BIGINT UNSIGNED NOT NULL,
  components_replaced JSON NULL,
  refurb_status ENUM('IN_PROGRESS', 'CERTIFIED_REFURBISHED', 'FAILED_TRIAGE') NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE,
  FOREIGN KEY (partner_id) REFERENCES users(id)
);

-- 14. recycling_records
CREATE TABLE recycling_records (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  device_id BIGINT UNSIGNED NOT NULL,
  recycling_partner_id BIGINT UNSIGNED NOT NULL,
  recovered_components JSON NOT NULL,
  material_weight_grams DECIMAL(8,2) NOT NULL,
  recycling_status ENUM('DISASSEMBLED', 'COMPONENT_RECOVERY', 'COMPLETED') NOT NULL,
  processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES mobile_devices(id) ON DELETE CASCADE,
  FOREIGN KEY (recycling_partner_id) REFERENCES recycling_partners(id)
);

-- 15. reward_points
CREATE TABLE reward_points (
  customer_id BIGINT UNSIGNED PRIMARY KEY,
  available_points INT NOT NULL DEFAULT 0,
  lifetime_points INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 16. reward_transactions
CREATE TABLE reward_transactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  pickup_request_id BIGINT UNSIGNED NULL,
  points_delta INT NOT NULL,
  description VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (customer_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (pickup_request_id) REFERENCES pickup_requests(id) ON DELETE SET NULL
);

-- 17. recycling_certificates
CREATE TABLE recycling_certificates (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  certificate_number VARCHAR(64) NOT NULL UNIQUE,
  pickup_request_id BIGINT UNSIGNED NOT NULL UNIQUE,
  customer_id BIGINT UNSIGNED NOT NULL,
  issued_by VARCHAR(160) NOT NULL,
  outcome VARCHAR(80) NOT NULL,
  issued_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (pickup_request_id) REFERENCES pickup_requests(id) ON DELETE CASCADE,
  FOREIGN KEY (customer_id) REFERENCES users(id)
);

-- 18. notifications
CREATE TABLE notifications (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  title VARCHAR(150) NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_notif_user (user_id, is_read),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 19. complaints
CREATE TABLE complaints (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  pickup_request_id BIGINT UNSIGNED NULL,
  subject VARCHAR(160) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('OPEN', 'IN_REVIEW', 'RESOLVED') NOT NULL DEFAULT 'OPEN',
  resolution_note TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (pickup_request_id) REFERENCES pickup_requests(id) ON DELETE SET NULL
);

-- 20. environmental_statistics
CREATE TABLE environmental_statistics (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  period_month CHAR(7) NOT NULL UNIQUE,
  measured_phones_collected INT UNSIGNED NOT NULL DEFAULT 0,
  measured_phones_refurbished INT UNSIGNED NOT NULL DEFAULT 0,
  measured_phones_recycled INT UNSIGNED NOT NULL DEFAULT 0,
  estimated_ewaste_diverted_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  estimated_co2_avoided_kg DECIMAL(10,2) NOT NULL DEFAULT 0.00
);
