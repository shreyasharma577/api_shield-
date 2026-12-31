-- All the tables of APIShield.
-- "npm run setup" runs this file for you.

CREATE TABLE IF NOT EXISTS shield_users (
    user_id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE,          -- empty for Google users
    password_hash VARCHAR(100),           -- empty for Google users
    google_id VARCHAR(255) UNIQUE,        -- empty for username users
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- One user has many workspaces
CREATE TABLE IF NOT EXISTS workspaces (
    workspace_id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES shield_users(user_id) ON DELETE CASCADE
);

-- One workspace has many endpoints (the APIs we check)
CREATE TABLE IF NOT EXISTS endpoints (
    endpoint_id INT AUTO_INCREMENT PRIMARY KEY,
    workspace_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    url VARCHAR(500) NOT NULL,
    method VARCHAR(10) NOT NULL,
    expected_status INT NOT NULL,
    latency_threshold_ms INT NOT NULL,
    timeout_ms INT NOT NULL,
    authorized_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    -- The latest result is copied here, so the dashboard is easy to load
    last_status VARCHAR(10),
    last_latency_ms INT,
    last_checked_at TIMESTAMP NULL,
    FOREIGN KEY (workspace_id) REFERENCES workspaces(workspace_id) ON DELETE CASCADE
);

-- One new row every time "Run check" is clicked
CREATE TABLE IF NOT EXISTS health_checks (
    check_id INT AUTO_INCREMENT PRIMARY KEY,
    endpoint_id INT NOT NULL,
    status VARCHAR(10) NOT NULL,          -- UP, DEGRADED or DOWN
    http_code INT,                        -- empty if there was no response
    latency_ms INT NOT NULL,
    error VARCHAR(255),
    checked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (endpoint_id) REFERENCES endpoints(endpoint_id) ON DELETE CASCADE
);

-- The latest 5 security results of each endpoint
CREATE TABLE IF NOT EXISTS findings (
    finding_id INT AUTO_INCREMENT PRIMARY KEY,
    endpoint_id INT NOT NULL,
    rule_name VARCHAR(50) NOT NULL,
    passed BOOLEAN NOT NULL,
    severity VARCHAR(10) NOT NULL,
    fix VARCHAR(255) NOT NULL,
    FOREIGN KEY (endpoint_id) REFERENCES endpoints(endpoint_id) ON DELETE CASCADE
);

-- resolved_at is empty while the alert is still open
CREATE TABLE IF NOT EXISTS alerts (
    alert_id INT AUTO_INCREMENT PRIMARY KEY,
    endpoint_id INT NOT NULL,
    status VARCHAR(10) NOT NULL,          -- DEGRADED or DOWN
    reason VARCHAR(255) NOT NULL,
    started_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP NULL,
    FOREIGN KEY (endpoint_id) REFERENCES endpoints(endpoint_id) ON DELETE CASCADE
);
