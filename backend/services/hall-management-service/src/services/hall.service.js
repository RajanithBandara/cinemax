const Hall = require("../models/hall.model");

function overlap(aStart, aEnd, bStart, bEnd) {
  return aStart < bEnd && bStart < aEnd;
}

async function createHall(payload) {
  // Optional: auto-create seats if not provided
  if (!payload.seatLayout.seats || payload.seatLayout.seats.length === 0) {
    payload.seatLayout.seats = generateDefaultSeats(payload.seatLayout.rows, payload.seatLayout.cols);
  }

  // Auto-calculate capacity if not provided
  if (!payload.capacity || payload.capacity === 0) {
    payload.capacity = payload.seatLayout.seats.length;
  }

  // Ensure capacity matches seats length (common rule)
  if (payload.capacity !== payload.seatLayout.seats.length) {
    throw {
      statusCode: 400,
      message: "Capacity must equal number of seats in seatLayout.seats"
    };
  }

  const hall = await Hall.create(payload);
  return hall;
}

async function getHallById(id) {
  const hall = await Hall.findById(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };
  return hall;
}

async function listHalls(query) {
  const { hallId, isAvailable, operationalStatus, page, limit } = query;

  const filter = {};
  if (hallId) filter.hallId = hallId;
  if (typeof isAvailable === "boolean") filter.isAvailable = isAvailable;
  if (operationalStatus) filter.operationalStatus = operationalStatus;

  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Hall.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Hall.countDocuments(filter)
  ]);

  return {
    items,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  };
}

async function updateHall(id, payload) {
  // If seatLayout provided but seats empty, regenerate
  if (payload.seatLayout && (!payload.seatLayout.seats || payload.seatLayout.seats.length === 0)) {
    payload.seatLayout.seats = generateDefaultSeats(payload.seatLayout.rows, payload.seatLayout.cols);
  }

  // Auto-calculate capacity if seatLayout is provided
  if (payload.seatLayout && payload.seatLayout.seats && (!payload.capacity || payload.capacity === 0)) {
    payload.capacity = payload.seatLayout.seats.length;
  }

  const hall = await Hall.findById(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };

  // merge
  Object.assign(hall, payload);

  // Validate capacity-seat rule if either changed
  if (payload.capacity || payload.seatLayout) {
    const seatCount = hall.seatLayout?.seats?.length || 0;
    if (hall.capacity !== seatCount) {
      throw {
        statusCode: 400,
        message: "Capacity must equal number of seats in seatLayout.seats"
      };
    }
  }

  await hall.save();
  return hall;
}

async function deleteHall(id) {
  const hall = await Hall.findByIdAndDelete(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };
  return hall;
}

async function setAvailability(id, { isAvailable, operationalStatus }) {
  const hall = await Hall.findById(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };

  if (typeof isAvailable === "boolean") hall.isAvailable = isAvailable;
  if (operationalStatus) hall.operationalStatus = operationalStatus;

  await hall.save();
  return hall;
}

async function addBlock(id, block) {
  const hall = await Hall.findById(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };

  const startAt = new Date(block.startAt);
  const endAt = new Date(block.endAt);

  // check overlap with existing blocks
  for (const b of hall.blocks) {
    if (overlap(startAt, endAt, new Date(b.startAt), new Date(b.endAt))) {
      throw {
        statusCode: 400,
        message: "Block overlaps with an existing block"
      };
    }
  }

  hall.blocks.push({
    ...block,
    startAt,
    endAt
  });

  // if maintenance, you might want to auto status update
  if (block.type === "MAINTENANCE") {
    hall.operationalStatus = "UNDER_MAINTENANCE";
    hall.isAvailable = false;
  }

  await hall.save();
  return hall;
}

async function removeBlock(id, index) {
  const hall = await Hall.findById(id);
  if (!hall) throw { statusCode: 404, message: "Hall not found" };

  if (index < 0 || index >= hall.blocks.length) {
    throw { statusCode: 400, message: "Invalid block index" };
  }

  hall.blocks.splice(index, 1);

  // If no blocks remain, you can restore status (simple logic)
  if (hall.blocks.length === 0 && hall.operationalStatus === "UNDER_MAINTENANCE") {
    hall.operationalStatus = "OPERATIONAL";
    hall.isAvailable = true;
  }

  await hall.save();
  return hall;
}

// Generates a simple A1.. layout with REGULAR seats by default
function generateDefaultSeats(rows, cols) {
  const seats = [];
  for (let r = 1; r <= rows; r++) {
    const rowLetter = String.fromCharCode(64 + r); // 1->A, 2->B...
    for (let c = 1; c <= cols; c++) {
      seats.push({
        row: r,
        col: c,
        label: `${rowLetter}${c}`,
        category: "REGULAR",
        isAccessible: false
      });
    }
  }
  return seats;
}

module.exports = {
  createHall,
  getHallById,
  listHalls,
  updateHall,
  deleteHall,
  setAvailability,
  addBlock,
  removeBlock
};
