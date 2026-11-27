import 'dotenv/config';
import fs from 'node:fs/promises';
import mysql from 'mysql2/promise';

const schemaPath = new URL('../../sql/schema.sql', import.meta.url);
const sql = await fs.readFile(schemaPath, 'utf8');

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  multipleStatements: true,
});

await connection.query(sql);
await connection.end();
console.log('MySQL database and tables created successfully.');
