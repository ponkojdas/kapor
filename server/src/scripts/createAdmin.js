import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mysql from 'mysql2/promise';

const [name, email, password] = process.argv.slice(2);
if (!name || !email || !password) {
  console.error('Usage: npm run db:create-admin -- "Admin Name" admin@example.com StrongPassword');
  process.exit(1);
}
if (password.length < 10) {
  console.error('Admin password must contain at least 10 characters.');
  process.exit(1);
}

const connection = await mysql.createConnection({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

const passwordHash = await bcrypt.hash(password, 12);
await connection.execute(
  `INSERT INTO users (name, email, password_hash, role)
   VALUES (?, ?, ?, 'admin')
   ON DUPLICATE KEY UPDATE name = VALUES(name), password_hash = VALUES(password_hash), role = 'admin'`,
  [name, email.trim().toLowerCase(), passwordHash]
);
await connection.end();
console.log('Administrator account created or updated.');
