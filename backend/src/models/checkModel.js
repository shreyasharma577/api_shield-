const db = require("../config/db");

const createCheck = async (endpointId, result) => {
    const [saved] = await db.query(
        "INSERT INTO health_checks (endpoint_id, status, http_code, latency_ms, error) VALUES (?, ?, ?, ?, ?)",
        [endpointId, result.status, result.httpCode, result.latencyMs, result.error]
    );

    return saved.insertId;
};

// Newest check first
const getChecksByEndpoint = async (endpointId, limit) => {
    const [rows] = await db.query(
        `SELECT check_id AS id, status, http_code AS httpCode, latency_ms AS latencyMs,
                error, checked_at AS checkedAt
         FROM health_checks
         WHERE endpoint_id = ?
         ORDER BY check_id DESC
         LIMIT ?`,
        [endpointId, limit]
    );

    return rows;
};

module.exports = { createCheck, getChecksByEndpoint };
