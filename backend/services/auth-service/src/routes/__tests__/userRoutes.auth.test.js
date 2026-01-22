import request from 'supertest';
import express from 'express';
import { jest } from '@jest/globals';

// Mock controller functions so tests focus on routing + auth middleware wiring
jest.unstable_mockModule('../../controller/userController.js', () => ({
  RegisterUser: jest.fn((req, res) => res.status(201).json({ ok: true })),
  loginUser: jest.fn((req, res) => res.status(200).json({ token: 'test-token' })),

  AddCinemaManager: jest.fn((req, res) => res.status(201).json({ ok: true })),
  getCinemaManagers: jest.fn((req, res) => res.status(200).json([])),
  getAllUsers: jest.fn((req, res) => res.status(200).json([])),
  getBlockedUsers: jest.fn((req, res) => res.status(200).json([])),
  toggleBlockUser: jest.fn((req, res) => res.status(200).json({ blocked: true })),
  deleteUser: jest.fn((req, res) => res.status(204).send()),
  updatePreferredMovieCategories: jest.fn((req, res) => res.status(200).json({ preferredMovieCategories: [] })),
  changePassword: jest.fn((req, res) => res.status(200).json({ message: 'Password updated successfully' })),
  updateMyProfile: jest.fn((req, res) => res.status(200).json({ user: { id: 'u1' } })),
  userCount: jest.fn((req, res) => res.status(200).json({ count: 42 })),

  // Auth middlewares (default: reject unless header is "Bearer good")
  verifyToken: jest.fn((req, res, next) => {
    const auth = req.header('authorization');
    if (auth === 'Bearer good') return next();
    return res.status(401).json({ message: 'Unauthorized' });
  }),
  isAdmin: jest.fn((req, res, next) => {
    const admin = req.header('x-admin');
    if (admin === 'true') return next();
    return res.status(403).json({ message: 'Forbidden' });
  }),
}));

let userRouter;
let userController;

beforeAll(async () => {
  userRouter = (await import('../userRoutes.js')).default;
  userController = await import('../../controller/userController.js');
});

function makeApp() {
  const app = express();
  app.use(express.json());
  app.use('/users', userRouter);
  return app;
}

describe('Auth routes', () => {
  test('POST /users/register returns 201', async () => {
    const app = makeApp();
    const res = await request(app).post('/users/register').send({ email: 'a@b.com', password: 'pw' });
    expect(res.status).toBe(201);
    expect(userController.RegisterUser).toHaveBeenCalled();
  });

  test('POST /users/login returns 200 and token', async () => {
    const app = makeApp();
    const res = await request(app).post('/users/login').send({ email: 'a@b.com', password: 'pw' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    expect(userController.loginUser).toHaveBeenCalled();
  });
});

describe('Protected admin routes', () => {
  test('GET /users/all-users without token => 401', async () => {
    const app = makeApp();
    const res = await request(app).get('/users/all-users');
    expect(res.status).toBe(401);
  });

  test('GET /users/all-users with token but not admin => 403', async () => {
    const app = makeApp();
    const res = await request(app)
      .get('/users/all-users')
      .set('authorization', 'Bearer good');
    expect(res.status).toBe(403);
  });

  test('GET /users/all-users with token and admin => 200', async () => {
    const app = makeApp();
    const res = await request(app)
      .get('/users/all-users')
      .set('authorization', 'Bearer good')
      .set('x-admin', 'true');

    expect(res.status).toBe(200);
    expect(userController.verifyToken).toHaveBeenCalled();
    expect(userController.isAdmin).toHaveBeenCalled();
    expect(userController.getAllUsers).toHaveBeenCalled();
  });

  test('PUT /users/block/:id with auth+admin => 200', async () => {
    const app = makeApp();
    const res = await request(app)
      .put('/users/block/123')
      .set('authorization', 'Bearer good')
      .set('x-admin', 'true')
      .send({});

    expect(res.status).toBe(200);
    expect(userController.toggleBlockUser).toHaveBeenCalled();
  });

  test('DELETE /users/:id with auth+admin => 204', async () => {
    const app = makeApp();
    const res = await request(app)
      .delete('/users/123')
      .set('authorization', 'Bearer good')
      .set('x-admin', 'true');

    expect(res.status).toBe(204);
    expect(userController.deleteUser).toHaveBeenCalled();
  });
});