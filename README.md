
# YumYard 🍔

YumYard is a full-stack food ordering web application built with React, Node.js, Express, and PostgreSQL. It allows customers to explore food items, manage their carts, place orders, make online payments, and track their order history. It also includes an admin dashboard for managing food items, categories, and customer orders.

## Features

### Customer
- User registration and login
- Browse food items and categories
- Add and remove items from cart
- Place food orders
- Cash on Delivery (COD)
- Online payments using PhonePe Payment Gateway
- Payment status verification
- View order history
- Manage delivery addresses
- Receive order notifications
- Profile management
- Forgot and reset password functionality

### Admin
- Admin authentication and protected dashboard
- Dashboard overview and statistics
- Add, update, and delete food items
- Manage food availability
- Add, update, and delete categories
- View and manage customer orders
- Order notifications
- Order packing receipts

## Tech Stack

**Frontend**
- React 18
- Vite
- React Router DOM
- Tailwind CSS
- React Icons

**Backend**
- Node.js
- Express.js 5
- PostgreSQL
- JSON Web Token (JWT)
- bcryptjs
- Cloudinary
- Multer
- Nodemailer
- PhonePe Payment Gateway SDK

## Project Structure

```text
YumYard/
│
├── Client/
│   ├── public/
│   ├── src/
│   │   ├── Component/
│   │   ├── Context/
│   │   ├── Pages/
│   │   ├── services/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── Server/
│   ├── config/
│   ├── controllers/
│   ├── database/
│   ├── middleware/
│   ├── routes/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/aaftab404/YumYard.git
cd YumYard
```

### 2. Backend Setup

```bash
cd Server
npm install
```

Create a `.env` file inside the `Server` folder and configure your database, authentication, Cloudinary, email, and PhonePe credentials.

Configure PostgreSQL and create the required database and tables. Apply the additional SQL scripts inside `Server/database/` where required.

Start the backend development server:

```bash
npm run dev
```

To start the server normally:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd Client
npm install
```

Configure the frontend API base URL to point to your backend.

Start the frontend development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

## Environment Variables

The application requires environment configuration for:

**Backend**
- PostgreSQL database connection
- JWT authentication
- Cloudinary image storage
- Email service configuration
- Frontend URL and CORS configuration
- PhonePe Payment Gateway credentials

**PhonePe Configuration**

Configure the following variables inside `Server/.env`:

```env
PHONEPE_CLIENT_ID=your_phonepe_client_id
PHONEPE_CLIENT_SECRET=your_phonepe_client_secret
PHONEPE_CLIENT_VERSION=1

CLIENT_URL=http://localhost:5173
```

Use the actual client version provided for your PhonePe credentials.

The application currently uses PhonePe Sandbox mode for payment testing.

**Frontend**

Configure the API base URL according to your environment.

Keep all actual credentials and secret keys inside environment files. Never commit `.env` files to GitHub.

## Payment Integration

YumYard integrates the PhonePe Standard Checkout SDK for online payments.

### Payment Features
- Create online payment requests
- Redirect customers to the PhonePe checkout page
- Support sandbox payment testing
- Verify payment status through the backend
- Update order payment status after successful verification
- Store the merchant order ID in PostgreSQL

### Payment Flow

1. Customer selects PhonePe as the payment method.
2. Backend creates the order and initiates a PhonePe payment request.
3. Customer is redirected to the PhonePe checkout page.
4. After payment, the customer returns to YumYard.
5. Backend verifies the payment status using the PhonePe API.
6. Order payment status is updated after successful verification.

### Database Update

The payment integration requires the following additional columns in the `orders` table if they are not already present:

```sql
ALTER TABLE orders
ADD COLUMN payment_method VARCHAR(20) NOT NULL DEFAULT 'cod',
ADD COLUMN merchant_order_id VARCHAR(100) UNIQUE;
```

### Sandbox Testing

Use PhonePe Sandbox credentials to test the online payment flow.

Do not use production credentials or real customer payment information for sandbox testing.

## Database

YumYard uses PostgreSQL to store application data, including user accounts, food items, categories, orders, delivery addresses, and notifications.

## Deployment

The application is deployed using AWS EC2.

Production deployment requires:
- Configured PostgreSQL database
- Backend environment variables
- Frontend production build
- Nginx configuration
- PM2 process management
- Domain and HTTPS configuration

Ensure production environment variables and database migrations are configured before deploying new features.

## Author

Developed as a full-stack web development project.

---

**YumYard — Your food, your way! 🍕**
