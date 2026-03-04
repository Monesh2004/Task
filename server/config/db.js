const { Pool } = require('pg');
require('dotenv').config();

const isProduction = process.env.NODE_ENV === 'production';
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString: connectionString || undefined,
  host: !connectionString ? (process.env.DB_HOST || 'localhost') : undefined,
  port: !connectionString ? (process.env.DB_PORT || 5432) : undefined,
  database: !connectionString ? (process.env.DB_NAME || 'taskmanager') : undefined,
  user: !connectionString ? (process.env.DB_USER || 'postgres') : undefined,
  password: !connectionString ? (process.env.DB_PASSWORD || '1234') : undefined,
  ssl: isProduction || connectionString ? { rejectUnauthorized: false } : false,
});

// Handle pool errors
pool.on('error', (err, client) => {
  console.error('Unexpected error on idle client', err);
  process.exit(-1);
});

// Test connection
pool.query('SELECT NOW()')
  .then(() => {
    console.log('Database connection pool established');
  })
  .catch((err) => {
    console.error('Database connection error:', err.message);
    console.error('Please ensure:');
    console.error('1. PostgreSQL is running');
    console.error('2. Database "taskmanager" exists (run: npm run init-db)');
    console.error('3. Database credentials are correct in .env file');
  });

module.exports = { pool };

