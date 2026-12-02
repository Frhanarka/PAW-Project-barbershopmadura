
import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../../app';

describe('Integration Testing - API', () => {

  it('GET /api/status harus mengembalikan HTTP 200', async () => {
    const response = await request(app).get('/api/status');

    expect(response.status).toBe(200);
    expect(response.body.status).toBe('ok');
  });

  it('GET /api/produk harus mengembalikan HTTP 200', async () => {
    const response = await request(app).get('/api/produk');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET endpoint yang tidak tersedia harus mengembalikan HTTP 404', async () => {
    const response = await request(app).get('/api/tidak-ada');

    expect(response.status).toBe(404);
  });

});
