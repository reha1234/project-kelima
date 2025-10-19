const express = require("express");
const router = express.Router();
const pool = require("../database/db");
const multer = require("multer");
const path = require("path");

// Konfigurasi multer untuk upload gambar
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "public/uploads/");
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(
      null,
      file.fieldname + "-" + uniqueSuffix + path.extname(file.originalname)
    );
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 1000000 }, // 1MB
  fileFilter: function (req, file, cb) {
    checkFileType(file, cb);
  },
});

// Check file type
function checkFileType(file, cb) {
  const filetypes = /jpeg|jpg|png|gif/;
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error("Error: Hanya file gambar yang diizinkan!"));
  }
}

// Halaman utama
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM projects ORDER BY created_at DESC"
    );
    res.render("index", { projects: result.rows });
  } catch (error) {
    console.error(error);
    res.render("index", { projects: [], error: "Gagal memuat data projects" });
  }
});

// Halaman tambah project
router.get("/add", (req, res) => {
  res.render("add-project");
});

// Proses tambah project
router.post("/add", upload.single("gambar"), async (req, res) => {
  try {
    const { nama, deskripsi, tanggal } = req.body;
    const gambar = req.file ? "/uploads/" + req.file.filename : null;

    // Validasi input
    if (!nama || !deskripsi || !tanggal) {
      return res.render("add-project", {
        error: "Semua field wajib diisi!",
        formData: req.body,
      });
    }

    const query = `
            INSERT INTO projects (nama, deskripsi, tanggal, gambar) 
            VALUES ($1, $2, $3, $4) RETURNING *
        `;

    const values = [nama, deskripsi, tanggal, gambar];
    await pool.query(query, values);

    res.redirect("/");
  } catch (error) {
    console.error(error);
    res.render("add-project", {
      error: "Gagal menambahkan project: " + error.message,
      formData: req.body,
    });
  }
});

// Error handling untuk multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === "LIMIT_FILE_SIZE") {
      return res.render("add-project", {
        error: "File terlalu besar. Maksimal 1MB!",
        formData: req.body,
      });
    }
  }
  res.render("add-project", {
    error: error.message,
    formData: req.body,
  });
});

// Halaman daftar projects
router.get("/projects", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT * FROM projects ORDER BY created_at DESC"
    );
    res.render("projects", { projects: result.rows });
  } catch (error) {
    console.error(error);
    res.render("projects", {
      projects: [],
      error: "Gagal memuat data projects",
    });
  }
});

module.exports = router;
