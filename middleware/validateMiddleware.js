const mongoose = require('mongoose');

/**
 * Validate that a route parameter is a valid MongoDB ObjectId.
 * @param {string} paramName
 */
const validateObjectId = (paramName = 'id') => {
  return (req, res, next) => {
    const id = req.params[paramName];
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName} format`,
      });
    }
    next();
  };
};

/**
 * Validate that required fields are present and non-empty in req.body.
 * @param {string[]} fields
 */
const requireFields = (fields) => {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const value = req.body?.[field];
      return value === undefined || value === null || value === '';
    });

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Missing required fields: ${missing.join(', ')}`,
      });
    }

    next();
  };
};

module.exports = { validateObjectId, requireFields };
