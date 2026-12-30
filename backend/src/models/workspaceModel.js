const db = require("../config/db");

const getWorkspacesByUser = async (userId) => {
    const [rows] = await db.query(
        "SELECT workspace_id AS id, name, created_at AS createdAt FROM workspaces WHERE user_id = ? ORDER BY workspace_id",
        [userId]
    );

    return rows;
};

const getWorkspaceForUser = async (workspaceId, userId) => {
    const [rows] = await db.query(
        "SELECT workspace_id AS id, name FROM workspaces WHERE workspace_id = ? AND user_id = ?",
        [workspaceId, userId]
    );

    return rows[0];
};

const createWorkspace = async (userId, name) => {
    const [result] = await db.query(
        "INSERT INTO workspaces (user_id, name) VALUES (?, ?)",
        [userId, name]
    );

    return result.insertId;
};

module.exports = { getWorkspacesByUser, getWorkspaceForUser, createWorkspace };
