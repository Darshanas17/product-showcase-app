# Product Showcase & Enquiry App

A full-stack web application built with React, Node.js, and SQLite that allows users to browse products, search/filter by category, view detailed product information, and submit product enquiries.

## Features

### Frontend (React)

- **Product Listing**: Responsive grid layout displaying all products with image, name, short description, and price
- **Search & Filter**: Real-time search by product name/description and filter by category
- **Pagination**: Client-side pagination (6 products per page)
- **Product Details Modal**: Click on any product to view extended information, larger image, and detailed description
- **Enquiry Form Modal**: Submit enquiries with client-side validation (name, email, phone, message)
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices
- **Accessible UI**: Semantic HTML, ARIA labels, keyboard navigation support

### Backend (Node.js/Express)

- **REST API Endpoints**:

  - `GET /api/products` - List all products with optional search and category filter
  - `GET /api/products/:id` - Get product details by ID
  - `POST /api/enquiries` - Create a new enquiry (with validation)
  - `GET /api/enquiries` - List all enquiries (for admin purposes)
  - `GET /api/health` - Health check endpoint

- **Validation**: Server-side validation for all inputs (email format, phone number format, required fields)
- **Error Handling**: Comprehensive error responses with meaningful messages
- **Environment Variables**: Configurable port and database path via .env file
- **CORS Support**: Enabled for cross-origin requests

### Database (SQLite)

- **Products Table**: Stores product information (id, name, category, descriptions, price, image_url, created_at)
- **Enquiries Table**: Stores customer enquiries with foreign key relationship to products
- **Sample Data**: 10 pre-populated sample products across 3 categories (Electronics, Storage, Accessories)

## Database Schema

### Products Table

```sql
CREATE TABLE products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  short_desc TEXT,
  long_desc TEXT,
  price DECIMAL(10, 2) NOT NULL,
  image_url TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)
```

### Enquiries Table

```sql
CREATE TABLE enquiries (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  message TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id)
)
```

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**:

   ```bash
   cd backend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Create/Initialize database** (automatic on first server start):

   ```bash
   npm run seed
   ```

   Or just start the server and database will be initialized automatically:

4. **Start the backend server**:
   ```bash
   npm start
   ```
   Server runs on `http://localhost:5000` by default

### Frontend Setup

1. **Open a new terminal and navigate to frontend directory**:

   ```bash
   cd frontend
   ```

2. **Install dependencies**:

   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```
   App opens at `http://localhost:3000` in your browser

## Project Structure

```
product-showcase-app/
├── backend/
│   ├── server.js           # Express server with API endpoints
│   ├── db.js              # Database connection module
│   ├── seed.js            # Database initialization and seeding script
│   ├── package.json       # Backend dependencies
│   ├── .env               # Environment variables
│   └── .gitignore         # Git ignore rules
├── frontend/
│   ├── public/
│   │   └── index.html     # HTML entry point
│   ├── src/
│   │   ├── App.js         # Main React component
│   │   ├── index.js       # React app entry point
│   │   ├── index.css      # Global styles
│   │   └── components/
│   │       ├── ProductList.js           # Product grid component
│   │       ├── ProductDetailsModal.js   # Product details modal
│   │       └── EnquiryModal.js         # Enquiry form modal
│   ├── package.json       # Frontend dependencies
│   └── .gitignore         # Git ignore rules
└── README.md              # This file
```

## Tech Stack

### Frontend

- **React 18** - UI library
- **Axios** - HTTP client for API calls
- **CSS3** - Styling (no external CSS frameworks)

### Backend

- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite3** - Database
- **CORS** - Cross-origin resource sharing
- **body-parser** - JSON request parsing
- **dotenv** - Environment variable management

## Known Issues & Future Improvements

### Known Issues

- Phone placeholder images depend on external service
- No persistent image storage (would need cloud storage)

### Future Improvements

1. **Authentication**: Add JWT-based auth with admin dashboard
2. **Product Management**: Admin panel to add/edit/delete products
3. **Enquiry Management**: Admin dashboard to view, respond, and mark enquiries as resolved
4. **Payment Integration**: Add Stripe/PayPal for direct purchases
5. **Email Notifications**: Send confirmation emails to customers and admin
6. **Advanced Search**: Full-text search, price range filtering, ratings
7. **User Accounts**: Allow users to track their enquiries and purchase history
8. **Analytics**: Track popular products, user behavior, conversion metrics
9. **Image Upload**: Allow users to upload product images instead of using placeholders
10. **Multi-language Support**: Internationalization for global audience

## Environment Variables

### Backend (.env)

```
PORT=5000
DATABASE_PATH=./app.db
NODE_ENV=development
```
