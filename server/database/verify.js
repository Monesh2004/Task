const { pool } = require('../config/db');
require('dotenv').config();

async function verifyDatabase() {
  try {
    console.log('Verifying database setup...\n');

    // Check if database exists
    const dbCheck = await pool.query('SELECT current_database()');
    console.log(`✓ Connected to database: ${dbCheck.rows[0].current_database}`);

    // Check if users table exists
    const usersTable = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'users'
      );
    `);

    if (usersTable.rows[0].exists) {
      console.log('✓ Users table exists');
      const userCount = await pool.query('SELECT COUNT(*) FROM users');
      console.log(`  - Users count: ${userCount.rows[0].count}`);
    } else {
      console.log('✗ Users table does NOT exist');
      console.log('  Run: npm run init-db');
    }

    // Check if tasks table exists
    const tasksTable = await pool.query(`
      SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'tasks'
      );
    `);

    if (tasksTable.rows[0].exists) {
      console.log('✓ Tasks table exists');
      const taskCount = await pool.query('SELECT COUNT(*) FROM tasks');
      console.log(`  - Tasks count: ${taskCount.rows[0].count}`);
    } else {
      console.log('✗ Tasks table does NOT exist');
      console.log('  Run: npm run init-db');
    }

    console.log('\n✓ Database verification complete!');
    await pool.end();
    process.exit(0);
  } catch (error) {
    console.error('\n✗ Database verification failed:');
    console.error(`  Error: ${error.message}`);

    if (error.code === 'ECONNREFUSED') {
      console.error('\n  Possible issues:');
      console.error('  1. PostgreSQL is not running');
      console.error('  2. Wrong host/port in .env file');
    } else if (error.code === '28P01') {
      console.error('\n  Possible issues:');
      console.error('  1. Wrong database password');
      console.error('  2. Wrong database user');
    } else if (error.code === '3D000') {
      console.error('\n  Possible issues:');
      console.error('  1. Database "taskmanager" does not exist');
      console.error('  2. Run: npm run init-db');
    }

    await pool.end();
    process.exit(1);
  }
}

verifyDatabase();

