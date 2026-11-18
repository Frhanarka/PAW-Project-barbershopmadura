const tolak = (res, path, pesan) =>
    res.redirect(`${path}?pesan=${encodeURIComponent(pesan)}&tipe=galat`);

// Harus sudah login
const sudahLogin = (req, res, next) =>
    req.session.user ? next() : res.redirect('/login');

// Halaman login/daftar hanya untuk yang belum login
const tamu = (req, res, next) =>
    req.session.user ? res.redirect('/') : next();

const hanyaAdmin = (req, res, next) =>
    req.session.user.role === 'admin'
        ? next()
        : tolak(res, '/', 'Halaman atau aksi ini hanya untuk admin.');

const hanyaPelanggan = (req, res, next) =>
    req.session.user.role === 'pelanggan'
        ? next()
        : tolak(res, '/rating', 'Hanya pelanggan yang bisa memberi rating.');

// Pelanggan selalu memakai nama akunnya, tidak bisa mengetik nama orang lain
const pakaiNamaAkun = (req, res, next) => {
    if (req.session.user.role === 'pelanggan') req.body.nama = req.session.user.nama;
    next();
};

module.exports = { sudahLogin, tamu, hanyaAdmin, hanyaPelanggan, pakaiNamaAkun };