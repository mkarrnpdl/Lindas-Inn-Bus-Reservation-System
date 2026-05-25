import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

// Use a pool instead of a single connection.
// A single createConnection() silently drops after idle time,
// causing all queries to fail until the server restarts.
const database = mysql.createPool({
    host:               process.env.DB_HOST     || "localhost",
    user:               process.env.DB_USER     || "root",
    password:           process.env.DB_PASSWORD || "",
    port:               process.env.DB_PORT     || 3306,
    database:           process.env.DB_NAME     || "innbus_db",
    waitForConnections: true,
    connectionLimit:    10,    // max simultaneous connections
    queueLimit:         0,     // unlimited queue
});

// Verify the pool can reach the DB on startup
database.getConnection((error, connection) => {
    if (error) {
        console.error(`Database Connection Error: ${error.message}`);
        return;
    }
    console.log(`Database Connected. ThreadID: ${connection.threadId}`);
    connection.release(); // return it to the pool immediately
});

export default database;