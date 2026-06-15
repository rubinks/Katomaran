# URL Shortener with Analytics

A complete hackathon-ready URL shortener application with comprehensive analytics, user authentication, and modern SaaS dashboard.

## Features

### Authentication
- User registration and login
- JWT token-based authentication
- Password hashing with bcrypt
- Protected routes
- User profile management
- Logout functionality

### URL Management
- Create short URLs with custom aliases
- Edit destination URLs
- Delete URLs
- URL validation
- Optional expiry dates
- User-specific URL isolation

### Analytics
- Real-time click tracking
- Visit timestamp logging
- Browser detection
- Device detection
- IP address tracking
- Daily click trends (30 days)
- Browser statistics visualization
- Device statistics visualization
- Recent visit history

### QR Code Generation
- Generate QR codes for every URL
- Download QR codes as images

### Dashboard
- Modern SaaS-style interface
- Total URLs count
- Total clicks count
- Active URLs count
- Expired URLs count
- URL management table
- Copy, analytics, and delete actions

## Tech Stack

### Backend
- **Node.js** with Express.js
- **MySQL** database
- **JWT** for authentication
- **bcrypt** for password hashing
- **QRCode** library for QR generation
- **UA-Parser-JS** for browser/device detection

### Frontend
- **React 19** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **Axios** for API calls

## Architecture

```
urlshortener-main/
├── backend/
│   ├── config/
│   │   └── database.js          # MySQL connection pool
│   ├── controllers/
│   │   ├── authController.js    # Authentication logic
│   │   ├── urlController.js     # URL management logic
│   │   └── analyticsController.js # Analytics logic
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication middleware
│   │   └── error.js             # Error handling middleware
│   ├── models/
│   │   ├── User.js              # User model
│   │   ├── URL.js               # URL model
│   │   └── Visit.js             # Visit model
│   ├── routes/
│   │   ├── authRoutes.js        # Authentication routes
│   │   ├── urlRoutes.js         # URL routes
│   │   └── analyticsRoutes.js   # Analytics routes
│   ├── services/
│   │   └── qrService.js         # QR code generation
│   ├── utils/
│   │   ├── userAgent.js         # User agent parsing
│   │   └── validation.js        # Input validation
│   └── server.js                # Main server entry point
├── database/
│   ├── schema.sql               # Database schema
│   └── init.js                  # Database initialization script
├── src/
│   ├── components/
│   │   └── ProtectedRoute.jsx   # Route protection component
│   ├── context/
│   │   └── AuthContext.jsx      # Authentication context
│   ├── pages/
│   │   ├── Home.jsx             # Landing page
│   │   ├── Login.jsx            # Login page
│   │   ├── Signup.jsx           # Signup page
│   │   ├── Dashboard.jsx        # Main dashboard
│   │   ├── Analytics.jsx        # Analytics page
│   │   └── NotFound.jsx         # 404 page
│   ├── services/
│   │   └── api.js               # API service layer
│   ├── main.jsx                 # React entry point
│   └── index.css                # Global styles
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies
├── tailwind.config.js           # Tailwind configuration
└── vite.config.js               # Vite configuration
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### URLs Table
```sql
CREATE TABLE urls (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    original_url TEXT NOT NULL,
    short_code VARCHAR(255) UNIQUE NOT NULL,
    custom_alias VARCHAR(255) UNIQUE,
    click_count INT DEFAULT 0,
    expiry_date TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

### Visits Table
```sql
CREATE TABLE visits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    url_id INT NOT NULL,
    visited_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    browser VARCHAR(255),
    device VARCHAR(255),
    FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
);
```

## API Documentation

### Authentication

#### POST /api/auth/register
Register a new user.

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### POST /api/auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### GET /api/auth/profile
Get current user profile (requires authentication).

**Headers:**
```
Authorization: Bearer jwt_token_here
```

**Response:**
```json
{
  "user": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "created_at": "2024-01-01T00:00:00.000Z"
  }
}
```

### URL Management

#### POST /api/url/create
Create a new short URL (requires authentication).

**Request Body:**
```json
{
  "originalUrl": "https://example.com",
  "customAlias": "my-link",
  "expiryDate": "2024-12-31T23:59:59.000Z"
}
```

**Response:**
```json
{
  "message": "URL created successfully",
  "url": {
    "id": 1,
    "originalUrl": "https://example.com",
    "shortCode": "my-link",
    "customAlias": "my-link",
    "shortUrl": "http://localhost:3306/my-link",
    "expiryDate": "2024-12-31T23:59:59.000Z",
    "clickCount": 0
  }
}
```

#### GET /api/url/all
Get all URLs for the current user (requires authentication).

**Response:**
```json
{
  "urls": [
    {
      "id": 1,
      "user_id": 1,
      "original_url": "https://example.com",
      "short_code": "my-link",
      "custom_alias": "my-link",
      "click_count": 10,
      "expiry_date": null,
      "created_at": "2024-01-01T00:00:00.000Z",
      "updated_at": "2024-01-01T00:00:00.000Z",
      "shortUrl": "http://localhost:3306/my-link"
    }
  ]
}
```

#### GET /api/url/:id
Get a specific URL (requires authentication).

#### PUT /api/url/:id
Update a URL (requires authentication).

**Request Body:**
```json
{
  "originalUrl": "https://new-example.com",
  "expiryDate": "2024-12-31T23:59:59.000Z"
}
```

#### DELETE /api/url/:id
Delete a URL (requires authentication).

#### GET /api/url/:id/qrcode
Generate QR code for a URL (requires authentication).

**Response:**
```json
{
  "qrCode": "data:image/png;base64,..."
}
```

#### GET /api/url/stats
Get dashboard statistics (requires authentication).

**Response:**
```json
{
  "stats": {
    "totalUrls": 10,
    "totalClicks": 100,
    "activeUrls": 8,
    "expiredUrls": 2
  }
}
```

### Analytics

#### GET /api/analytics/url/:id
Get analytics for a specific URL (requires authentication).

**Response:**
```json
{
  "url": {
    "id": 1,
    "originalUrl": "https://example.com",
    "shortCode": "my-link",
    "customAlias": "my-link",
    "clickCount": 10,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "expiryDate": null
  },
  "analytics": {
    "totalClicks": 10,
    "lastVisited": "2024-01-02T12:00:00.000Z",
    "recentVisits": [...],
    "dailyClicks": [...],
    "browserStats": [...],
    "deviceStats": [...]
  }
}
```

### Redirect

#### GET /:shortCode
Redirect to the original URL and track the visit.

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd urlshortener-main
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` with your configuration:
   ```env
   PORT=3306
   DB_HOST=localhost
   DB_PORT=3306
   DB_NAME=url_shortener_db
   DB_USER=root
   DB_PASSWORD=your_password
   JWT_SECRET=your_jwt_secret_key_here
   BASE_URL=http://localhost:3306
   FRONTEND_URL=http://localhost:5173
   ```

4. **Initialize the database**
   ```bash
   node database/init.js
   ```
   
   Or manually run the schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

5. **Start the backend server**
   ```bash
   node backend/server.js
   ```
   
   The server will run on port 3306 (or the port specified in `.env`).

6. **Start the frontend development server**
   ```bash
   npm run dev
   ```
   
   The frontend will run on http://localhost:5173

## Environment Variables

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| PORT | Server port | Yes | 3306 |
| DB_HOST | MySQL host | Yes | localhost |
| DB_PORT | MySQL port | Yes | 3306 |
| DB_NAME | Database name | Yes | url_shortener_db |
| DB_USER | MySQL username | Yes | root |
| DB_PASSWORD | MySQL password | Yes | - |
| JWT_SECRET | JWT secret key | Yes | - |
| BASE_URL | Base URL for short URLs | Yes | http://localhost:3306 |
| FRONTEND_URL | Frontend URL for CORS | Yes | http://localhost:5173 |

## Assumptions

1. **MySQL Database**: The application uses MySQL as the primary database. Ensure MySQL is installed and running before setup.

2. **JWT Secret**: The JWT secret should be a strong, random string in production. Never commit the actual `.env` file to version control.

3. **URL Validation**: The application validates URLs using the native URL constructor. Custom validation can be added in the validation utils.

4. **Expiry Dates**: Expiry dates are optional. If not set, URLs never expire.

5. **Short Codes**: Short codes are 8 characters long by default when no custom alias is provided.

6. **Browser/Device Detection**: Uses UA-Parser-JS library for parsing user agent strings. Detection accuracy depends on the user agent string provided by the client.

7. **IP Address**: The application uses the IP address from the request. In production behind a proxy, you may need to configure trust proxy settings.

## Deployment Guide

### Backend Deployment

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Set production environment variables**
   ```env
   NODE_ENV=production
   PORT=3306
   DB_HOST=your-production-db-host
   DB_PORT=3306
   DB_NAME=url_shortener_db
   DB_USER=your-db-user
   DB_PASSWORD=your-db-password
   JWT_SECRET=your-production-jwt-secret
   BASE_URL=https://your-domain.com
   FRONTEND_URL=https://your-frontend-domain.com
   ```

3. **Run the production server**
   ```bash
   NODE_ENV=production node backend/server.js
   ```

4. **Use a process manager** (recommended for production)
   ```bash
   npm install -g pm2
   pm2 start backend/server.js --name url-shortener
   pm2 startup
   pm2 save
   ```

### Frontend Deployment

1. **Build the frontend**
   ```bash
   npm run build
   ```

2. **Deploy the dist folder** to your hosting service (Vercel, Netlify, AWS S3, etc.)

3. **Configure environment variables** in your hosting platform:
   ```env
   VITE_API_URL=https://your-api-domain.com
   ```

### Database Deployment

1. **Create a production MySQL database**
2. **Run the schema** on the production database
3. **Configure connection** in `.env` with production credentials

### Security Considerations

1. **HTTPS**: Always use HTTPS in production
2. **JWT Secret**: Use a strong, random JWT secret
3. **Database Credentials**: Use strong passwords and limit database user permissions
4. **CORS**: Configure CORS to only allow your frontend domain
5. **Rate Limiting**: Consider implementing rate limiting for API endpoints
6. **Input Validation**: All inputs are validated, but consider adding additional validation based on your requirements
7. **SQL Injection**: The application uses parameterized queries to prevent SQL injection

## Features Implemented

✅ User authentication (signup, login, logout)
✅ JWT token-based authentication
✅ Password hashing with bcrypt
✅ Protected routes
✅ URL shortening with custom aliases
✅ URL validation
✅ Edit destination URLs
✅ Delete URLs
✅ User-specific URL isolation
✅ Click tracking
✅ Visit timestamp logging
✅ Browser detection
✅ Device detection
✅ IP address tracking
✅ Daily click analytics (30 days)
✅ Browser statistics visualization
✅ Device statistics visualization
✅ Recent visit history
✅ QR code generation
✅ QR code download
✅ Expiry date support
✅ Expiry validation
✅ Modern SaaS dashboard UI
✅ Responsive design
✅ Loading states
✅ Error handling
✅ Form validation

## License

ISC

---

This project is a part of a hackathon run by https://katomaran.com
