const { Router } = require("express");
const express = require("express");
const { stripe, PLANS } = require("../config");
const { getUserByStripeCustomerId, updateUser } = require("../store");

const router = Router();

// Stripe sends raw body — must use express.raw before express.json
router.post(
  "/stripe",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
      if (webhookSecret && sig) {
        event = stripe.webhooks.constructEvent(req.body, sig, webhookSecret);
      } else {
        // Development: accept unverified events
        event = JSON.parse(req.body.toString());
        console.warn("Webhook signature verification skipped (dev mode)");
      }
    } catch (err) {
      console.error("Webhook signature verification failed:", err.message);
      return res.status(400).json({ error: "Invalid signature" });
    }

    try {
      switch (event.type) {
        case "checkout.session.completed": {
          const session = event.data.object;
          const user = getUserByStripeCustomerId(session.customer);
          if (user) {
            const planId = session.metadata?.planId;
            updateUser(user.id, {
              subscriptionId: session.subscription,
              subscriptionStatus: "active",
              plan: planId || "unknown",
            });
            console.log(`Subscription activated for ${user.email} (${planId})`);
          }
          break;
        }

        case "customer.subscription.updated": {
          const subscription = event.data.object;
          const user = getUserByStripeCustomerId(subscription.customer);
          if (user) {
            const status = subscription.cancel_at_period_end
              ? "canceling"
              : subscription.status;
            updateUser(user.id, { subscriptionStatus: status });
            console.log(`Subscription updated for ${user.email}: ${status}`);
          }
          break;
        }

        case "customer.subscription.deleted": {
          const subscription = event.data.object;
          const user = getUserByStripeCustomerId(subscription.customer);
          if (user) {
            updateUser(user.id, {
              subscriptionId: null,
              subscriptionStatus: null,
              plan: null,
            });
            console.log(`Subscription canceled for ${user.email}`);
          }
          break;
        }

        case "invoice.payment_failed": {
          const invoice = event.data.object;
          const user = getUserByStripeCustomerId(invoice.customer);
          if (user) {
            updateUser(user.id, { subscriptionStatus: "past_due" });
            console.log(`Payment failed for ${user.email}`);
          }
          break;
        }

        default:
          console.log(`Unhandled event type: ${event.type}`);
      }
    } catch (err) {
      console.error(`Webhook handler error for ${event.type}:`, err.message);
    }

    res.json({ received: true });
  }
);

module.exports = router;
