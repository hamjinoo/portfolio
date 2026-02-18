const { Router } = require("express");
const { createToken, authMiddleware } = require("../middleware/auth");
const {
  createUser,
  getUserByEmail,
  getUserById,
  verifyPassword,
  sanitizeUser,
} = require("../store");

const router = Router();

// POST /api/auth/register
router.post("/register", (req, res) => {
  const { email, password, name } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: "Email, password, and name are required" });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: "Password must be at least 8 characters" });
  }

  const user = createUser(email, password, name);
  if (!user) {
    return res.status(409).json({ error: "Email already registered" });
  }

  const token = createToken({ id: user.id, email: user.email });

  res.status(201).json({
    message: "Account created successfully",
    user: sanitizeUser(user),
    token,
  });
});

// POST /api/auth/login
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = getUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const token = createToken({ id: user.id, email: user.email });

  res.json({
    message: "Login successful",
    user: sanitizeUser(user),
    token,
  });
});

// GET /api/auth/me
router.get("/me", authMiddleware, (req, res) => {
  const user = getUserById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ user: sanitizeUser(user) });
});

module.exports = router;
