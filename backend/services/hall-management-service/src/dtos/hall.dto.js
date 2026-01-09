// Convert DB document -> API response (hide internal fields if needed)
function toHallResponse(hallDoc) {
  const hall = hallDoc.toObject ? hallDoc.toObject() : hallDoc;

  return {
    id: hall._id,
    cinemaId: hall.cinemaId,
    hallNumber: hall.hallNumber,
    hallName: hall.hallName,
    screenType: hall.screenType,
    audioSystem: hall.audioSystem,
    capacity: hall.capacity,
    seatLayout: hall.seatLayout,
    isAvailable: hall.isAvailable,
    operationalStatus: hall.operationalStatus,
    blocks: hall.blocks,
    createdAt: hall.createdAt,
    updatedAt: hall.updatedAt
  };
}

module.exports = { toHallResponse };
