# ShowTime

ShowTime is a full-stack movie ticket booking platform built with React, Express, MongoDB, Clerk, TMDB, Razorpay, Inngest, and Nodemailer. It lets users browse active movie shows, view movie details, choose dates and seats, pay online, manage bookings, and save favorite movies. Admin users can add new shows from TMDB now-playing data, monitor bookings, view revenue, and track active shows.

## Project Overview

The application is split into a Vite React frontend and an Express backend. The frontend provides the customer booking experience and the protected admin dashboard. The backend handles movie/show data, bookings, seat availability, payment order creation, Razorpay payment verification, admin analytics, Clerk user synchronization, and automated emails.

## Key Features

- Browse currently available movies from active show records
- View movie details including poster, backdrop, overview, genres, runtime, rating, release year, and cast
- Watch embedded trailer videos on the home page
- Select a show date and available showtime
- Interactive seat layout with occupied-seat checks
- Limit of five selected seats per booking
- Razorpay checkout for ticket payments in INR
- Razorpay signature verification before confirming payment
- Booking history page for signed-in users
- Favorite/unfavorite movies using Clerk user metadata
- Clerk authentication with user profile menu
- Admin-only dashboard protected by Clerk private metadata role
- Admin dashboard with total bookings, total revenue, active shows, and total users
- Admin flow to fetch now-playing movies from TMDB and create scheduled shows
- Admin pages to list active shows and all bookings
- MongoDB persistence for users, movies, shows, and bookings
- Inngest background jobs for Clerk user sync, unpaid booking cleanup, confirmation emails, show reminders, and new-show notifications
- Nodemailer/Brevo SMTP email delivery
- Responsive dark UI styled with Tailwind CSS
- Vercel configuration for frontend SPA routing and backend server deployment

## Tech Stack

### Frontend

- React 19
- Vite 7
- React Router DOM 7
- Tailwind CSS 4 with `@tailwindcss/vite`
- Clerk React
- Axios
- React Hot Toast
- Lucide React
- Razorpay Checkout script
- YouTube iframe embeds for trailers

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose
- Clerk Express
- Razorpay
- Stripe webhook handler
- TMDB API
- Inngest
- Nodemailer
- Brevo SMTP
- CORS
- dotenv
- Nodemon

### Tools and Deployment

- ESLint
- Vercel configuration for `client` and `server`
- npm package management

## Installation Steps

### Prerequisites

- Node.js 18 or newer
- npm
- MongoDB connection string
- Clerk application
- TMDB API bearer token
- Razorpay account and API keys
- Brevo SMTP credentials, if email jobs are enabled
- Stripe keys only if you plan to use the included Stripe webhook route

### Clone the Repository

```bash
git clone <repository-url>
cd SHOWTIME
```

### Install Frontend Dependencies

```bash
cd client
npm install
```

### Install Backend Dependencies

```bash
cd ../server
npm install
```

### Configure Environment Variables

Create `.env` files inside both `client` and `server` with the variables listed below.

### Run the Backend

```bash
cd server
npm run server
```

The API server runs on:

```text
http://localhost:3000
```

### Run the Frontend

```bash
cd client
npm run dev
```

Vite will print the local frontend URL, usually:

```text
http://localhost:5173
```

## Usage Guide

### User Flow

1. Open the frontend app.
2. Sign in with Clerk.
3. Browse the home page or the Movies page.
4. Open a movie details page.
5. Choose a date, showtime, and seats.
6. Continue to Razorpay checkout.
7. After successful payment verification, view the confirmed booking in My Bookings.
8. Use the heart button on a movie details page to add or remove favorites.

### Admin Flow

1. Assign a Clerk user the private metadata role `admin`.
2. Sign in with that user.
3. Visit `/admin`.
4. Use Add Shows to fetch now-playing movies from TMDB.
5. Select a movie, add one or more date/time entries, set a price, and create shows.
6. Use List Shows to review active shows.
7. Use List Bookings to review customer bookings.
8. Use Dashboard to monitor revenue, bookings, active shows, and users.

## Environment Variables

### Frontend: `client/.env`

```env
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_BASE_URL=http://localhost:3000
VITE_TMDB_IMAGE_BASE_URL=https://image.tmdb.org/t/p/original
VITE_CURRENCY=INR
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

### Backend: `server/.env`

```env
MONGODB_URI=your_mongodb_connection_string_without_database_name
CLERK_SECRET_KEY=your_clerk_secret_key
TMDB_API_KEY=your_tmdb_api_bearer_token
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
SMTP_USER=your_brevo_smtp_user
SMTP_PASS=your_brevo_smtp_password
SENDER_EMAIL=your_sender_email
```

Notes:

- The backend connects to MongoDB using `${MONGODB_URI}/showtime`.
- `TMDB_API_KEY` is used as a TMDB bearer token in the `Authorization` header.
- Razorpay is the active checkout flow in the current frontend and booking controller.
- Stripe is present only as a webhook route at `/api/stripe`; the current booking flow does not create Stripe checkout sessions.

## Project Structure

```text
SHOWTIME/
+-- client/
|   +-- public/
|   +-- src/
|   |   +-- assets/              # Images, logos, trailer data, and sample fallback data
|   |   +-- components/          # Shared UI components
|   |   +-- components/admin/    # Admin navigation and title components
|   |   +-- context/             # App context for auth, API client, shows, and favorites
|   |   +-- lib/                 # Date, time, and number formatting helpers
|   |   +-- pages/               # User-facing pages
|   |   +-- pages/admin/         # Admin dashboard pages
|   |   +-- App.jsx              # Route definitions
|   |   +-- index.css            # Tailwind and global styles
|   |   +-- main.jsx             # React entry point and Clerk provider
|   +-- package.json
|   +-- vite.config.js
|   +-- vercel.json
+-- server/
|   +-- configs/                 # MongoDB and email configuration
|   +-- controllers/             # API business logic
|   +-- inngest/                 # Background job definitions
|   +-- middleware/              # Admin auth middleware
|   +-- models/                  # Mongoose models
|   +-- routes/                  # Express route modules
|   +-- package.json
|   +-- server.js                # Express app entry point
|   +-- vercel.json
+-- Project_Screenshots/         # User and admin screenshots
+-- package.json
+-- README.md
```

## API Integration Details

### TMDB

The admin Add Shows page calls:

```http
GET /api/show/now-playing
```

The backend fetches now-playing movies from TMDB and, when a show is added, fetches movie details and credits before saving the movie in MongoDB.

### Clerk

Clerk is used for frontend authentication and backend request auth. Admin access is controlled through Clerk private metadata:

```json
{
  "role": "admin"
}
```

Inngest also listens for Clerk user events to create, update, and delete local MongoDB user records.

### Razorpay

The active payment flow is Razorpay:

- `POST /api/booking/create` creates a booking, reserves selected seats, and creates a Razorpay order.
- The frontend opens Razorpay Checkout with `VITE_RAZORPAY_KEY_ID`.
- `POST /api/booking/verify-payment` verifies the Razorpay signature.
- A verified payment marks the booking as paid and triggers a booking confirmation email event.

### Inngest

The Inngest endpoint is mounted at:

```http
/api/inngest
```

Current jobs include:

- Sync Clerk-created users into MongoDB
- Delete local users when Clerk users are deleted
- Update local users when Clerk users are updated
- Release seats and delete unpaid bookings after 10 minutes
- Send payment confirmation emails
- Send show reminder emails approximately 8 hours before showtime
- Notify users when a new show is added

### Email

Nodemailer is configured with Brevo SMTP. Emails are sent for booking confirmations, upcoming show reminders, and new show notifications.

## API Routes

### Show Routes

```http
GET  /api/show/all
GET  /api/show/:movieId
GET  /api/show/now-playing
POST /api/show/add
```

### Booking Routes

```http
POST /api/booking/create
POST /api/booking/verify-payment
GET  /api/booking/seats/:showId
```

### User Routes

```http
GET  /api/user/bookings
GET  /api/user/favorites
POST /api/user/update-favorite
```

### Admin Routes

```http
GET /api/admin/is-admin
GET /api/admin/dashboard
GET /api/admin/all-shows
GET /api/admin/all-bookings
```

## Future Improvements

- Add a root-level script to run client and server together during development
- Add `.env.example` files for both apps
- Add automated tests for booking, payment verification, and admin authorization
- Add stronger route protection on user booking and favorite endpoints
- Add cancellation and refund handling
- Add show editing and deletion for admins
- Replace remaining sample trailer data with API-driven trailer videos
- Add loading, empty, and error states across all admin tables
- Improve accessibility for seat selection and navigation

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Make your changes.
4. Run linting and build checks.
5. Open a pull request with a clear description.

## License

This project currently does not include a dedicated license file. Add a license before distributing or using the project commercially.

## Author

Harshit Wadiya
