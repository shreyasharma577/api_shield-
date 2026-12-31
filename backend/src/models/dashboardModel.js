const db = require("../config/db");

const getCheckTotals = async (workspaceId) => {
    const [rows] = await db.query(
        `SELECT COUNT(*) AS totalChecks,
                SUM(c.status = 'DOWN') AS failedChecks,
                ROUND(AVG(c.latency_ms)) AS averageLatencyMs
         FROM health_checks c
         JOIN endpoints e ON e.endpoint_id = c.endpoint_id
         WHERE e.workspace_id = ? AND c.checked_at >= NOW() - INTERVAL 24 HOUR`,
        [workspaceId]
    );

    return rows[0];
};

const getTrends = async (workspaceId) => {
    const [rows] = await db.query(
        `SELECT MIN(c.checked_at) AS time,
                MIN(c.latency_ms) AS fastestMs,
                ROUND(AVG(c.latency_ms)) AS averageMs,
                MAX(c.latency_ms) AS slowestMs,
                SUM(c.status = 'UP') AS up,
                SUM(c.status = 'DEGRADED') AS slow,
                SUM(c.status = 'DOWN') AS down
         FROM health_checks c
         JOIN endpoints e ON e.endpoint_id = c.endpoint_id
         WHERE e.workspace_id = ?
         GROUP BY DATE_FORMAT(c.checked_at, '%Y-%m-%d %H:%i')
         ORDER BY time DESC
         LIMIT 20`,
        [workspaceId]
    );

    return rows.reverse(); 
};

module.exports = { getCheckTotals, getTrends };
