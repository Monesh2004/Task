const { Pool } = require('pg');
require('dotenv').config();

async function initDatabase() {
  try {
    let taskPool;

    if (process.env.DATABASE_URL) {
      // Production/Render: Connect directly using connection string
      console.log('Using DATABASE_URL for connection...');
      taskPool = new Pool({
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      });
    } else {
      // Local: Create database if it doesn't exist
      const pool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: 'postgres',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '1234',
      });

      const dbName = process.env.DB_NAME || 'taskmanager';

      console.log('Checking if database exists...');
      const dbCheck = await pool.query(
        `SELECT 1 FROM pg_database WHERE datname = $1`,
        [dbName]
      );

      if (dbCheck.rows.length === 0) {
        console.log(`Creating database ${dbName}...`);
        await pool.query(`CREATE DATABASE ${dbName}`);
        console.log(`Database ${dbName} created successfully!`);
      } else {
        console.log(`Database ${dbName} already exists.`);
      }

      await pool.end();

      // Connect to the taskmanager database
      taskPool = new Pool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 5432,
        database: dbName,
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || '1234',
      });
    }

    console.log('Creating tables...');

    // Create users table
    await taskPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create tasks table
    await taskPool.query(`
      CREATE TABLE IF NOT EXISTS tasks (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        deadline TIMESTAMP NOT NULL,
        status VARCHAR(20) DEFAULT 'todo' CHECK (status IN ('todo', 'in-progress', 'completed')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes
    await taskPool.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_user_id ON tasks(user_id)
    `);

    await taskPool.query(`
      CREATE INDEX IF NOT EXISTS idx_tasks_deadline ON tasks(deadline)
    `);

    console.log('Tables created successfully!');
    console.log('Database initialization complete!');

    await taskPool.end();
    process.exit(0);
  } catch (error) {
    console.error('Error initializing database:', error);
    process.exit(1);
  }
}

initDatabase();

