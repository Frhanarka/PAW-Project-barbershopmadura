const userModel = require('../models/userModel');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const flash = (req) =>
    req.query.pesan
        ? { teks: req.query.pesan, tipe: req.query.tipe || 'sukses' }
        : null;

const aman = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

// GET /login
const formLogin = (req, res) =>
    res.render('login', { judul: 'Masuk', aktif: '', pesan: flash(req), email: '' });

// POST /login
const login = async (req, res, next) => {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    const gagal = (teks) =>
        res.status(401).render('login', { judul: 'Masuk', aktif: '', pesan: { teks, tipe: 'galat' }, email });

    if (!email || !password) return gagal('Email dan password wajib diisi.');

    const user = await userModel.cariByEmail(email);

    if (!user || !(await userModel.cekPassword(user, password))) {
        return gagal('Email atau password salah.');
    }

    // Sesi baru supaya sesi lama tidak bisa dipakai ulang
    req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.user = { id: user.id, nama: user.nama, email: user.email, role: user.role };
        req.session.save(() => res.redirect('/'));
    });
};

// GET /daftar
const formDaftar = (req, res) =>
    res.render('daftar', { judul: 'Daftar', aktif: '', pesan: flash(req), nama: '', email: '' });

// POST /daftar
const daftar = async (req, res) => {
    const nama = String(req.body.nama || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const konfirmasi = String(req.body.konfirmasi || '');

    const gagal = (teks) =>
        res.status(400).render('daftar', { judul: 'Daftar', aktif: '', pesan: { teks, tipe: 'galat' }, nama, email });

    if (nama.length < 2 || nama.length > 100) return gagal('Nama minimal 2 karakter.');
    if (!EMAIL_RE.test(email) || email.length > 150) return gagal('Format email tidak valid.');
    if (password.length < 6) return gagal('Password minimal 6 karakter.');
    if (password.length > 72) return gagal('Password maksimal 72 karakter.');
    if (password !== konfirmasi) return gagal('Konfirmasi password tidak sama.');
    if (await userModel.cariByEmail(email)) return gagal('Email sudah terdaftar.');

    await userModel.buat({ nama, email, password });

    res.redirect('/login?pesan=' + encodeURIComponent('Akun berhasil dibuat. Silakan masuk.') + '&tipe=sukses');
};

// POST /logout
const logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        res.redirect('/login');
    });
};

module.exports = {
    formLogin: aman(formLogin),
    login: aman(login),
    formDaftar: aman(formDaftar),
    daftar: aman(daftar),
    logout
};