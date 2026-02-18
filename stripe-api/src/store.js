const crypto = require("crypto");

// In-memory store (replace with database in production)
const users = new Map();

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const computed = crypto.scryptSync(password, salt, 64).toString("hex");
  return hash === computed;
}

function createUser(email, password, name) {
  if (users.has(email)) return null;
  const user = {
    id: crypto.randomUUID(),
    email,
    name,
    passwordHash: hashPassword(password),
    stripeCustomerId: null,
    subscriptionId: null,
    subscriptionStatus: null,
    plan: null,
    createdAt: new Date().toISOString(),
  };
  users.set(email, user);
  return user;
}

function getUserByEmail(email) {
  return users.get(email) || null;
}

function getUserById(id) {
  for (const user of users.values()) {
    if (user.id === id) return user;
  }
  return null;
}

function getUserByStripeCustomerId(customerId) {
  for (const user of users.values()) {
    if (user.stripeCustomerId === customerId) return user;
  }
  return null;
}

function updateUser(id, updates) {
  for (const [email, user] of users.entries()) {
    if (user.id === id) {
      const updated = { ...user, ...updates };
      users.set(email, updated);
      return updated;
    }
  }
  return null;
}

function sanitizeUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  getUserByStripeCustomerId,
  updateUser,
  verifyPassword,
  sanitizeUser,
};
