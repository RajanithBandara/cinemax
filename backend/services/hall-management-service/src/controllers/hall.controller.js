const hallService = require("../services/hall.service");
const { toHallResponse } = require("../dtos/hall.dto");

// --- helpers ---
function numToRowLabel(n) {
  // 1 -> A, 2 -> B ... 26 -> Z, 27 -> AA ...
  let label = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    label = String.fromCharCode(65 + rem) + label;
    n = Math.floor((n - 1) / 26);
  }
  return label;
}

function isInsideRule(row, col, rule) {
  return (
      row >= rule.rowFrom &&
      row <= rule.rowTo &&
      col >= rule.colFrom &&
      col <= rule.colTo
  );
}

function buildSeatsFromLayout(seatLayout) {
  const rows = Number(seatLayout.rows);
  const cols = Number(seatLayout.cols);

  if (!rows || !cols || rows < 1 || cols < 1) {
    throw new Error("seatLayout.rows and seatLayout.cols must be >= 1");
  }

  const rules = Array.isArray(seatLayout.categoryRules)
      ? seatLayout.categoryRules
      : [];

  const defaultCategory = seatLayout.defaultCategory || "REGULAR";

  const accessibleSet = new Set(
      (seatLayout.accessibleSeats || []).map((x) => String(x).toUpperCase())
  );

  const seats = [];

  for (let r = 1; r <= rows; r++) {
    const rowLabel = numToRowLabel(r); // A, B, C...
    for (let c = 1; c <= cols; c++) {
      const label = `${rowLabel}${c}`; // A1..A12

      // Decide category using the FIRST matching rule
      let category = defaultCategory;
      for (const rule of rules) {
        if (isInsideRule(r, c, rule)) {
          category = rule.category;
          break;
        }
      }

      seats.push({
        row: r,
        col: c,
        label,
        category,
        isAccessible: accessibleSet.has(label)
      });
    }
  }

  return {
    rows,
    cols,
    seats
  };
}

// --- controller ---
async function createHall(req, res, next) {
  try {
    const payload = { ...req.body };

    if (!payload.seatLayout || !payload.seatLayout.rows || !payload.seatLayout.cols) {
      throw new Error("seatLayout with rows and cols is required");
    }

    // Convert your config (categoryRules) into actual seats[]
    const generatedSeatLayout = buildSeatsFromLayout(payload.seatLayout);

    payload.seatLayout = generatedSeatLayout;
    payload.capacity = payload.capacity || generatedSeatLayout.seats.length;

    // Remove hallId from payload - let it be auto-generated
    delete payload.hallId;

    const hall = await hallService.createHall(payload);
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
    const payload = { ...req.body };

    // If seatLayout is being updated with rows/cols, regenerate seats
    if (payload.seatLayout && payload.seatLayout.rows && payload.seatLayout.cols) {
      const generatedSeatLayout = buildSeatsFromLayout(payload.seatLayout);
      payload.seatLayout = generatedSeatLayout;
      payload.capacity = payload.capacity || generatedSeatLayout.seats.length;
    }

    const hall = await hallService.updateHall(req.params.id, payload);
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
