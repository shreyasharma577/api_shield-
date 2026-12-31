require("dotenv").config({ quiet: true });
const fs = require("fs");
const mysql = require("mysql2/promise");

const setup = async () => {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        allowPublicKeyRetrieval: process.env.DB_HOST === "localhost",
        multipleStatements: true // schema.sql has many queries in one file
    });

    const dbName = process.env.DB_NAME;
    const schema = fs.readFileSync("schema.sql", "utf8");

    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);
    await connection.query(schema);
    await connection.end();

    console.log(`Done. Database "${dbName}" is ready.`);
};

setup().catch((error) => {
    console.error("Setup failed:", error.message || error.code);
    console.error("Is MySQL running? Is DB_PASSWORD correct in the .env file?");
    process.exit(1);
});
