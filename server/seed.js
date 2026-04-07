const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'database.sqlite');

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
    console.log('Seeding database with sample data at:', dbPath);

    // Users
    db.run(`INSERT OR IGNORE INTO users (name, role, email) VALUES 
        ('John Doe', 'Technician', 'john@example.com'),
        ('Jane Smith', 'Admin', 'jane@example.com')`);

    // Locations
    db.run(`INSERT OR IGNORE INTO locations (building_name, floor, room) VALUES 
        ('Main Building', '1st Floor', 'Room 101'),
        ('Engineering Block', 'Basement', 'Generator Room'),
        ('Administration', '2nd Floor', 'Server Room')`);

    // Assets
    db.run(`INSERT OR IGNORE INTO electrical_assets (asset_name, asset_type, status, location_id) VALUES 
        ('Main Transformer T1', 'Transformer', 'Active', 1),
        ('Backup Generator G2', 'Generator', 'Maintenance', 2),
        ('Core Switch S1', 'Network Switch', 'Active', 3),
        ('AC Unit 04', 'Air Conditioning', 'Faulty', 1)`);

    console.log('Seeding complete.');
    db.close();
});
