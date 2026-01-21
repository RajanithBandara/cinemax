const request = require('supertest');

jest.mock('../../services/hall.service', () => ({
  createHall: jest.fn(),
  getHallById: jest.fn(),
  listHalls: jest.fn(),
  updateHall: jest.fn(),
  deleteHall: jest.fn(),
  setAvailability: jest.fn(),
  addBlock: jest.fn(),
  removeBlock: jest.fn(),
}));

jest.mock('../../models/hall.model', () => ({
  find: jest.fn(),
}));

const app = require('../../app');
const hallService = require('../../services/hall.service');
const HallModel = require('../../models/hall.model');

describe('hall-management-service routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('GET /health returns ok', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  test('POST /api/halls creates a hall and generates seats from layout', async () => {
    hallService.createHall.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      hallId: '507f1f77bcf86cd799439011',
      hallNumber: 1,
      hallName: 'Hall A',
      screenType: 'STANDARD',
      audioSystem: 'STANDARD',
      capacity: 4,
      seatLayout: {
        rows: 2,
        cols: 2,
        seats: [
          { row: 1, col: 1, label: 'A1', category: 'REGULAR', isAccessible: false },
          { row: 1, col: 2, label: 'A2', category: 'REGULAR', isAccessible: false },
          { row: 2, col: 1, label: 'B1', category: 'REGULAR', isAccessible: false },
          { row: 2, col: 2, label: 'B2', category: 'REGULAR', isAccessible: false },
        ],
      },
      isAvailable: true,
      operationalStatus: 'OPERATIONAL',
      blocks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const res = await request(app)
      .post('/api/halls')
      .send({
        hallNumber: 1,
        hallName: 'Hall A',
        seatLayout: { rows: 2, cols: 2 },
      });

    expect(res.status).toBe(201);
    expect(res.body.hallName).toBe('Hall A');
    expect(res.body.seatLayout.rows).toBe(2);
    expect(res.body.seatLayout.seats).toHaveLength(4);

    // Ensure controller passed a generated seatLayout into service
    expect(hallService.createHall).toHaveBeenCalledTimes(1);
    const payload = hallService.createHall.mock.calls[0][0];
    expect(payload.seatLayout.rows).toBe(2);
    expect(payload.seatLayout.cols).toBe(2);
    expect(Array.isArray(payload.seatLayout.seats)).toBe(true);
    expect(payload.seatLayout.seats.length).toBe(4);
  });

  test('POST /api/halls validation error (missing hallName) => 400', async () => {
    const res = await request(app)
      .post('/api/halls')
      .send({
        hallNumber: 1,
        seatLayout: { rows: 2, cols: 2 },
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation error');
    expect(hallService.createHall).not.toHaveBeenCalled();
  });

  test('GET /api/halls returns list', async () => {
    hallService.listHalls.mockResolvedValue({
      items: [
        {
          _id: '507f1f77bcf86cd799439011',
          hallId: '507f1f77bcf86cd799439011',
          hallNumber: 1,
          hallName: 'Hall A',
          screenType: 'STANDARD',
          audioSystem: 'STANDARD',
          capacity: 4,
          seatLayout: { rows: 2, cols: 2, seats: [] },
          isAvailable: true,
          operationalStatus: 'OPERATIONAL',
          blocks: [],
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
      totalPages: 1,
    });

    const res = await request(app).get('/api/halls?page=1&limit=10');

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.total).toBe(1);
    expect(hallService.listHalls).toHaveBeenCalledTimes(1);
  });

  test('GET /api/halls/:id not found => 404', async () => {
    hallService.getHallById.mockRejectedValue({ statusCode: 404, message: 'Hall not found' });

    const res = await request(app).get('/api/halls/507f1f77bcf86cd799439011');

    expect(res.status).toBe(404);
    expect(res.body.message).toBe('Hall not found');
  });

  test('PATCH /api/halls/:id/availability updates availability', async () => {
    hallService.setAvailability.mockResolvedValue({
      _id: '507f1f77bcf86cd799439011',
      hallId: '507f1f77bcf86cd799439011',
      hallNumber: 1,
      hallName: 'Hall A',
      screenType: 'STANDARD',
      audioSystem: 'STANDARD',
      capacity: 4,
      seatLayout: { rows: 2, cols: 2, seats: [] },
      isAvailable: false,
      operationalStatus: 'CLOSED',
      blocks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const res = await request(app)
      .patch('/api/halls/507f1f77bcf86cd799439011/availability')
      .send({ isAvailable: false, operationalStatus: 'CLOSED' });

    expect(res.status).toBe(200);
    expect(res.body.isAvailable).toBe(false);
    expect(res.body.operationalStatus).toBe('CLOSED');
    expect(hallService.setAvailability).toHaveBeenCalledTimes(1);
  });

  test('POST /api/halls/:id/blocks validation error (endAt <= startAt) => 400', async () => {
    const res = await request(app)
      .post('/api/halls/507f1f77bcf86cd799439011/blocks')
      .send({
        type: 'MAINTENANCE',
        startAt: '2026-01-01T10:00:00.000Z',
        endAt: '2026-01-01T10:00:00.000Z',
      });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation error');
    expect(hallService.addBlock).not.toHaveBeenCalled();
  });

  test('GET /api/communicate/hallcodes returns hall names', async () => {
    HallModel.find.mockReturnValue({
      lean: () => Promise.resolve([
        { hallId: 'h1', hallName: 'Hall A' },
        { hallId: 'h2', hallName: 'Hall B' },
      ]),
    });

    const res = await request(app).get('/api/communicate/hallcodes');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toEqual(['Hall A', 'Hall B']);
    expect(res.body.count).toBe(2);
  });
});
