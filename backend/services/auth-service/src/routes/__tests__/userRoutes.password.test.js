import request from 'supertest';
import express from 'express';
import { jest } from '@jest/globals';

jest.unstable_mockModule('../../controller/userController.js', () => ({
  verifyToken: jest.fn((req, res, next) => {
    const auth = req.header('authorization');
    if (auth === 'Bearer good') {
      req.user = { id: 'u1', role: 'user' };
      return next();
    }
    return res.status(401).json({ error: 'Unauthorized' });
  }),
  isAdmin: jest.fn((req, res, next) => next()),

  RegisterUser: jest.fn((req, res) => res.status(201).json({ ok: true })),
  loginUser: jest.fn((req, res) => res.status(200).json({ token: 'test-token' })),
  AddCinemaManager: jest.fn((req, res) => res.status(201).json({ ok: true })),
  getCinemaManagers: jest.fn((req, res) => res.status(200).json([])),
  getAllUsers: jest.fn((req, res) => res.status(200).json([])),
  getBlockedUsers: jest.fn((req, res) => res.status(200).json([])),
  toggleBlockUser: jest.fn((req, res) => res.status(200).json({ blocked: true })),
  deleteUser: jest.fn((req, res) => res.status(204).send()),
  updatePreferredMovieCategories: jest.fn((req, res) => res.status(200).json({ preferredMovieCategories: [] })),
  updateMyProfile: jest.fn((req, res) => res.status(200).json({ user: { id: 'u1' } })),
  userCount: jest.fn((req, res) => res.status(200).json({ count: 42 })),
  changePassword: jest.fn((req, res) => res.status(200).json({ message: 'Password updated successfully' })),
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

describe('Password change route', () => {
  test('PUT /users/change-password without token => 401', async () => {
    const app = makeApp();
    const res = await request(app).put('/users/change-password').send({});
    expect(res.status).toBe(401);
  });

  test('PUT /users/change-password with token => 200', async () => {
    const app = makeApp();
    const res = await request(app)
      .put('/users/change-password')
      .set('authorization', 'Bearer good')
      .send({ currentPassword: 'old', newPassword: 'newPass123' });

    expect(res.status).toBe(200);
    expect(userController.changePassword).toHaveBeenCalled();
  });
});
