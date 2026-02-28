const jwt = require("jsonwebtoken");

const SECRET = "supersecretkey";

function generateToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role },
    SECRET,
    { expiresIn: "1h" }
  );
}

module.exports = { generateToken, SECRET };