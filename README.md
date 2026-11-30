# YumYard 🍔

YumYard is a full-stack food ordering web application built with React, Node.js, Express, and PostgreSQL. It allows customers to explore food items, manage their carts, place orders, and track their order history. It also includes an admin dashboard for managing food items, categories, and customer orders.

## Features

### Customer
- User registration and login
- Browse food items and categories
- Add and remove items from cart
- Place food orders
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

Create a `.env` file inside the `Server` folder and configure your database, authentication, Cloudinary, and email credentials.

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

- PostgreSQL database connection
- JWT authentication
- Cloudinary image storage
- Email service configuration
- Frontend API URL

Keep all actual credentials and secret keys inside environment files. Never commit `.env` files to GitHub.

## Database

YumYard uses PostgreSQL to store application data, including user accounts, food items, categories, orders, delivery addresses, and notifications.

## Deployment

Deployment instructions and live application links will be added after production deployment.

## Author

Developed as a full-stack web development project.

---

**YumYard — Your food, your way! 🍕**
