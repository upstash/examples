---
title: Shopping App
products: ["redis", "qstash"]
stack: ["Next.js"]
use_cases: ["Session Management"]
languages: ["ts"]
preview_url: "https://shop.upstash.app"
blog_url: "https://upstash.com/blog/session-store-with-clerk"
author: "fahreddinozcan"
---

<br />
<div align="center">

  <h3 align="center">Shopping App with Clerk</h3>

  <p align="center">
		This example shows you how to build a shopping app using Clerk, Next.js, and Upstash Redis. It covers user authentication, shopping cart management, email scheduling via QStash, and rate-limiting with Upstash Ratelimit. We focus on using Redis for real-time, stateful applications, specifically for e-commerce.
  </p>
</div>

## Overview

This repository contains a comprehensive shopping application, built to demonstrate the power of combining several key technologies. It serves as a hands-on guide for integrating Clerk for user authentication, Next.js for frontend UI, Upstash Redis for backend data storage, QStash for email scheduling, and Upstash Ratelimit for rate-limiting.

## Key Technologies

- Clerk: For secure user authentication, including sign-up, sign-in, and sign-out processes.
- Next.js: As the frontend framework to build a reactive user interface.
- Upstash Redis: As the backend datastore for managing user sessions and cart data.
- QStash: For scheduling emails based on user interactions.
- Upstash Ratelimit: To implement rate-limiting features for preventing misuse.

## Features

### User Authentication

- Securely register new users.
- Sign in existing users.
- Sign out from the application.

### Shopping Cart

- Add items to a unique cart for each user.
- Remove items from the cart.
- Modify the quantity of items in the cart.

### Email Scheduling

- Schedule emails based on certain user actions using QStash.
- Emails are dispatched by Resend.

### User Ratings

- Users have the option to rate items.
- Ratings are stored efficiently in Upstash Redis.

### Rate-Limiting

- Utilizes Upstash Ratelimit to manage the rate of user interactions, such as rating items, to prevent misuse.

## How to Get Started

1. Clone the repository and install the packages.
   ```sh
   git clone https://github.com/upstash/examples.git
   cd examples/examples/session-store-with-clerk
   npm install
   ```
2. Copy `.env.example` to `.env.local`.
3. Create an application in the [Clerk dashboard](https://dashboard.clerk.com), and copy the publishable key and the secret key.
4. Create a Redis database in the [Upstash Console](https://console.upstash.com), and copy the REST URL and token.
5. Create an API key in [Resend](https://resend.com/api-keys). Until you verify a domain and set `RESEND_FROM`, Resend only delivers to the address of your own Resend account.
6. QStash can not call `localhost`, so start the [local QStash server](https://upstash.com/docs/qstash/howto/local-development). It prints the values of the `QSTASH_` variables.
   ```sh
   npx @upstash/qstash-cli@latest dev
   ```
7. Run the project with `npm run dev` and open [http://localhost:3000](http://localhost:3000).

Emails are sent one day after the event. Set `MAIL_DELAY=10s` to try them out. In production, set `APP_URL` to the URL of your deployment.

## Where to look

- `lib/store.ts`: the cart is a Redis hash per user, with the Clerk user id in the key.
- `app/actions.ts`: server actions that change the cart and the ratings, and schedule or cancel emails. They take the user from the Clerk session.
- `lib/mails.ts`: schedules and cancels the emails with QStash.
- `app/api/send`: QStash calls this route to send an email. It verifies the QStash signature.

The Redis, QStash and Resend credentials are only used on the server.

### Learn More

To learn more about Upstash and its services, check out the following resources:

- [Documentation](https://upstash.com/docs)
- [Website](https://upstash.com)
- [Blog](https://upstash.com/blog)
- [Console](https://console.upstash.com)
- [Discord](https://upstash.com/discord)
