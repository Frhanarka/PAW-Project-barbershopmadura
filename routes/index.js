const express = require('express');
const authRoutes = require('./authRoutes');
const pageRoutes = require('./pageRoutes');
const apiRoutes = require('./apiRoutes');
const { sudahLogin } = require('../middlewares/auth');

const router = express.Router();

router.use('/api', apiRoutes);
router.use('/', authRoutes);              // login, daftar, logout (tanpa login)
router.use('/', sudahLogin, pageRoutes);  // semua halaman lain wajib login

module.exports = router;