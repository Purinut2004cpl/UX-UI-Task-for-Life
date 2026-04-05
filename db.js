const { Pool } = require('pg');

const pool = new Pool({
  user: 'postgres',        // ชื่อ user ตอนติดตั้ง
  host: 'localhost',
  database: 'task_for_life', // ชื่อ database ที่คุณสร้าง
  password: 'password',  // 🔥 ใส่รหัสที่คุณตั้งตอน install
  port: 5432,
});

module.exports = pool;