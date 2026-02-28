const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("./db");
const { generateToken } = require("./auth");
const { authenticate, authorize } = require("./middleware");

const app = express();
app.use(express.json());

// Simple input validation
function validateInput(username, password) {
  return username && password && username.length > 3 && password.length > 5;
}

// Register user
app.post("/register", async (req, res) => {
  const { username, password, role } = req.body;

  if (!validateInput(username, password))
    return res.status(400).json({ message: "Invalid input" });

  const hashed = await bcrypt.hash(password, 10);

  db.run(
    "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
    [username, hashed, role || "user"],   // Parameterized query
    function (err) {
      if (err) return res.status(400).json({ message: "User exists" });
      res.json({ message: "User registered" });
    }
  );
});

// Login
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  db.get(
    "SELECT * FROM users WHERE username = ?",
    [username],  // SQL injection safe
    async (err, user) => {
      if (!user) return res.status(400).json({ message: "Invalid credentials" });

      const valid = await bcrypt.compare(password, user.password);
      if (!valid) return res.status(400).json({ message: "Invalid credentials" });

      const token = generateToken(user);
      res.json({ token });
    }
  );
});

// Protected route
app.get("/admin", authenticate, authorize("admin"), (req, res) => {
  res.json({ message: "Admin access granted" });
});

module.exports = app;

if (require.main === module) {
  app.listen(3000, () => console.log("SafeVault running on port 3000"));
}