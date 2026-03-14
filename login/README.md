# Login System

React + Node.js/Express login system with Signup, Login, and Forget Password pages.

## Setup

### Backend (Node.js/Express)

```bash
cd login/server
npm install
npm start
```

Server runs on `http://localhost:5000`

### Frontend (React)

```bash
cd login/client
npm install
npm run dev
```

App runs on `http://localhost:5173`

## Features

### Sign Up Page
- **Login ID**: Unique, 6–12 characters (alphanumeric)
- **Email**: Unique, no duplicates in database
- **Password**: Min 8 characters, at least one lowercase, one uppercase, one special character
- Creates user record in SQLite database on signup

### Login Page
- Validates credentials against database
- Shows "Invalid Login Id or Password" on mismatch
- Sign Up link → navigates to Sign Up page
- Forget Password? link → navigates to Forget Password page

### Forget Password Page
- Placeholder form for password reset (ready for future implementation)
