const express = require('express');
const page = require('../controllers/pageController');
const rate = require('../controllers/ratingController');
const model = require('../controllers/modelController');
const { hanyaAdmin, hanyaPelanggan, pakaiNamaAkun } = require('../middlewares/auth');

const router = express.Router();

router.get('/', page.beranda);

router.get('/antrean', page.antrean);
router.post('/antrean', pakaiNamaAkun, page.ambilAntrean);
router.post('/antrean/:id/status', hanyaAdmin, page.ubahStatusAntrean);
router.post('/antrean/:id/hapus', hanyaAdmin, page.hapusAntrean);

router.get('/penjualan', hanyaAdmin, page.penjualan);
router.post('/penjualan/:id/hapus', hanyaAdmin, page.hapusPenjualan);

router.get('/reservasi', page.reservasi);
router.post('/reservasi', pakaiNamaAkun, page.buatReservasi);
router.post('/reservasi/:id/checkin', hanyaAdmin, page.checkinReservasi);
router.post('/reservasi/:id/hapus', hanyaAdmin, page.hapusReservasi);

// Rating: semua boleh melihat, hanya pelanggan yang boleh memberi, tidak ada edit/hapus
router.get('/rating', rate.rating);
router.post('/rating', hanyaPelanggan, rate.beriRating);

router.get('/model', model.daftar);

module.exports = router;