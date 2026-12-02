
const express = require('express');
const authRoutes = require('./authRoutes');
const pageRoutes = require('./pageRoutes');
const apiRoutes = require('./apiRoutes');
const { sudahLogin } = require('../middlewares/auth');

const router = express.Router();

// API
router.use('/api', apiRoutes);

// Semua endpoint API yang tidak ditemukan
router.use('/api', (req, res) => {
    res.status(404).json({
        status: 'error',
        pesan: 'Endpoint tidak ditemukan'
    });
});

// Halaman login dan daftar
router.use('/', authRoutes);

// Halaman utama yang membutuhkan login
router.use('/', sudahLogin, pageRoutes);

module.exports = router;
