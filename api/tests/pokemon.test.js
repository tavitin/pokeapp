// Mock de Prisma ANTES de importar la app para interceptar el singleton
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    pokemon: {
      findMany: jest.fn().mockResolvedValue([
        {
          id: 1,
          name: 'bulbasaur',
          type1: 'grass',
          type2: 'poison',
          hp: 45,
          attack: 49,
          defense: 49,
          speed: 45,
          height: 7,
          weight: 69,
          imageUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/1.png',
        },
      ]),
      findUnique: jest.fn().mockResolvedValue(null),
      groupBy: jest.fn().mockResolvedValue([]),
    },
    $disconnect: jest.fn(),
  })),
}));

const request = require('supertest');
const app = require('../app');

describe('PokeStack API', () => {
  test('GET /health → 200 + { status: "ok" }', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  test('GET /api/pokemon → 200 + array en data', async () => {
    const res = await request(app).get('/api/pokemon');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.data)).toBe(true);
  });

  test('GET /api/pokemon/9999 → 404 pokémon no encontrado', async () => {
    const res = await request(app).get('/api/pokemon/9999');
    expect(res.status).toBe(404);
    expect(res.body.error).toBeDefined();
  });

  test('GET /api/pokemon/abc → 400 id inválido', async () => {
    const res = await request(app).get('/api/pokemon/abc');
    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });
});
