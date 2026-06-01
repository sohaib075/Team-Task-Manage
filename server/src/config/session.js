const session = require('express-session');

/**
 * Build session configuration.
 * Uses connect-pg-simple in production, MemoryStore in development.
 */
function createSessionConfig() {
  const isProduction = process.env.NODE_ENV === 'production';

  const sessionConfig = {
    secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: isProduction,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
    },
  };

  if (isProduction) {
    // Use PostgreSQL session store in production
    const pgSession = require('connect-pg-simple')(session);
    const { pool } = require('./db');

    sessionConfig.store = new pgSession({
      pool,
      tableName: 'session',
      createTableIfMissing: true,
    });

    console.log('📦 Session store: PostgreSQL');
  } else {
    // Memory store for development (default)
    console.log('📦 Session store: Memory (development)');
  }

  return session(sessionConfig);
}

module.exports = { createSessionConfig };
