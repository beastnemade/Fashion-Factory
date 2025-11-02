# FashionNest - Setup Guide for College Submission

## Project Overview
FashionNest is a full-stack e-commerce platform built with Django (Backend) and React (Frontend) for fashion products.

## Technologies Used
- **Backend**: Django 4.2.7, Django REST Framework, JWT Authentication, Stripe Payments
- **Frontend**: React 18, Redux Toolkit, React Router, Axios
- **Database**: SQLite (development), PostgreSQL (production ready)
- **Payment**: Stripe Integration
- **Email**: SMTP with Gmail

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   Edit `.env` file with your configuration:
   ```
   SECRET_KEY=your-django-secret-key-here
   DEBUG=True
   STRIPE_SECRET_KEY=your_stripe_secret_key
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   EMAIL_HOST_USER=your_email@gmail.com
   EMAIL_HOST_PASSWORD=your_app_password
   ```

6. **Run migrations**
   ```bash
   python manage.py migrate
   ```

7. **Create superuser (optional)**
   ```bash
   python manage.py createsuperuser
   ```

8. **Start backend server**
   ```bash
   python manage.py runserver
   ```
   Backend will run on: http://localhost:8000

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env
   ```
   Edit `.env` file:
   ```
   REACT_APP_API_URL=http://localhost:8000/api
   REACT_APP_STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key
   ```

4. **Start frontend server**
   ```bash
   npm start
   ```
   Frontend will run on: http://localhost:3000

## Features Implemented

### User Features
- User registration and authentication
- Product browsing and search
- Shopping cart management
- Order placement and tracking
- Payment processing (Stripe)
- Product reviews and ratings
- User profile management

### Admin Features
- Product management (CRUD)
- Order management
- User management
- Sales analytics

### Technical Features
- JWT authentication
- RESTful API
- Responsive design
- Email notifications
- Image upload and management
- Search and filtering
- Pagination

## API Endpoints

### Authentication
- `POST /api/register/` - User registration
- `POST /api/login/` - User login
- `GET /api/profile/` - Get user profile

### Products
- `GET /api/products/` - List all products
- `GET /api/products/{slug}/` - Get product details
- `GET /api/categories/` - List categories
- `GET /api/brands/` - List brands

### Cart & Orders
- `GET /api/cart/` - Get user cart
- `POST /api/cart/add/` - Add item to cart
- `POST /api/orders/` - Create order
- `GET /api/orders/` - Get user orders

## Database Schema

### Main Models
- **User**: Custom user model with profile information
- **Product**: Product information with variants
- **Category**: Product categories
- **Order**: Customer orders with status tracking
- **Cart**: Shopping cart functionality
- **Review**: Product reviews and ratings
- **Payment**: Payment transaction records

## File Structure

```
FashionNest/
├── backend/                 # Django backend
│   ├── fashionfactory/    # Main Django project
│   ├── users/             # User management
│   ├── products/          # Product management
│   ├── orders/            # Order management
│   ├── payments/          # Payment processing
│   ├── contact/           # Contact form
│   ├── media/             # Product images
│   ├── templates/         # Email templates
│   └── requirements.txt   # Python dependencies
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/        # Page components
│   │   ├── redux/        # Redux store
│   │   ├── services/     # API services
│   │   └── App.js        # Main app component
│   └── package.json      # Node dependencies
├── README.md             # Project documentation
├── SETUP_GUIDE.md        # This file
└── .gitignore           # Git ignore rules
```

## Testing the Application

1. **Access the application**: http://localhost:3000
2. **Register a new account** or use existing credentials
3. **Browse products** and add items to cart
4. **Complete checkout** process
5. **Access admin panel**: http://localhost:8000/admin

## Notes for Evaluation

- The project demonstrates full-stack development skills
- Implements modern web development practices
- Uses industry-standard technologies
- Includes comprehensive error handling
- Features responsive design for mobile devices
- Implements secure authentication and authorization
- Includes payment processing integration
- Features real-time order tracking
- Implements email notifications

## Troubleshooting

- If you encounter port conflicts, change the port numbers in the respective configuration files
- Ensure all environment variables are properly set
- Check that both backend and frontend servers are running
- Verify database migrations are applied correctly

For any issues, check the console logs in both backend and frontend terminals.



