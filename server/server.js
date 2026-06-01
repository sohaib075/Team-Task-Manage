require('dotenv').config();

const app = require('./src/app');
const { pool } = require('./src/config/db');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;

/**
 * Initialize the database schema if needed.
 */
async function initDatabase() {
  try {
    const schemaPath = path.join(__dirname, 'src', 'db', 'schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf-8');
    await pool.query(schema);
    console.log('✅ Database schema initialized.');
  } catch (err) {
    console.warn('⚠️  Database schema init skipped (may already exist or DB not connected):', err.message);
    console.warn('   The app will still start, but database operations may fail.');
  }
}

/**
 * Start the server.
 */
async function start() {
  await initDatabase();

  app.listen(PORT, () => {
    console.log('');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  🚀 Team Task Manager API');
    console.log(`  📡 http://localhost:${PORT}`);
    console.log(`  🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('');
  });
}

start();
