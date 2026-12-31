const mysql = require("mysql2/promise");
require("dotenv").config({ quiet: true });

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // Lets MySQL 8 log us in on our own laptop. Stays off for an online database.
    allowPublicKeyRetrieval: process.env.DB_HOST === "localhost",
    timezone: "Z", // read and write all times in UTC
    decimalNumbers: true // AVG() and SUM() give numbers instead of text
});

// Tell MySQL to use UTC too. Without this, times are wrong
// when the database is in another country.
db.pool.on("connection", (connection) => {
    connection.query("SET time_zone = '+00:00'");
});

module.exports = db;