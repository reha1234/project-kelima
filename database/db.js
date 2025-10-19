const { Pool } = require("pg");
require("dotenv").config();

const pool = new Pool({
  user: process.env.DB_USER || "postgres",
  host: process.env.DB_HOST || "localhost",
  database: process.env.DB_NAME || "project_db",
  password: process.env.DB_PASSWORD || "password",
  port: process.env.DB_PORT || 5432,
});

// Fungsi untuk membuat tabel jika belum ada
const createTableIfNotExists = async () => {
  try {
    const query = `
            CREATE TABLE IF NOT EXISTS projects (
                id SERIAL PRIMARY KEY,
                nama VARCHAR(255) NOT NULL,
                deskripsi TEXT,
                tanggal DATE NOT NULL,
                gambar VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
    await pool.query(query);
    console.log("Tabel projects sudah siap!");
  } catch (error) {
    console.error("Error membuat tabel:", error);
  }
};

// Test connection dan buat tabel
pool.connect((err, client, release) => {
  if (err) {
    console.error("Error connecting to database:", err);
  } else {
    console.log("Connected to PostgreSQL database");
    createTableIfNotExists();
    release();
  }
});

module.exports = pool;
