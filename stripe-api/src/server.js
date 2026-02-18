require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const authRoutes = require("./routes/auth");
const subscriptionRoutes = require("./routes/subscriptions");
const webhookRoutes = require("./routes/webhooks");

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors({ origin: process.env.ALLOWED_ORIGINS?.split(",") || "*" }));

// Rate limiting
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { error: "Too many requests, please try again later" },
  })
);

// Webhook route needs raw body (before express.json)
app.use("/api/webhooks", webhookRoutes);

// JSON parsing for all other routes
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/subscriptions", subscriptionRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    version: "1.0.0",
  });
});

// API documentation endpoint
app.get("/api", (req, res) => {
  res.json({
    name: "SaaS Subscription API",
    version: "1.0.0",
    endpoints: {
      auth: {
        "POST /api/auth/register": "Register a new user",
        "POST /api/auth/login": "Login and get JWT token",
        "GET /api/auth/me": "Get current user (requires auth)",
      },
      subscriptions: {
        "GET /api/subscriptions/plans": "List available subscription plans",
        "POST /api/subscriptions/checkout": "Create Stripe Checkout session",
        "GET /api/subscriptions/status": "Get subscription status (requires auth)",
        "POST /api/subscriptions/portal": "Create Stripe Customer Portal session",
        "POST /api/subscriptions/cancel": "Cancel subscription (requires auth)",
      },
      webhooks: {
        "POST /api/webhooks/stripe": "Stripe webhook endpoint",
      },
      health: {
        "GET /api/health": "Health check",
      },
    },
  });
});

// Error handler
app.use((err, req, res, _next) => {
  console.error("Unhandled error:", err.message);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
  });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`API docs: http://localhost:${PORT}/api`);
});
