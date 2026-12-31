const db = require("../config/db");

const getUserById = async (userId) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name FROM shield_users WHERE user_id = ?",
        [userId]
    );

    return rows[0];
};

const getUserByUsername = async (username) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name, password_hash AS passwordHash FROM shield_users WHERE username = ?",
        [username]
    );

    return rows[0];
};

const getUserByGoogleId = async (googleId) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name FROM shield_users WHERE google_id = ?",
        [googleId]
    );

    return rows[0];
};

const createUser = async (username, passwordHash) => {
    const [result] = await db.query(
        "INSERT INTO shield_users (username, password_hash, name) VALUES (?, ?, ?)",
        [username, passwordHash, username]
    );

    return result.insertId;
};

const createGoogleUser = async (googleId, name) => {
    const [result] = await db.query(
        "INSERT INTO shield_users (google_id, name) VALUES (?, ?)",
        [googleId, name]
    );

    return result.insertId;
};

module.exports = {
    getUserById,
    getUserByUsername,
    getUserByGoogleId,
    createUser,
    createGoogleUser
};