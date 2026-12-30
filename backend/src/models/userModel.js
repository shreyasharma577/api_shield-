const db = require("../config/db");

const getUserById = async (userId) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name FROM users WHERE user_id = ?",
        [userId]
    );

    return rows[0];
};

const getUserByUsername = async (username) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name, password_hash AS passwordHash FROM users WHERE username = ?",
        [username]
    );

    return rows[0];
};

const getUserByGoogleId = async (googleId) => {
    const [rows] = await db.query(
        "SELECT user_id AS id, username, name FROM users WHERE google_id = ?",
        [googleId]
    );

    return rows[0];
};

const createUser = async (username, passwordHash, name) => {
    const [result] = await db.query(
        "INSERT INTO users (username, password_hash, name) VALUES (?, ?, ?)",
        [username, passwordHash, name]
    );

    return result.insertId;
};
const createGoogleUser = async (googleId, name) => {
    const [result] = await db.query(
        "INSERT INTO users (google_id, name) VALUES (?, ?)",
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