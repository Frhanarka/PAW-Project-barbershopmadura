const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama: { type: DataTypes.STRING(100), allowNull: false },
    email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(100), allowNull: false }, // hash bcrypt, bukan password asli
    role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'pelanggan' }
}, { tableName: 'users', timestamps: false });

const cariByEmail = async (email) => User.findOne({ where: { email } });

const buat = async ({ nama, email, password, role = 'pelanggan' }) =>
    User.create({ nama, email, password: await bcrypt.hash(password, 10), role });

const cekPassword = async (user, password) => bcrypt.compare(password, user.password);

// Membuat akun admin dari .env kalau belum ada
const pastikanAdmin = async () => {
    const email = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        console.warn('ADMIN_EMAIL / ADMIN_PASSWORD belum diisi di .env, akun admin tidak dibuat.');
        return;
    }

    const ada = await cariByEmail(email);

    if (ada) {
        if (ada.role !== 'admin') {
            ada.role = 'admin';
            await ada.save();
        }
        return;
    }

    await buat({ nama: process.env.ADMIN_NAMA || 'Admin', email, password, role: 'admin' });
    console.log(`Akun admin dibuat: ${email}`);
};

module.exports = { User, cariByEmail, buat, cekPassword, pastikanAdmin };