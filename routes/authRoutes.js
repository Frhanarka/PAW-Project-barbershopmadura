const express = require('express');
const auth = require('../controllers/authcontroller');
const { tamu } = require('../middlewares/auth');

const router = express.Router();

router.get('/login', tamu, auth.formLogin);
router.post('/login', tamu, auth.login);
router.get('/daftar', tamu, auth.formDaftar);
router.post('/daftar', tamu, auth.daftar);
router.post('/logout', auth.logout);

module.exports = router;