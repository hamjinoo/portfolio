const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY || "sk_test_placeholder");

const PLANS = [
  {
    id: "starter",
    name: "Starter",
    price: 2900, // cents
    currency: "usd",
    interval: "month",
    features: [
      "5 projects",
      "10GB storage",
      "Basic analytics",
      "Email support",
    ],
    stripePriceId: process.env.STRIPE_PRICE_STARTER || "price_starter",
  },
  {
    id: "pro",
    name: "Pro",
    price: 7900,
    currency: "usd",
    interval: "month",
    features: [
      "Unlimited projects",
      "100GB storage",
      "Advanced analytics",
      "Priority support",
      "Team collaboration",
      "Custom webhooks",
    ],
    stripePriceId: process.env.STRIPE_PRICE_PRO || "price_pro",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: 29900,
    currency: "usd",
    interval: "month",
    features: [
      "Everything in Pro",
      "Unlimited storage",
      "SSO & SAML",
      "Dedicated account manager",
      "Custom SLA",
      "On-premise deployment",
      "Audit logs",
    ],
    stripePriceId: process.env.STRIPE_PRICE_ENTERPRISE || "price_enterprise",
  },
];

module.exports = { stripe, PLANS };
