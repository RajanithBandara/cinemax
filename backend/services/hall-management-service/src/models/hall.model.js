const mongoose = require("mongoose");

const SeatSchema = new mongoose.Schema(
  {
    row: { type: Number, required: true, min: 1 },
    col: { type: Number, required: true, min: 1 },
    label: { type: String, required: true }, // e.g., "A1"
    category: {
      type: String,
      enum: ["REGULAR", "PREMIUM", "VIP"],
      required: true
    },
    isAccessible: { type: Boolean, default: false }
  },
  { _id: false }
);

const SeatLayoutSchema = new mongoose.Schema(
  {
    rows: { type: Number, required: true, min: 1 },
    cols: { type: Number, required: true, min: 1 },
    seats: { type: [SeatSchema], default: [] }
  },
  { _id: false }
);

const HallBlockSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ["MAINTENANCE", "PRIVATE_EVENT", "OTHER"],
      required: true
    },
    reason: { type: String, default: "" },
    startAt: { type: Date, required: true },
    endAt: { type: Date, required: true }
  },
  { _id: false }
);

const HallSchema = new mongoose.Schema(
  {
    hallId: { type: String, index: true },

    hallNumber: { type: Number, required: true, min: 1 },
    hallName: { type: String, required: true, trim: true },

    screenType: {
      type: String,
      enum: ["STANDARD", "IMAX", "DOLBY", "THREE_D", "FOUR_D"],
      default: "STANDARD"
    },
    audioSystem: {
      type: String,
      enum: ["STANDARD", "DOLBY_ATMOS", "DTS_X"],
      default: "STANDARD"
    },

    capacity: { type: Number, required: true, min: 1 },
    seatLayout: { type: SeatLayoutSchema, required: true },

    // Availability / status
    isAvailable: { type: Boolean, default: true },
    operationalStatus: {
      type: String,
      enum: ["OPERATIONAL", "UNDER_MAINTENANCE", "CLOSED"],
      default: "OPERATIONAL"
    },

    blocks: { type: [HallBlockSchema], default: [] }
  },
  { timestamps: true }
);

HallSchema.index({ hallId: 1, hallNumber: 1 }, { unique: true });

// Pre-save hook to auto-generate hallId from _id if not provided
HallSchema.pre('save', function(next) {
  if (!this.hallId) {
    this.hallId = this._id.toString();
  }
  next();
});

module.exports = mongoose.model("Hall", HallSchema);
