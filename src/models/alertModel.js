const db = require("../config/db");

const getOpenAlert = async (endpointId) => {
    const [rows] = await db.query(
        "SELECT alert_id AS id, status FROM alerts WHERE endpoint_id = ? AND resolved_at IS NULL",
        [endpointId]
    );

    return rows[0];
};

const createAlert = async (endpointId, status, reason) => {
    await db.query(
        "INSERT INTO alerts (endpoint_id, status, reason) VALUES (?, ?, ?)",
        [endpointId, status, reason]
    );
};

const resolveAlert = async (alertId) => {
    await db.query("UPDATE alerts SET resolved_at = NOW() WHERE alert_id = ?", [alertId]);
};

// Newest alert first
const getAlertsByWorkspace = async (workspaceId) => {
    const [rows] = await db.query(
        `SELECT a.alert_id AS id, a.endpoint_id AS endpointId, e.name AS endpointName,
                a.status, a.reason, a.started_at AS startedAt, a.resolved_at AS resolvedAt
         FROM alerts a
         JOIN endpoints e ON e.endpoint_id = a.endpoint_id
         WHERE e.workspace_id = ?
         ORDER BY a.alert_id DESC`,
        [workspaceId]
    );

    return rows;
};

module.exports = { getOpenAlert, createAlert, resolveAlert, getAlertsByWorkspace };
