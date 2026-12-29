const db = require("../config/db");

const COLUMNS = `
    e.endpoint_id AS id,
    e.workspace_id AS workspaceId,
    e.name,
    e.url,
    e.method,
    e.expected_status AS expectedStatus,
    e.latency_threshold_ms AS latencyThresholdMs,
    e.timeout_ms AS timeoutMs,
    e.last_status AS lastStatus,
    e.last_latency_ms AS lastLatencyMs,
    e.last_checked_at AS lastCheckedAt
`;

const getEndpointsByWorkspace = async (workspaceId) => {
    const [rows] = await db.query(
        `SELECT ${COLUMNS} FROM endpoints e WHERE e.workspace_id = ? ORDER BY e.endpoint_id`,
        [workspaceId]
    );

    return rows;
};

const getEndpointForUser = async (endpointId, userId) => {
    const [rows] = await db.query(
        `SELECT ${COLUMNS}
         FROM endpoints e
         JOIN workspaces w ON w.workspace_id = e.workspace_id
         WHERE e.endpoint_id = ? AND w.user_id = ?`,
        [endpointId, userId]
    );

    return rows[0];
};

const createEndpoint = async (workspaceId, endpoint) => {
    const [result] = await db.query(
        `INSERT INTO endpoints
            (workspace_id, name, url, method, expected_status, latency_threshold_ms, timeout_ms)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            workspaceId,
            endpoint.name,
            endpoint.url,
            endpoint.method,
            endpoint.expectedStatus,
            endpoint.latencyThresholdMs,
            endpoint.timeoutMs
        ]
    );

    return result.insertId;
};

const updateEndpoint = async (endpointId, name, latencyThresholdMs) => {
    await db.query(
        "UPDATE endpoints SET name = ?, latency_threshold_ms = ? WHERE endpoint_id = ?",
        [name, latencyThresholdMs, endpointId]
    );
};

const saveLatestResult = async (endpointId, status, latencyMs) => {
    await db.query(
        "UPDATE endpoints SET last_status = ?, last_latency_ms = ?, last_checked_at = NOW() WHERE endpoint_id = ?",
        [status, latencyMs, endpointId]
    );
};

const deleteEndpoint = async (endpointId) => {
    await db.query("DELETE FROM endpoints WHERE endpoint_id = ?", [endpointId]);
};

module.exports = {
    getEndpointsByWorkspace,
    getEndpointForUser,
    createEndpoint,
    updateEndpoint,
    saveLatestResult,
    deleteEndpoint
};
