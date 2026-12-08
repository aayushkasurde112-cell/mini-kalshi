# Mini Kalshi — Prediction Market Backend

A backend implementation of a simplified prediction market inspired by [Kalshi](https://kalshi.com/), built using TypeScript, Bun, Express.js and MongoDB.

Mini Kalshi allows users to create prediction markets, take opposing positions, manage virtual balances and receive payouts based on the final market resolution.

The project focuses on backend engineering concepts, including REST API design, authentication, database modeling, input validation, financial transaction tracking and business logic implementation.

---

## Table of Contents

- [Overview](#-overview)
- [How It Works](#-how-it-works)
- [Core Features](#-core-features)
- [Tech Stack](#-tech-stack)
- [System Architecture](#-system-architecture)
- [Database Design](#-database-design)
- [API Documentation](#-api-documentation)
- [Authentication](#-authentication)
- [Market and Betting Logic](#-market-and-betting-logic)
- [Payout Mechanism](#-payout-mechanism)
- [Getting Started](#-getting-started)
- [Testing](#-testing)
- [Project Limitations](#-project-limitations)

## 🎯 Overview

Mini Kalshi implements a simplified peer-to-peer prediction market system.

Users can create markets around hypothetical events by choosing a YES or NO outcome and locking an initial wager. Other users can participate by betting on the opposite outcome.

Once the market creator resolves the market, the application distributes payouts according to the outcome and the predefined 2x payout rule.

The application uses virtual balances rather than real money or an external payment gateway.

### How It Works

1. Users register and authenticate using their credentials.
2. Users add virtual funds to their wallets through the onramp endpoint.
3. A user creates a prediction market by specifying a question, an outcome (YES/NO), an initial wager and an expiry date.
4. Other users can participate by betting against the creator's chosen outcome.
5. The total amount accepted from opposing bettors cannot exceed the creator's initial wager.
6. The market creator resolves the market by declaring the final YES/NO outcome.
7. The backend calculates and distributes payouts to the winning participants.

## ✨ Core Features

### User Authentication

- User registration and signin.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API endpoints using authentication middleware.
- Input validation using Zod.

### Wallet Management

- Virtual wallet balances for users.
- Onramp functionality to add simulated funds.
- Automatic balance deductions when creating markets or placing bets.
- Wallet transaction history.
- Payout and refund tracking.

### Prediction Markets

- Create YES/NO prediction markets.
- Specify initial wager and expiry date.
- Browse available markets.
- Retrieve market details and associated creator information.
- Track market resolution status.

### Betting System

- Users can bet only against the market creator's selected outcome.
- Multiple bets are supported on the same market.
- Total opposing bets cannot exceed the creator's initial wager.
- Creators cannot bet against their own markets.
- Betting is restricted on expired or resolved markets.
- Insufficient wallet balances prevent participation.

### Market Resolution and Payouts

- Only the market creator can resolve their market.
- Markets can only be resolved once.
- Winning participants receive 2x their individual bet.
- Unmatched portions of the creator's wager are refunded when the creator loses.
- Wallet events record payouts and refunds.

## 🛠️ Tech Stack

| Technology              | Purpose                                   |
| ----------------------- | ----------------------------------------- |
| TypeScript              | Type-safe application development         |
| Bun                     | JavaScript runtime and package management |
| Node.js-compatible APIs | Backend runtime ecosystem                 |
| Express.js              | REST API framework                        |
| MongoDB                 | NoSQL database                            |
| Mongoose                | Database schemas and object modeling      |
| Zod                     | Runtime request validation                |
| bcrypt                  | Password hashing and verification         |
| JSON Web Tokens         | User authentication                       |
| Postman                 | API testing                               |

## 🏗️ System Architecture

The backend follows a modular architecture that separates routing, business logic, validation, database models and authentication.

### Architecture Overview

```text
                CLIENT (Postman)
                       |
                       v
                 Express Server
                       |
                       v
                 API Routes
                       |
          +------------+------------+
          |            |            |
          v            v            v
       Auth         Market       Resolve
       Routes       Routes       Routes
          |            |            |
          v            v            v
       Auth         Market       Resolve
     Controller   Controller   Controller
          |            |            |
          +------------+------------+
                       |
             +---------+---------+
             |         |         |
             v         v         v
           User      Market     Bet
          Model      Model     Model
             |
             v
         MongoDB
             |
             v
        Wallet Events
```

### Project Structure

The project separates responsibilities into the following modules:

```text
mini-kalshi/
│
├── src/
│   ├── index.ts
│   │
│   ├── routes/
│   │   ├── auth.ts
│   │   ├── market.ts
│   │   └── resolve.ts
│   │
│   ├── controller/
│   │   ├── auth.ts
│   │   ├── market.ts
│   │   └── resolve.ts
│   │
│   ├── types/
│   │   ├── auth.ts
│   │   ├── market.ts
│   │   └── resolve.ts
│   │
│   ├── model/
│   │   ├── user.ts
│   │   ├── market.ts
│   │   ├── bet.ts
│   │   └── walletEvent.ts
│   │
│   └── middleware/
│       └── auth.ts
│
├── .env
├── .gitignore
├── package.json
├── tsconfig.json
└── bun.lock
```

*Note: The structure above represents the logical module organization. Adjust filenames to match the actual repository.*

## 🗄️ Database Design

MongoDB is used to persist application data. Mongoose provides schema definitions, model creation and database operations.

The application uses four primary collections.

### 1. Users

Stores user credentials and wallet information.

| Field      | Description                      |
| ---------- | -------------------------------- |
| `_id`      | Unique user identifier           |
| `username` | Unique username                  |
| `password` | bcrypt password hash             |
| `balance`  | Available virtual wallet balance |

New users start with a default balance of zero.

### 2. Markets

Stores prediction market information.

| Field          | Description                       |
| -------------- | --------------------------------- |
| `_id`          | Unique market identifier          |
| `title`        | Prediction question               |
| `initialWager` | Creator's initial stake           |
| `side`         | Creator's selected YES/NO outcome |
| `creatorId`    | Reference to the market creator   |
| `expiry`       | Market expiry date                |
| `resolution`   | Final YES/NO outcome or null      |

### 3. Bets

Stores individual bets placed by users.

| Field       | Description             |
| ----------- | ----------------------- |
| `_id`       | Unique bet identifier   |
| `userId`    | Reference to the bettor |
| `marketId`  | Reference to the market |
| `betAmount` | Amount wagered          |

### 4. Wallet Events

Maintains a record of wallet-related activities.

| Field        | Description                        |
| ------------ | ---------------------------------- |
| `_id`        | Unique transaction identifier      |
| `userId`     | Associated user                    |
| `tx_type`    | Type of wallet transaction         |
| `externalId` | Associated market or bet reference |
| `amount`     | Transaction amount                 |

Supported transaction types:

- `onramp`
- `created`
- `bet`
- `payout`
- `refund`

## 🔌 API Documentation

Base URL:

```text
http://localhost:3000
```

All API routes are organized under `/api/v1`.

### Authentication and Wallet APIs

| Method | Endpoint                    | Description             | Auth |
| ------ | --------------------------- | ----------------------- | ---- |
| POST   | `/api/v1/auth/signup`       | Register a user         | No   |
| POST   | `/api/v1/auth/signin`       | Authenticate a user     | No   |
| POST   | `/api/v1/auth/onramp`       | Add virtual funds       | Yes  |
| GET    | `/api/v1/auth/profile`      | Retrieve user profile   | Yes  |
| GET    | `/api/v1/auth/transactions` | Retrieve wallet history | Yes  |

### Market APIs

| Method | Endpoint              | Description                | Auth |
| ------ | --------------------- | -------------------------- | ---- |
| POST   | `/api/v1/market`      | Create a prediction market | Yes  |
| GET    | `/api/v1/market`      | Retrieve available markets | No   |
| POST   | `/api/v1/market/bet`  | Place a bet                | Yes  |
| GET    | `/api/v1/market/bets` | Retrieve user's bets       | Yes  |

### Resolution API

| Method | Endpoint          | Description                 | Auth |
| ------ | ----------------- | --------------------------- | ---- |
| POST   | `/api/v1/resolve` | Resolve a prediction market | Yes  |

Authenticated requests require a JWT in the Authorization header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

## 🔐 Authentication

The application uses JWT-based authentication to identify users across protected API requests.

### Signup Flow

1. Receive username and password.
2. Validate request data using Zod.
3. Hash the password using bcrypt.
4. Store the user in MongoDB.
5. Initialize the wallet balance to zero.

### Signin Flow

1. Validate incoming credentials.
2. Retrieve the user from MongoDB.
3. Compare the submitted password against the stored bcrypt hash.
4. Generate a JWT containing the user's ID.
5. Return the token to the client.

### Authentication Middleware

Protected routes use middleware that:

- Extracts the JWT from the Authorization header.
- Verifies the token using the configured JWT secret.
- Extracts the authenticated user's ID.
- Attaches the identity to the request.
- Rejects missing or invalid tokens.

## 📈 Market and Betting Logic

The core market mechanism follows a simple peer-to-peer betting model.

Consider a market with the following configuration:

```text
Market: Will Team A win?

Creator's position: YES
Initial wager: ₹50
```

Other users can only bet on NO.

### Betting Constraints

The backend enforces the following rules:

1. The market must exist and remain unresolved.
2. The market must not have expired.
3. The creator cannot bet against their own market.
4. The bettor must have sufficient wallet balance.
5. The total opposing bets cannot exceed the initial wager.

The remaining available amount is calculated as:

```ts
const remainingAmount = initialWager - totalBets;
```

A new bet is accepted only if:

```ts
totalBets + betAmount <= initialWager;
```

This ensures that the creator's initial wager limits the total opposing exposure.

## 💰 Payout Mechanism

Mini Kalshi follows a predefined 2x payout model.

The creator's initial wager is treated as the maximum amount available to opposing bettors.

### Example

Suppose:

| Participant | Position | Amount |
| ----------- | -------- | -----: |
| Creator     | YES      |    ₹50 |
| User A      | NO       |    ₹30 |
| User B      | NO       |    ₹10 |

Total opposing bets:

```text
₹30 + ₹10 = ₹40
```

Unmatched creator stake:

```text
₹50 - ₹40 = ₹10
```

### Scenario 1: Creator Wins

If the final outcome is YES:

The creator receives:

```ts
const creatorPayout =
  totalBets * 2 + (initialWager - totalBets);

// ₹40 * 2 + ₹10 = ₹90
```

| Participant | Payout |
| ----------- | -----: |
| Creator     |    ₹90 |
| User A      |     ₹0 |
| User B      |     ₹0 |

### Scenario 2: Opposing Bettors Win

If the final outcome is NO:

Each winning bettor receives twice their individual wager.

```ts
const userPayout = betAmount * 2;
```

| Participant |     Payout |
| ----------- | ---------: |
| Creator     | ₹10 refund |
| User A      |        ₹60 |
| User B      |        ₹20 |

The unmatched portion of the creator's original wager is returned.

### Settlement Rules

- Every market is settled only once.
- Only the market creator can resolve their market.
- Winners receive payouts according to the 2x rule.
- Unmatched creator funds are refunded when the creator loses.
- Payouts and refunds are recorded as wallet events.

## ⚙️ Getting Started

### Prerequisites

Make sure you have installed:

- [Bun](https://bun.sh/)
- [MongoDB](https://www.mongodb.com/) or a MongoDB Atlas cluster
- [Postman](https://www.postman.com/) for API testing
- Git

### 1. Clone the repository

```bash
git clone git@github.com:aayushkasurde112-cell/mini-kalshi.git

cd mini-kalshi
```

### 2. Install dependencies

```bash
bun install
```

### 3. Configure environment variables

Create a `.env` file in the project root.

```env
DATABASE_URL=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
PORT=3000
```

Generate a secure JWT secret:

```bash
openssl rand -hex 32
```

Replace the placeholder with the generated value.

Bun automatically loads `.env` files, so a separate dotenv configuration is not required.

**Security:** Never commit `.env` or expose database credentials and JWT secrets publicly.

### 4. Start the backend

```bash
bun run src/index.ts
```

Expected output:

```text
MongoDB connected
Server running on port 3000
```

The backend is now available at:

```text
http://localhost:3000
```

## 🧪 Testing

The APIs are tested using Postman.

The primary testing workflow covers the complete market lifecycle.

### End-to-End Testing Workflow

1. Register two users.
2. Sign in and obtain JWTs.
3. Add virtual funds to both wallets.
4. Create a market using the first user.
5. Place an opposing bet using the second user.
6. Verify wallet balances and betting limits.
7. Resolve the market using the creator's account.
8. Verify payouts, refunds and wallet transaction history.

### Important Test Cases

- [x] User registration and password hashing.
- [x] User signin and JWT generation.
- [x] Invalid credential handling.
- [x] Protected route authentication.
- [ ] Virtual balance top-ups.
- [ ] Market creation and initial wager deduction.
- [ ] Market listing and retrieval.
- [ ] Betting against the creator's position.
- [ ] Insufficient balance validation.
- [ ] Maximum opposing wager enforcement.
- [ ] Prevention of creator self-betting.
- [ ] Expired market validation.
- [ ] Resolved market betting prevention.
- [ ] Creator-only market resolution.
- [ ] Prevention of repeated market resolution.
- [ ] Correct winner payout calculation.
- [ ] Unmatched creator stake refunds.
- [ ] Wallet event recording.

## ⚠️ Project Limitations

Mini Kalshi is a simplified prediction market backend designed to demonstrate core backend engineering concepts.

The following are intentionally outside the project's scope:

- No frontend interface.
- No real-money transactions or payment gateway.
- No production-grade concurrency handling or atomic multi-document settlement.
- No advanced market mechanics or dynamic order books.
- No external event-resolution integration.
- No automated settlement service.

The application uses simulated funds and a simplified settlement model.

## 📚 Key Engineering Concepts

This project brings together several practical backend engineering concepts:

- RESTful API design using Express.js.
- TypeScript and asynchronous JavaScript.
- Runtime request validation using Zod.
- Password hashing and credential verification using bcrypt.
- Stateless authentication using JWT.
- MongoDB schema design and Mongoose models.
- Middleware-based authentication.
- Wallet balance management.
- Business rule enforcement.
- Market settlement and payout calculations.
- Transaction history and event recording.

---

## 👨‍💻 Author

**Aayush Kasurde**

GitHub: [@aayushkasurde112-cell](https://github.com/aayushkasurde112-cell)

---

Built as a hands-on backend engineering project to understand the architecture and business logic behind prediction market systems.

