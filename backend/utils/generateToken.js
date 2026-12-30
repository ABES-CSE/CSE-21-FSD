const jwt = require('jsonwebtoken');
const env = require('../config/env');

/**
 * Generates a signed JWT access token for an authenticated user.
 * @param {string} userId
 * @returns {string}
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
};

module.exports = generateToken;
