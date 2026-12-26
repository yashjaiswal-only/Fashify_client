# Fashify

An online clothes shop, built from the product list to a verified PayPal payment.

**[Live demo](https://fashify-client.netlify.app/)** · **[Backend code](https://github.com/yashjaiswal-only/Fashify_backend)**

| Home | Product |
| --- | --- |
| ![Fashify home page with a sale banner](docs/home.webp) | ![A product page with colour, size and quantity choices](docs/product.webp) |

PayPal runs in test mode, so no real money moves. You can also order with cash on delivery.

## What you can do

- Browse, filter and sort products by category, colour and size
- Sign up, sign in and edit your profile
- Save a wishlist and a cart, which are still there after you sign in again
- Pay with PayPal or choose cash on delivery
- Track an order, and print its invoice or save it as a PDF

It works on phones as well as desktops.

## Built with

React 18, React Router, Redux Toolkit with redux-persist, styled-components, Material UI, Axios, the PayPal JavaScript SDK, and Firebase Storage for profile pictures. Hosted on Netlify.

The API is a separate [Node.js, Express and MongoDB project](https://github.com/yashjaiswal-only/Fashify_backend).

## Decisions worth a look

**The browser is never trusted about money.** Checkout sends only the chosen items and the total the shopper saw. The backend works out the price itself, and only PayPal's answer to the backend can mark an order as paid. See [`Checkout.jsx`](src/components/Checkout.jsx) and [`apiCalls.js`](src/redux/apiCalls.js).

**A lost connection doesn't lose a payment.** If the network drops after the shopper approves a payment, the shop asks the backend again, up to three times. The backend makes that safe to repeat, so nobody pays twice. The cart is emptied only after the order is saved.

**Quick clicks can't overtake each other.** Quantity changes show at once and are saved one after another in the background. If a save fails, the cart goes back to what the server has.

**PayPal loads early and fails clearly.** The cart page asks for the PayPal setup before the shopper reaches checkout. If an ad blocker stops it, checkout says so and offers another try. See [`paypalSdk.js`](src/paypalSdk.js).

**Pages load only when needed.** Each page is its own download, product cards redraw only when their own data changes, and the banner images went from 1,010 KB to 193 KB.

## Run it on your computer

You need Node.js 20 or newer.

```bash
git clone https://github.com/yashjaiswal-only/Fashify_client.git
cd Fashify_client
npm install
npm start
```

The shop opens at http://localhost:3000 and uses the live API.

To use your own copy of the backend, create a file named `.env.local` and restart:

```
REACT_APP_BASE_URL=http://localhost:5000/api
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/Pages` | One file for each page |
| `src/components` | Parts shared by pages, including checkout and the order card |
| `src/redux` | Saved state, and the calls to the API |
| `src/paypalSdk.js` | Loads PayPal once and handles failure |
| `src/orderInfo.js` | Dates, status and address rules for orders |

## What I would improve next

- Automated tests kept in this repository
- An admin screen for moving an order to shipped or delivered
- Shorter sign-in sessions, with the token kept out of local storage
