const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { pool, testConnection } = require('./db');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Test Database Connection
testConnection();

// Generic CRUD helper (MySQL Async version)
const createCrudRoutes = (tableName, idColumn) => {
    const router = express.Router();

    // Create
    router.post('/', async (req, res) => {
        const bodyWithoutId = { ...req.body };
        delete bodyWithoutId[idColumn];

        const columns = Object.keys(bodyWithoutId).join(', ');
        const placeholders = Object.keys(bodyWithoutId).map(() => '?').join(', ');
        const values = Object.values(bodyWithoutId);
        
        try {
            const [result] = await pool.execute(
                `INSERT INTO ${tableName} (${columns}) VALUES (${placeholders})`,
                values
            );
            res.status(201).json({ id: result.insertId });
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Read All
    router.get('/', async (req, res) => {
        try {
            const [rows] = await pool.execute(`SELECT * FROM ${tableName}`);
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Read One
    router.get('/:id', async (req, res) => {
        try {
            const [rows] = await pool.execute(
                `SELECT * FROM ${tableName} WHERE ${idColumn} = ?`,
                [req.params.id]
            );
            if (rows.length === 0) return res.status(404).json({ error: 'Not found' });
            res.json(rows[0]);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    // Update
    router.put('/:id', async (req, res) => {
        // Filter out ID and read-only columns
        const bodyToUpdate = { ...req.body };
        delete bodyToUpdate[idColumn];
        delete bodyToUpdate.created_at;
        
        const sets = Object.keys(bodyToUpdate).map(col => `${col} = ?`).join(', ');
        const values = [...Object.values(bodyToUpdate), req.params.id];
        
        try {
            if (Object.keys(bodyToUpdate).length === 0) {
                return res.status(400).json({ error: 'Nothing to update' });
            }
            const [result] = await pool.execute(
                `UPDATE ${tableName} SET ${sets} WHERE ${idColumn} = ?`,
                values
            );
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
            res.json({ message: 'Updated successfully' });
        } catch (err) {
            res.status(400).json({ error: err.message });
        }
    });

    // Delete
    router.delete('/:id', async (req, res) => {
        try {
            const [result] = await pool.execute(
                `DELETE FROM ${tableName} WHERE ${idColumn} = ?`,
                [req.params.id]
            );
            if (result.affectedRows === 0) return res.status(404).json({ error: 'Not found' });
            res.json({ message: 'Deleted successfully' });
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });

    return router;
};

// Register Routes
app.use('/api/users', createCrudRoutes('users', 'user_id'));
app.use('/api/locations', createCrudRoutes('locations', 'location_id'));
app.use('/api/assets', createCrudRoutes('electrical_assets', 'asset_id'));
app.use('/api/maintenance', createCrudRoutes('maintenance_records', 'maintenance_id'));
app.use('/api/inspections', createCrudRoutes('inspections', 'inspection_id'));
app.use('/api/faults', createCrudRoutes('fault_reports', 'fault_id'));
app.use('/api/work-orders', createCrudRoutes('work_orders', 'workorder_id'));

app.get('/', (req, res) => {
    res.send('Electrical Asset Management API (MySQL) is running...');
});

app.listen(PORT, () => {
    console.log('Server is running on http://localhost:' + PORT);
});
