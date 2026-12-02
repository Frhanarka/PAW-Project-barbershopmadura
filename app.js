require('dotenv').config();

const path = require('path');
const express = require('express');
const session = require('express-session');
const config = require('./config');
const sequelize = require('./config/database');

const logger = require('./middlewares/logger');
const notFound = require('./middlewares/notFound');
const routes = require('./routes');
const format = require('./utils/format');

// Semua model harus di-load sebelum sequelize.sync()
const { Produk } = require('./models/produkModel');
require('./models/antreanModel');
require('./models/penjualanModel');
require('./models/reservasiModel');
require('./models/ratingModel');
const modelRambut = require('./models/modelrambutModel');
const userModel = require('./models/userModel');

const app = express();

// View engine EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Fungsi format tersedia di semua view
app.locals.fmt = format;
app.locals.namaToko = config.namaToko;

// Middleware
app.use(logger);
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Sesi login
app.use(session({
  secret: process.env.SESSION_SECRET || 'ganti-secret-ini',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 1000 * 60 * 60 * 8 } // 8 jam
}));

// Data pengguna yang sedang login tersedia di semua view sebagai "user"
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  next();
});

// Routes
app.use('/', routes);
app.use(notFound);

// Error handler (menangkap error dari handler async yang diteruskan lewat next)
app.use((err, req, res, next) => {
  console.error('Terjadi kesalahan:', err);

  if (req.originalUrl.startsWith('/api/')) {
    return res.status(500).json({ status: 'galat', pesan: 'Terjadi kesalahan pada server.' });
  }

  res.status(500).send('Terjadi kesalahan pada server.');
});

// Data awal produk
const produkAwal = [
  { nama: 'Potong Rambut Dewasa', kategori: 'Layanan', harga: 25000, deskripsi: 'Potong rapi sesuai model pilihan.' },
  { nama: 'Potong Rambut Anak', kategori: 'Layanan', harga: 20000, deskripsi: 'Untuk anak di bawah 12 tahun.' },
  { nama: 'Cukur Jenggot & Kumis', kategori: 'Layanan', harga: 10000, deskripsi: 'Cukur bersih dengan handuk hangat.' },
  { nama: 'Keramas & Pijat Kepala', kategori: 'Layanan', harga: 15000, deskripsi: 'Segar setelah potong.' },
  { nama: 'Semir Rambut', kategori: 'Layanan', harga: 50000, deskripsi: 'Warna hitam atau coklat tua.' },
  { nama: 'Pomade Water Based', kategori: 'Produk', harga: 35000, deskripsi: 'Hold sedang, mudah dibilas.' }
];

// Koneksi database dan menjalankan server
async function startServer() {
  try {
    // 1. Menguji koneksi database
    await sequelize.authenticate();
    console.log('Koneksi PostgreSQL berhasil!');

    // 2. Membuat tabel jika belum tersedia
    await sequelize.sync({ alter: false });
    console.log('Struktur tabel berhasil disiapkan!');

    // 3. Memasukkan data awal jika tabel masih kosong
    if ((await Produk.count()) === 0) {
      await Produk.bulkCreate(produkAwal);
      console.log('Data awal produk berhasil dimasukkan!');
    }

    if (await modelRambut.isiDataAwal()) {
      console.log('Data awal model rambut berhasil dimasukkan!');
    }

    // 4. Memastikan akun admin ada
    await userModel.pastikanAdmin();

    // 5. Menjalankan server setelah database siap
    app.listen(config.port, () => {
      console.log(`${config.namaToko} berjalan di http://localhost:${config.port}`);
    });
  } catch (error) {
    console.error('Gagal menjalankan server:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  startServer();
}

module.exports = app;