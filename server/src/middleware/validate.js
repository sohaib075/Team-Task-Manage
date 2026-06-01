/**
 * Generic Joi validation middleware factory.
 * Validates req.body against the provided Joi schema.
 *
 * @param {import('joi').ObjectSchema} schema - Joi schema to validate against
 * @returns {Function} Express middleware
 */
const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,      // Report all errors, not just the first
      stripUnknown: true,     // Remove unknown fields (sanitization)
      errors: { wrap: { label: '' } }, // Cleaner error messages
    });

    if (error) {
      const details = error.details.map((detail) => ({
        field: detail.path.join('.'),
        message: detail.message,
      }));

      return res.status(400).json({
        error: 'Validation failed.',
        details,
      });
    }

    // Replace body with sanitized/validated values
    req.body = value;
    next();
  };
};

module.exports = { validate };
