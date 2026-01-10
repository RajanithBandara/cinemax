const express = require("express");
const router = express.Router();

const hallController = require("../controllers/hall.controller");
const {
  validate,
  createHallSchema,
  updateHallSchema,
  listQuerySchema,
  blockSchema
} = require("../validators/hall.validator");

// Create hall
router.post("/", validate(createHallSchema), hallController.createHall);

// List halls (filters + pagination)
router.get("/", validate(listQuerySchema), hallController.listHalls);

// Get hall by id
router.get("/:id", hallController.getHall);

// Update hall config/layout/capacity etc.
router.put("/:id", validate(updateHallSchema), hallController.updateHall);

// Delete hall
router.delete("/:id", hallController.deleteHall);

// Availability + operational status
router.patch("/:id/availability", hallController.setAvailability);

// Block hall (maintenance/private event)
router.post("/:id/blocks", validate(blockSchema), hallController.addBlock);

// Remove a block by index (simple approach)
router.delete("/:id/blocks/:index", hallController.removeBlock);

module.exports = router;
