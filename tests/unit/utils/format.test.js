
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { rupiah, jam, tanggalISO, tanggalIndo } = require('../../../utils/format');

describe('Unit Testing - utils/format.js', () => {

  describe('Fungsi rupiah()', () => {
    it('Mengubah angka menjadi format Rupiah', () => {
      expect(rupiah(25000)).toBe('Rp 25.000');
    });

    it('Mengubah angka nol menjadi Rupiah', () => {
      expect(rupiah(0)).toBe('Rp 0');
    });
  });

  describe('Fungsi jam()', () => {
    it('Mengubah waktu menjadi format jam dan menit', () => {
      const date = new Date(2026, 0, 2, 9, 5);
      expect(jam(date)).toBe('09.05');
    });
  });

  describe('Fungsi tanggalISO()', () => {
    it('Mengubah tanggal menjadi format YYYY-MM-DD', () => {
      const date = new Date(2026, 0, 2);
      expect(tanggalISO(date)).toBe('2026-01-02');
    });
  });

  describe('Fungsi tanggalIndo()', () => {
    it('Mengubah tanggal menjadi format Indonesia', () => {
      expect(tanggalIndo('2026-12-02')).toBe('2 Des 2026');
    });
  });

});
