const { pool } = require('./db');

const testQuery = async () => {
    try {
        const [rows] = await pool.execute('SELECT * FROM electrical_assets');
        console.log('Electrical Assets:', rows);
        process.exit(0);
    } catch (err) {
        console.error('Error querying MySQL database:', err.message);
        process.exit(1);
    }
};

testQuery();
