CREATE DATABASE medical_inventory;

\c medical_inventory;

CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL
);

CREATE TABLE medicines (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  category VARCHAR(100) NOT NULL,
  manufacturer VARCHAR(150) NOT NULL,
  expiry DATE NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE stock (
  id SERIAL PRIMARY KEY,
  medicine_id INT UNIQUE REFERENCES medicines(id) ON DELETE CASCADE,
  quantity_available INT NOT NULL DEFAULT 0,
  last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE suppliers (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(150),
  contact_no VARCHAR(20),
  street VARCHAR(255),
  city VARCHAR(100),
  state VARCHAR(100),
  pincode VARCHAR(20)
);

CREATE TABLE purchases (
  id SERIAL PRIMARY KEY,
  supplier_id INT REFERENCES suppliers(id) ON DELETE CASCADE,
  purchase_date DATE NOT NULL DEFAULT CURRENT_DATE,
  total_amount DECIMAL(10, 2) NOT NULL
);

CREATE TABLE purchase_details (
  purchase_id INT REFERENCES purchases(id) ON DELETE CASCADE,
  medicine_id INT REFERENCES medicines(id) ON DELETE CASCADE,
  quantity INT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (purchase_id, medicine_id)
);

CREATE TABLE medicine_usage (
  id SERIAL PRIMARY KEY,
  medicine_id INT REFERENCES medicines(id) ON DELETE CASCADE,
  quantity_used INT NOT NULL,
  department VARCHAR(150) NOT NULL,
  usage_date DATE NOT NULL DEFAULT CURRENT_DATE
);
