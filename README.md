# SwapStay

SwapStay is a student accommodation listing app with a React/Vite frontend and an Express/MongoDB API.

## Features

- Browse and filter PG, flat, bungalow, and roommate listings as a guest
- Sign up and log in as a student
- Like listings, upload and manage listings, and report listings
- Review reported listings and remove them through the admin dashboard

## Requirements

- Node.js and npm
- MongoDB Community Server or a MongoDB Atlas database

## Run locally

1. Copy `.env.example` to `.env`.
2. Set `MONGODB_URI` to your MongoDB connection string.
3. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` to configure the admin account.
4. Install dependencies:

   ```sh
   npm install
   ```

5. Start the API in one terminal:

   ```sh
   npm run server
   ```

6. Start the frontend in another terminal:

   ```sh
   npm run dev
   ```

Open the local URL printed by Vite, normally `http://localhost:5173`. The API uses port `5000` by default, and Vite proxies dashboard API requests to it.

## Deploy

The frontend is static, but signup, login, listings, and reports require the Express API and MongoDB to be hosted too. Configure `MONGODB_URI`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CLIENT_ORIGIN` in the backend host. Set `VITE_API_URL` to the deployed API URL when building the frontend. Do not commit `.env` or put backend credentials in frontend environment variables.
