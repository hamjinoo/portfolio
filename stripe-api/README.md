# Stripe SaaS Subscription API

A complete SaaS subscription management API built with Node.js, Express, and Stripe.

## Features

- User registration & authentication (JWT)
- Three subscription tiers (Starter, Pro, Enterprise)
- Stripe Checkout integration
- Webhook handling for subscription lifecycle events
- Customer portal for self-service billing management
- Subscription cancellation (end of period)
- Rate limiting & security headers
- Health check endpoint

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express 5
- **Payments**: Stripe API (test mode)
- **Auth**: JWT tokens (custom lightweight implementation)
- **Security**: Helmet, CORS, rate limiting

## Quick Start

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env
# Edit .env with your Stripe test keys

# Start development server
npm run dev

# View API documentation
curl http://localhost:3000/api
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET | `/api/auth/me` | Get current user profile |

### Subscriptions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/subscriptions/plans` | List available plans |
| POST | `/api/subscriptions/checkout` | Create Stripe Checkout session |
| GET | `/api/subscriptions/status` | Get subscription status |
| POST | `/api/subscriptions/portal` | Create customer portal session |
| POST | `/api/subscriptions/cancel` | Cancel subscription |

### Webhooks

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/webhooks/stripe` | Stripe webhook receiver |

## Usage Examples

### Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"securepass123","name":"John Doe"}'
```

### Subscribe to a plan
```bash
curl -X POST http://localhost:3000/api/subscriptions/checkout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{"planId":"pro"}'
```

### Check subscription status
```bash
curl http://localhost:3000/api/subscriptions/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Webhook Events Handled

- `checkout.session.completed` — Activate subscription
- `customer.subscription.updated` — Update subscription status
- `customer.subscription.deleted` — Remove subscription
- `invoice.payment_failed` — Mark as past due

## Project Structure

```
stripe-api/
├── src/
│   ├── server.js              # Express app setup
│   ├── config.js              # Stripe client & plan definitions
│   ├── store.js               # In-memory user store
│   ├── middleware/
│   │   └── auth.js            # JWT auth middleware
│   └── routes/
│       ├── auth.js            # Registration & login
│       ├── subscriptions.js   # Plan management & Checkout
│       └── webhooks.js        # Stripe webhook handler
├── .env.example
├── package.json
└── README.md
```

## Subscription Flow

```
Register → Choose Plan → Stripe Checkout → Webhook → Active
                                                      ↓
                                    Cancel → End of Period → Deleted
```

## Security Notes

- JWT tokens expire after 7 days
- Passwords hashed with scrypt + random salt
- Stripe webhook signature verification in production
- Rate limited to 100 requests per 15 minutes
- CORS and Helmet security headers enabled

## License

MIT
