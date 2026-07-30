const { Client } = require('pg');
require('dotenv').config();

async function run() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
  
  try {
    await client.connect();
    console.log("Connected to database successfully!");
    
    // Check tables
    const tablesRes = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    console.log("Existing tables:", tablesRes.rows.map(r => r.table_name));
    
    // Check if pgvector is installed/enabled
    const extRes = await client.query(`
      SELECT extname FROM pg_extension WHERE extname = 'vector'
    `);
    console.log("pgvector enabled:", extRes.rows.length > 0 ? "YES" : "NO");
    
    if (extRes.rows.length === 0) {
      console.log("Attempting to enable pgvector...");
      try {
        await client.query("CREATE EXTENSION IF NOT EXISTS vector;");
        console.log("pgvector enabled successfully!");
      } catch (err) {
        console.error("Failed to enable pgvector:", err.message);
      }
    }
  } catch (err) {
    console.error("Database connection error:", err);
  } finally {
    await client.end();
  }
}

run();
