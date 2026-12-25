# ShelfLife

ShelfLife is a stock and expiry tracker for small medical and grocery shops.

Small shops often track stock in a notebook, so products expire on the shelf or run out before anyone notices. ShelfLife records every batch with its expiry date, sells the batch that expires first, and shows what needs attention today.

**Demo video:** [watch the 1-minute walkthrough](docs/shelflife-demo.mp4) (no sound)

![Dashboard with expired, expiring and low stock](docs/screenshots/dashboard.jpg)

## Features

- **Accounts:** register and log in. Each shop sees only its own data. Repeated failed logins are blocked for a while.
- **Products:** add, edit and delete products, each with a category and a minimum stock level. Search by name or category.
- **Batches:** add stock with a batch number, quantity and expiry date. Remove expired or wrong batches.
- **Sales:** stock is taken from the batch that expires first, and continues into the next batch when needed.
- **Dashboard:** expired batches, batches expiring in 30 days, and products at or below their minimum.
- **History:** every addition, sale and removal, with a filter and pages.

### How a sale works

A product has 10 units expiring in January and 20 expiring in March. Selling 15 takes 10 from January and 5 from March.

- Expired stock is never sold. A batch can still be sold on its expiry date.
- A sale larger than the available stock is rejected, and nothing changes.

## Technologies

| Part       | Used                                                                                 |
| ---------- | ------------------------------------------------------------------------------------ |
| Frontend   | React 19, React Router, Axios, Vite, plain CSS                                       |
| Backend    | Node.js, Express 5, express-validator, express-rate-limit, JSON Web Tokens, bcryptjs |
| Database   | MongoDB with Mongoose                                                                |
| Testing    | Vitest, Supertest, mongodb-memory-server                                             |
| Code style | Prettier, Oxlint                                                                     |

## Architecture

```mermaid
flowchart LR
  React[React pages] -->|HTTP + token| Routes[Routes and validation]
  Routes --> Controllers
  Controllers --> Services[Services: sale and dashboard logic]
  Services --> Models[Mongoose models]
  Models --> MongoDB[(MongoDB)]
```

```text
server/
  server.js            starts the server
  scripts/seed.js      creates the demo account
  src/
    app.js             Express setup
    routes/            URLs and input validation
    controllers/       read the request, send the response
    services/          business logic (stockService.js holds the sale logic)
    models/            User, Product (with its batches), StockMovement
    middleware/        login check, validation errors, error handler
    utils/             dates and AppError
  tests/
client/
  src/
    api/               Axios client and endpoints
    context/           logged-in user
    hooks/             loading data and submitting forms
    components/        shared parts
    pages/             one file per screen
```

### Design decisions

- **Batches are stored inside the product.** One sale can change several batches, and MongoDB saves one document as a single step, so a sale is never half done.
- **Two sales at the same moment cannot use the same stock.** The product uses Mongoose's `optimisticConcurrency`. If another request changed the product first, the save is rejected with a 409 and the user can try again.
- **"Today" is the shop's date, not the server's.** A server running in UTC would otherwise expire stock at the wrong hour in India. See `utils/dates.js`.
- **Another user's product returns 404, not 403,** so nobody can find out which ids exist.

## API

All routes except register, login and health need the header `Authorization: Bearer <token>`.

| Method           | Path                                 | Purpose                          |
| ---------------- | ------------------------------------ | -------------------------------- |
| GET              | `/api/health`                        | Server and database status       |
| POST             | `/api/auth/register`                 | Create an account                |
| POST             | `/api/auth/login`                    | Log in                           |
| GET              | `/api/auth/me`                       | Current user                     |
| GET, POST        | `/api/products`                      | List or create products          |
| GET, PUT, DELETE | `/api/products/:id`                  | Read, update or delete a product |
| POST             | `/api/products/:id/batches`          | Add a batch                      |
| DELETE           | `/api/products/:id/batches/:batchId` | Remove a batch                   |
| POST             | `/api/products/:id/sell`             | Record a sale                    |
| GET              | `/api/dashboard`                     | Low, expiring and expired stock  |
| GET              | `/api/movements?type=SOLD&page=1`    | Stock history                    |

Errors always look like `{ "message": "..." }`, with status 400 (invalid input), 401 (not logged in), 404 (not found), 409 (conflict, such as not enough stock), 429 (too many failed logins) or 500.

## Setup

You need Node.js 22.12 or newer, and MongoDB (a free Atlas cluster or a local install).

```bash
git clone https://github.com/Thevivek10/ShelfLife.git
cd ShelfLife
```

**Backend:** copy `server/.env.example` to `server/.env` and fill it in.

| Setting          | Meaning                                    |
| ---------------- | ------------------------------------------ |
| `PORT`           | API port, 5000 by default                  |
| `MONGO_URI`      | MongoDB connection string                  |
| `JWT_SECRET`     | Long random text used to sign login tokens |
| `CLIENT_URL`     | Address of the React app, allowed by CORS  |
| `SHOP_TIME_ZONE` | Optional, `Asia/Kolkata` by default        |

```bash
cd server
npm install
```

**Frontend:** the API address defaults to `http://localhost:5000/api`. To change it, copy `client/.env.example` to `client/.env`.

```bash
cd client
npm install
```

## Run

Use two terminals:

```bash
cd server
npm run dev
```

```bash
cd client
npm run dev
```

Then open http://localhost:5173.

To try it with sample data, run `npm run seed` in `server`. It creates a demo account and prints its login. Running it again resets only that account.

## Tests

```bash
cd server
npm test
```

46 tests cover login and its limit, access between users, products, batches, sales, the dashboard and history. They use a temporary database, never the one in `.env`. The first run may download MongoDB for the tests.

The React app was tested by hand in the browser: register, add a product and batches, sell across two batches, oversell, edit, remove, delete, filter history, an expired session, product search, and the phone layout.

## Screenshots

| Products                                   | Product details                                          |
| ------------------------------------------ | -------------------------------------------------------- |
| ![Products](docs/screenshots/products.jpg) | ![Product details](docs/screenshots/product-details.jpg) |

| History                                  | Phone                                                                            |
| ---------------------------------------- | -------------------------------------------------------------------------------- |
| ![History](docs/screenshots/history.jpg) | <img src="docs/screenshots/mobile.jpg" alt="Dashboard on a phone" width="240" /> |

## Known limitations

- A product and its history entry are saved one after the other. If the connection drops between the two, the stock is correct but that history entry is missing. A MongoDB transaction would fix this, but needs a replica set.
- The login token is kept in the browser's local storage and lasts one day. There is no password reset.
- Failed logins are counted in memory, so the count resets when the server restarts. People sharing one internet connection also share the limit.
- One account is one shop. Staff cannot share an account with different permissions.
- The frontend has no automated tests.
- Sale prices, barcode scanning and multiple shops are not included.

## AI development experience

### How I used Code0

I used the Code0 VS Code extension for three activities: understanding the sale logic, building a React feature, and adding a security feature with a test. I used it after the main application was working, to understand and extend it. For the two coding tasks, Code0 made a plan first and then changed the code. Its own notes are in [`.code0/tasks`](.code0/tasks).

### 1. Understanding the sale logic

- **What I asked:** explain `planSale`, `sellStock` and `optimisticConcurrency`, using a batch of 10, a batch of 20 and a sale of 15.
- **How it helped:** it explained each step without changing any code. The sale takes 10 from the first batch and 5 from the second. If two sales happen at the same moment, the second save is rejected because its copy of the product is out of date.
- **What I verified:** I recorded a sale of 12 in the app and ran the sales tests. Code0 said the conflict still had to be handled elsewhere, so I checked and found that `errorHandler.js` already returns a 409 with a "try again" message.
- **Outcome:** no code change. I can explain how a sale is split across batches and why stock cannot be sold twice.

### 2. Product search

- **What I asked:** add a search box to `ProductsPage.jsx` that filters by name or category, ignores letter case and extra spaces, and reuses the existing components.
- **How it helped:** it added a small `normalizeSearch` function and filtered the products already loaded, with no new package or API call.
- **What I verified:** I searched by name, by category, with extra spaces and with a word that matches nothing, then cleared the box to get every product back.
- **Outcome:** products can be searched while typing, and a clear message appears when nothing matches.

### 3. Login attempt limit

- **What I asked:** block an IP address after 10 failed logins in 15 minutes, without counting successful logins, and add a test.
- **How it helped:** it added `express-rate-limit` to the login route only, set `trust proxy` for hosting behind one proxy, and wrote `rateLimit.test.js`.
- **What I verified:** I entered a wrong password 11 times and saw the "Too many attempts" message on the 11th. All 46 tests pass, including the new one.
- **Outcome:** guessing passwords is much slower. The remaining limits are listed under [Known limitations](#known-limitations).

### Other AI tools

Claude Code was used to plan the project and to write and test much of the code.
