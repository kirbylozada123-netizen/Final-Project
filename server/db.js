const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const path = require('path');

// Try to load .env from the current directory or the parent directory
dotenv.config({ path: path.resolve(__dirname, '.env') });

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to MySQL database: ' + process.env.DB_NAME);
        connection.release();
    } catch (err) {
        console.error('Error connecting to MySQL database:', err.message);
        console.error('Credentials used:', {
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            database: process.env.DB_NAME
        });
    }
};

module.exports = { pool, testConnection };
