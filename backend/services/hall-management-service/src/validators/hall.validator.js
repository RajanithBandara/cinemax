const Joi = require("joi");

const objectIdLike = Joi.string().pattern(/^[0-9a-fA-F]{24}$/);

const seatSchema = Joi.object({
  row: Joi.number().integer().min(1).required(),
  col: Joi.number().integer().min(1).required(),
  label: Joi.string().min(1).required(),
  category: Joi.string().valid("REGULAR", "PREMIUM", "VIP").required(),
  isAccessible: Joi.boolean().default(false)
});

const categoryRuleSchema = Joi.object({
  category: Joi.string().valid("REGULAR", "PREMIUM", "VIP").required(),
  rowFrom: Joi.number().integer().min(1).required(),
  rowTo: Joi.number().integer().min(1).required(),
  colFrom: Joi.number().integer().min(1).required(),
  colTo: Joi.number().integer().min(1).required()
});

const seatLayoutSchema = Joi.object({
  rows: Joi.number().integer().min(1).required(),
  cols: Joi.number().integer().min(1).required(),
  seats: Joi.array().items(seatSchema).default([]),
  defaultCategory: Joi.string().valid("REGULAR", "PREMIUM", "VIP").default("REGULAR"),
  categoryRules: Joi.array().items(categoryRuleSchema).default([]),
  accessibleSeats: Joi.array().items(Joi.string()).default([])
});

const createHallSchema = Joi.object({
  hallId: objectIdLike.optional(),

  hallNumber: Joi.number().integer().min(1).required(),
  hallName: Joi.string().min(1).required(),

  screenType: Joi.string().valid("STANDARD", "IMAX", "DOLBY", "THREE_D", "FOUR_D").default("STANDARD"),
  audioSystem: Joi.string().valid("STANDARD", "DOLBY_ATMOS", "DTS_X").default("STANDARD"),

  capacity: Joi.number().integer().min(1).optional(),
  seatLayout: seatLayoutSchema.required(),

  isAvailable: Joi.boolean().default(true),
  operationalStatus: Joi.string()
    .valid("OPERATIONAL", "UNDER_MAINTENANCE", "CLOSED")
    .default("OPERATIONAL")
});

const updateHallSchema = Joi.object({
  hallNumber: Joi.number().integer().min(1),
  hallName: Joi.string().min(1),
  screenType: Joi.string().valid("STANDARD", "IMAX", "DOLBY", "THREE_D", "FOUR_D"),
  audioSystem: Joi.string().valid("STANDARD", "DOLBY_ATMOS", "DTS_X"),
  capacity: Joi.number().integer().min(1),
  seatLayout: seatLayoutSchema,
  isAvailable: Joi.boolean(),
  operationalStatus: Joi.string().valid("OPERATIONAL", "UNDER_MAINTENANCE", "CLOSED")
}).min(1);

const listQuerySchema = Joi.object({
  hallId: objectIdLike,
  isAvailable: Joi.boolean(),
  operationalStatus: Joi.string().valid("OPERATIONAL", "UNDER_MAINTENANCE", "CLOSED"),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10)
});

const blockSchema = Joi.object({
  type: Joi.string().valid("MAINTENANCE", "PRIVATE_EVENT", "OTHER").required(),
  reason: Joi.string().allow("").default(""),
  startAt: Joi.date().iso().required(),
  endAt: Joi.date().iso().required()
}).custom((value, helpers) => {
  const start = new Date(value.startAt).getTime();
  const end = new Date(value.endAt).getTime();
  if (end <= start) return helpers.error("any.invalid");
  return value;
}, "start/end validation");

function validate(schema) {
  return (req, res, next) => {
    const options = { abortEarly: false, stripUnknown: true };

    // choose where to validate
    const data =
      schema === listQuerySchema ? req.query : req.body;

    const { error, value } = schema.validate(data, options);

    if (error) {
      return res.status(400).json({
        message: "Validation error",
        details: error.details.map((d) => d.message)
      });
    }

    // put back sanitized data
    if (schema === listQuerySchema) req.query = value;
    else req.body = value;

    next();
  };
}

module.exports = {
  validate,
  createHallSchema,
  updateHallSchema,
  listQuerySchema,
  blockSchema
};
