const { Router } = require("express");
const { stripe, PLANS } = require("../config");
const { authMiddleware } = require("../middleware/auth");
const { getUserById, updateUser, sanitizeUser } = require("../store");

const router = Router();

// GET /api/subscriptions/plans
router.get("/plans", (req, res) => {
  const publicPlans = PLANS.map(({ stripePriceId, ...plan }) => ({
    ...plan,
    priceFormatted: `$${(plan.price / 100).toFixed(2)}`,
  }));
  res.json({ plans: publicPlans });
});

// POST /api/subscriptions/checkout
router.post("/checkout", authMiddleware, async (req, res) => {
  try {
    const { planId } = req.body;
    const plan = PLANS.find((p) => p.id === planId);

    if (!plan) {
      return res.status(400).json({ error: "Invalid plan ID" });
    }

    const user = getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Create or reuse Stripe customer
    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: user.name,
        metadata: { userId: user.id },
      });
      customerId = customer.id;
      updateUser(user.id, { stripeCustomerId: customerId });
    }

    // Create Checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: plan.stripePriceId,
          quantity: 1,
        },
      ],
      success_url: `${process.env.CLIENT_URL || "http://localhost:3000"}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.CLIENT_URL || "http://localhost:3000"}/pricing`,
      metadata: {
        userId: user.id,
        planId: plan.id,
      },
    });

    res.json({
      sessionId: session.id,
      url: session.url,
    });
  } catch (err) {
    console.error("Checkout error:", err.message);
    res.status(500).json({ error: "Failed to create checkout session" });
  }
});

// GET /api/subscriptions/status
router.get("/status", authMiddleware, async (req, res) => {
  try {
    const user = getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!user.subscriptionId) {
      return res.json({
        subscription: null,
        message: "No active subscription",
      });
    }

    const subscription = await stripe.subscriptions.retrieve(user.subscriptionId);

    res.json({
      subscription: {
        id: subscription.id,
        status: subscription.status,
        plan: user.plan,
        currentPeriodStart: new Date(subscription.current_period_start * 1000).toISOString(),
        currentPeriodEnd: new Date(subscription.current_period_end * 1000).toISOString(),
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
      },
    });
  } catch (err) {
    console.error("Status error:", err.message);
    // If Stripe call fails, return local data
    const user = getUserById(req.user.id);
    res.json({
      subscription: {
        status: user?.subscriptionStatus || "unknown",
        plan: user?.plan,
      },
    });
  }
});

// POST /api/subscriptions/portal
router.post("/portal", authMiddleware, async (req, res) => {
  try {
    const user = getUserById(req.user.id);
    if (!user?.stripeCustomerId) {
      return res.status(400).json({ error: "No billing account found" });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: user.stripeCustomerId,
      return_url: `${process.env.CLIENT_URL || "http://localhost:3000"}/dashboard`,
    });

    res.json({ url: session.url });
  } catch (err) {
    console.error("Portal error:", err.message);
    res.status(500).json({ error: "Failed to create portal session" });
  }
});

// POST /api/subscriptions/cancel
router.post("/cancel", authMiddleware, async (req, res) => {
  try {
    const user = getUserById(req.user.id);
    if (!user?.subscriptionId) {
      return res.status(400).json({ error: "No active subscription" });
    }

    const subscription = await stripe.subscriptions.update(user.subscriptionId, {
      cancel_at_period_end: true,
    });

    updateUser(user.id, { subscriptionStatus: "canceling" });

    res.json({
      message: "Subscription will be canceled at end of billing period",
      cancelAt: new Date(subscription.current_period_end * 1000).toISOString(),
    });
  } catch (err) {
    console.error("Cancel error:", err.message);
    res.status(500).json({ error: "Failed to cancel subscription" });
  }
});

module.exports = router;
