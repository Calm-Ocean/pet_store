# Paws Store — MERN Stack Pet Ecommerce Platform

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) web application for adopting companion pets and shopping for curated pet food, accessories, and care essentials. Built with an ocean-blue React + Vite storefront, persistent user carts and wishlists, multi-method checkout payments, a pet-care blog journal, and an Admin Inventory Studio.

---

## Tech Stack

- **Frontend**: React 18, Vite 5, Axios, Lucide React, CSS3 (Ocean-Blue Design System)
- **Backend**: Node.js, Express 4, Mongoose 8, Multer / Multer-S3
- **Database**: MongoDB (`mern_app`)
- **Authentication**: Local JWT (`jsonwebtoken` + `bcryptjs`) with optional Firebase Admin SDK token verification
- **Media Storage**: Local static upload fallback (`/uploads`) with optional AWS S3 integration

---

## Key Features

- **Adoptable Companions & Pet Supplies Catalog**: Browse vaccinated cats and dogs alongside categorized supplies (**Pet Food**, **Accessories**, and **Medicines & Care**).
- **Real-Time Search & Filtering**: Filter listings instantaneously by category and search terms, with detailed specification modals showing vaccinations, temperament, benefits, and offers.
- **Persistent Cart & Wishlist**: Server-backed cart and wishlist stored per user in MongoDB with quantity steppers and instant removal.
- **Checkout & Multi-Mode Payment**: Supports **UPI** (with automatic **5% instant discount**), **Credit / Debit Card**, and **Cash on Delivery (COD)**, generating unique transaction IDs and updating order history.
- **Informational Pages**: Dedicated **About Us** overview, **Blogs** journal with category filters and full-article reader modal, and verified customer testimonials.
- **Admin Inventory Studio**: Role-protected dashboard (`role: "admin"`) to add or delete pets, create/edit/delete products (via file upload or image URL), and manage testimonials and blog posts.

---

## Project Structure

```text
Pet-Store-MERN-Stack-Project-main/
├── ecommerce-backend/
│   ├── controllers/        # Business logic (pet, product, user, order, testimonial)
│   ├── middleware/         # Dual JWT/Firebase auth, ObjectId validation, Multer upload
│   ├── models/             # Mongoose schemas (User, Pet, Product, Order, Testimonial, Blog)
│   ├── routes/             # REST API endpoints (/api/auth, /api/pet, /api/product, etc.)
│   ├── .env.example        # Environment variable template
│   ├── package.json
│   ├── seed.js             # Idempotent database & SVG asset seeder
│   └── server.js           # Express server entrypoint
├── ecommerce-client/
│   ├── src/
│   │   ├── components/     # Navbar, ListingCard, ItemDetailModal, AuthModal, PaymentModal,
│   │   │                   # AdminPanel, AboutPage, BlogsPage
│   │   ├── styles/         # theme.css (ocean-blue palette & responsive layout)
│   │   ├── utils/          # api.js (Axios client with Bearer token interceptor)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Local Setup & Installation

### Prerequisites

- **Node.js** (v18+)
- **MongoDB** running locally (`mongodb://localhost:27017`) or a MongoDB Atlas URI

### 1. Clone the Repository

```bash
git clone https://github.com/Calm-Ocean/pet_store.git
cd pet_store
```

### 2. Configure & Start the Backend

```bash
cd ecommerce-backend
cp .env.example .env
npm install
node seed.js
npm start
```

The API server runs on `http://localhost:3000`. Running `node seed.js` populates sample pets, 12 products (4 in each category), 3 blog articles, 2 testimonials, local SVG assets under `uploads/seed/`, and a demo admin user:

- **Demo Admin Email**: `admin@pawsstore.local`
- **Password**: `admin123`

### 3. Start the Frontend

```bash
cd ../ecommerce-client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## REST API Overview

| Prefix | Endpoints | Access | Description |
| :--- | :--- | :--- | :--- |
| `/api/auth` | `POST /register`, `POST /login`, `GET /me` | Public / Auth | Local registration, JWT login, and session profile |
| `/api/pet` | `GET /`, `GET /:id`, `POST /add`, `PUT /:id`, `DELETE /:id` | Public GET / Auth | Adoptable pet listings CRUD |
| `/api/product` | `GET /`, `GET /:id`, `POST /`, `PUT /:id`, `DELETE /:id` | Public GET / Auth | Store product catalog CRUD |
| `/api/profile` | `GET /cart`, `POST /cart/add`, `PUT /cart/update`, `DELETE /cart/remove` | Auth Required | Shopping cart management |
| `/api/profile` | `GET /wishlist`, `POST /wishlist/add`, `DELETE /wishlist/remove` | Auth Required | Wishlist management |
| `/api/orders` | `POST /payment-intent`, `POST /add`, `GET /` | Auth Required | Payment calculation, order placement, & history |
| `/api/blog` | `GET /`, `POST /`, `DELETE /:id` | Public GET / Auth | Pet-care blog articles |
| `/api/testimonial` | `GET /`, `POST /`, `PUT /:id`, `DELETE /:id` | Public / Admin UI | Customer reviews |

---

## License

This project is open source under the [MIT License](https://opensource.org/licenses/MIT).
