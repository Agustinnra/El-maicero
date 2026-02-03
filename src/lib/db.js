import { Pool } from 'pg';

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: 5432,
  ssl: { rejectUnauthorized: false },
  max: 10,
});

export async function query(text, params) {
  const client = await pool.connect();
  try {
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

export async function wlQuery(text, params) {
  const client = await pool.connect();
  try {
    await client.query("SET search_path TO whitelabel, public");
    const result = await client.query(text, params);
    return result;
  } finally {
    client.release();
  }
}

export default pool;
