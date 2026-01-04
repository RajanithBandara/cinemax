const hallService = require("../services/hall.service");
const { toHallResponse } = require("../dtos/hall.dto");

async function createHall(req, res, next) {
  try {
    const hall = await hallService.createHall(req.body);
    res.status(201).json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

async function getHall(req, res, next) {
  try {
    const hall = await hallService.getHallById(req.params.id);
    res.json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

async function listHalls(req, res, next) {
  try {
    const result = await hallService.listHalls(req.query);
    res.json({
      ...result,
      items: result.items.map(toHallResponse)
    });
  } catch (err) {
    next(err);
  }
}

async function updateHall(req, res, next) {
  try {
    const hall = await hallService.updateHall(req.params.id, req.body);
    res.json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

async function deleteHall(req, res, next) {
  try {
    const hall = await hallService.deleteHall(req.params.id);
    res.json({ message: "Hall deleted", hall: toHallResponse(hall) });
  } catch (err) {
    next(err);
  }
}

async function setAvailability(req, res, next) {
  try {
    const hall = await hallService.setAvailability(req.params.id, req.body);
    res.json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

async function addBlock(req, res, next) {
  try {
    const hall = await hallService.addBlock(req.params.id, req.body);
    res.json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

async function removeBlock(req, res, next) {
  try {
    const index = Number(req.params.index);
    const hall = await hallService.removeBlock(req.params.id, index);
    res.json(toHallResponse(hall));
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createHall,
  getHall,
  listHalls,
  updateHall,
  deleteHall,
  setAvailability,
  addBlock,
  removeBlock
};
