const jwt = require("jsonwebtoken");

const generateToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET || "development_jwt_secret", {
    expiresIn: "30d",
  });

module.exports = generateToken;
