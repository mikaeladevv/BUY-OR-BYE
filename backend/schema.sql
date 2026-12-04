CREATE DATABASE IF NOT EXISTS buy_or_bye;
USE buy_or_bye;

-- 1. USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS products (
    product_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    product_name VARCHAR(150) NOT NULL,
    category VARCHAR(100),
    price DECIMAL(10,2) NOT NULL,
    product_url VARCHAR(500),
    description TEXT,
    purchase_status ENUM(
        'considering',
        'purchased',
        'skipped'
    ) DEFAULT 'considering',
    purchased_price DECIMAL(10,2) DEFAULT NULL,
    decision_date DATETIME DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- 3. ASSESSMENTS TABLE
CREATE TABLE IF NOT EXISTS assessments (
    assessment_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    necessity ENUM(
        'essential',
        'useful',
        'nonessential'
    ) NOT NULL,
    existing_alternatives ENUM(
        'yes',
        'no'
    ) NOT NULL,
    expected_usage ENUM(
        'daily',
        'weekly',
        'monthly',
        'rarely'
    ) NOT NULL,
    motivation ENUM(
        'need',
        'planned',
        'sale',
        'trend',
        'emotional'
    ) NOT NULL,
    budget_fit ENUM(
        'yes',
        'no'
    ) NOT NULL,
    total_score INT DEFAULT 0,
    recommendation ENUM(
        'BUY IT',
        'THINK TWICE',
        'BYE FOR NOW'
    ),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON DELETE CASCADE
);

-- 4. BUDGETS TABLE
CREATE TABLE IF NOT EXISTS budgets (
    budget_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    monthly_budget DECIMAL(10,2) NOT NULL,
    budget_month TINYINT NOT NULL,
    budget_year SMALLINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    UNIQUE KEY unique_user_month (user_id, budget_month, budget_year),
    FOREIGN KEY (user_id)
        REFERENCES users(user_id)
        ON DELETE CASCADE
);

-- 5. WAITING PERIODS TABLE
CREATE TABLE IF NOT EXISTS waiting_periods (
    waiting_id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT NOT NULL,
    duration_hours INT NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    status ENUM(
        'active',
        'completed',
        'cancelled'
    ) DEFAULT 'active',
    outcome ENUM(
        'considering',
        'purchased',
        'skipped'
    ) DEFAULT NULL,
    reflection TEXT DEFAULT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ends_at DATETIME NOT NULL,
    completed_at DATETIME DEFAULT NULL,

    FOREIGN KEY (product_id)
        REFERENCES products(product_id)
        ON DELETE CASCADE
);
