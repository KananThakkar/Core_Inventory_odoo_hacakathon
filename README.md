# 📦 Core Inventory Management System

A full-stack **Inventory Management System** inspired by Odoo, built for the Odoo Hackathon. It provides real-time warehouse, stock, and operations management through a modern dashboard interface.

---

## 🚀 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, React Router v6, Vite, Recharts, Lucide Icons |
| **Backend** | Node.js, Express.js |
| **Database** | Supabase (PostgreSQL + Auth) |
| **Styling** | Tailwind CSS v4, Custom CSS |

---

## ✨ Features

### 🔐 Authentication
- User **Sign Up**, **Login**, and **Forgot Password** flows
- Supabase Auth integration with JWT-based session management
- Role-based access via `profiles` table

### 📊 Dashboard
- **KPI Cards** — Total products, low stock alerts, pending receipts & deliveries
- **Operations Table** — Filterable list of all inventory operations
- **Analytics Charts** — Stock trends, warehouse distribution, incoming vs outgoing

### 📦 Product Management
- Full CRUD for products with SKU, category, unit of measure, and reorder levels
- Initial stock setup on product creation
- Real-time stock tracking per location

### 🏭 Warehouse & Location Management
- Create warehouses with auto-generated default stock locations
- Manage multiple locations per warehouse
- Location-based stock tracking

### 📥 Receipts (Incoming Stock)
- Create multi-line receipt orders with product selection
- Validate receipts to increase stock at destination location
- Cancel draft receipts

### 📤 Delivery Orders (Outgoing Stock)
- Create multi-line delivery orders from source locations
- Validate deliveries to decrease stock at source location
- Cancel draft deliveries

### 🔄 Internal Transfers
- Move stock between locations/warehouses
- Validate transfers to atomically decrease source and increase destination
- Cancel draft transfers

### ⚖️ Inventory Adjustments
- Compare system stock vs physical count
- Apply instant corrections with difference preview
- Automatic stock move recording for audit trail

### 📜 Move History (Stock Ledger)
- Complete timeline of all stock movements
- Filter by product
- Source and destination location details with warehouse names
- Paginated results

### ⚙️ Settings
- Categories management (create & list)
- Units of Measure management (create & list)

---

## 📁 Project Structure

```
Core_Inventory_odoo_hacakathon/
├── backend/
│   ├── config/
│   │   └── supabaseClient.js      # Supabase client initialization
│   ├── controllers/
│   │   ├── authController.js       # Login, signup, forgot password
│   │   ├── dashboardController.js  # KPIs, operations list, analytics
│   │   ├── inventoryController.js  # Receipts, deliveries, transfers, adjustments
│   │   ├── ledgerController.js     # Stock move history with location joins
│   │   ├── productController.js    # Product CRUD with stock normalization
│   │   ├── warehouseController.js  # Warehouse & location CRUD
│   │   ├── categoryController.js   # Category CRUD
│   │   └── uomController.js        # Unit of Measure CRUD
│   ├── middlewares/
│   │   ├── authMiddleware.js       # JWT verification via Supabase
│   │   ├── errorHandler.js         # Global error handler
│   │   └── validationMiddleware.js # Input validation
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   ├── inventoryRoutes.js
│   │   ├── ledgerRoutes.js
│   │   ├── productRoutes.js
│   │   ├── warehouseRoutes.js
│   │   ├── categoryRoutes.js
│   │   └── uomRoutes.js
│   ├── server.js                   # Express app entry point
│   ├── package.json
│   └── .env                        # Supabase credentials
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── dashboard/
│   │   │   │   ├── DashboardLayout.jsx
│   │   │   │   ├── Sidebar.jsx
│   │   │   │   ├── TopBar.jsx
│   │   │   │   ├── KpiCards.jsx
│   │   │   │   ├── OperationsTable.jsx
│   │   │   │   ├── FilterBar.jsx
│   │   │   │   └── AnalyticsCharts.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── ForgotPassword.jsx
│   │   ├── pages/
│   │   │   ├── DashboardHome.jsx
│   │   │   ├── ProductsPage.jsx
│   │   │   ├── ReceiptsPage.jsx
│   │   │   ├── DeliveriesPage.jsx
│   │   │   ├── TransfersPage.jsx
│   │   │   ├── AdjustmentsPage.jsx
│   │   │   ├── MoveHistoryPage.jsx
│   │   │   ├── WarehousesPage.jsx
│   │   │   └── SettingsPage.jsx
│   │   ├── context/
│   │   │   └── DashboardContext.jsx  # Centralized state management
│   │   ├── hooks/
│   │   │   ├── useAuth.jsx           # Auth context & hooks
│   │   │   └── useFormValidation.js   # Form validation hook
│   │   ├── services/
│   │   │   ├── api.js                 # Axios instance
│   │   │   └── inventoryApi.js        # All API calls
│   │   ├── utils/
│   │   │   └── toArray.js             # Supabase UNIQUE FK normalizer
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── .env                           # Backend API URL
│
└── README.md
```

---

## 🗄️ Database Schema

The system uses **Supabase (PostgreSQL)** with the following tables:

| Table | Purpose |
|---|---|
| `profiles` | User profiles linked to Supabase Auth |
| `warehouses` | Physical warehouse locations |
| `locations` | Stock locations within warehouses |
| `categories` | Product categories |
| `unit_of_measure` | Units (kg, pcs, liters, etc.) |
| `products` | Product catalog with SKU, category, UOM |
| `stock` | Current stock per product per location |
| `inventory_operations` | All operations (receipts, deliveries, transfers, adjustments) |
| `inventory_operation_lines` | Product lines within each operation |
| `stock_moves` | Audit log of every stock movement |

### Key Relationships

```
warehouses ──< locations ──< stock >── products
                                         │
products ──< inventory_operation_lines >── inventory_operations
                                              │
products ──< stock_moves (audit trail)        │
                                              │
locations ──< inventory_operations (source & destination)
```

---

## ⚡ Getting Started

### Prerequisites

- **Node.js** v18+
- **npm** v9+
- A **Supabase** project (free tier works)

### 1. Clone the Repository

```bash
git clone https://github.com/KananThakkar/Core_Inventory_odoo_hacakathon.git
cd Core_Inventory_odoo_hacakathon
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Run the database schema (create tables: `warehouses`, `locations`, `categories`, `unit_of_measure`, `products`, `stock`, `inventory_operations`, `inventory_operation_lines`, `stock_moves`, `profiles`)
3. Enable **Email Auth** in Supabase Authentication settings

### 3. Configure Environment Variables

**Backend** (`backend/.env`):
```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your-service-role-key
PORT=5000
```

**Frontend** (`frontend/.env`):
```env
VITE_API_URL=http://localhost:5000/api
```

### 4. Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

### 5. Start the Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

### 6. Open the App

Navigate to **http://localhost:5173** in your browser.

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/signup` | Register a new user |
| `POST` | `/api/auth/login` | Login with email & password |
| `POST` | `/api/auth/forgot-password` | Send password reset email |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/dashboard/summary` | KPI summary data |
| `GET` | `/api/dashboard/operations` | Filtered operations list |
| `GET` | `/api/dashboard/analytics` | Analytics charts data |

### Products
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List all products with stock |
| `GET` | `/api/products/:id` | Get single product |
| `POST` | `/api/products` | Create product |
| `PUT` | `/api/products/:id` | Update product |
| `DELETE` | `/api/products/:id` | Delete product |

### Warehouses & Locations
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/warehouses` | List all warehouses |
| `POST` | `/api/warehouses` | Create warehouse |
| `PUT` | `/api/warehouses/:id` | Update warehouse |
| `DELETE` | `/api/warehouses/:id` | Delete warehouse |
| `GET` | `/api/warehouses/locations` | List all locations |

### Inventory Operations
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/inventory` | List operations (filter: `?type=receipt&status=draft`) |
| `GET` | `/api/inventory/:id` | Get single operation |
| `POST` | `/api/inventory/receipts` | Create receipt |
| `POST` | `/api/inventory/receipts/:id/validate` | Validate receipt |
| `POST` | `/api/inventory/deliveries` | Create delivery |
| `POST` | `/api/inventory/deliveries/:id/validate` | Validate delivery |
| `POST` | `/api/inventory/transfers` | Create transfer |
| `POST` | `/api/inventory/transfers/:id/validate` | Validate transfer |
| `POST` | `/api/inventory/adjustments` | Create adjustment |
| `POST` | `/api/inventory/:id/cancel` | Cancel draft operation |

### Stock Ledger
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/ledger/moves` | Move history (filter: `?product_id=1&page=1&limit=50`) |

### Settings
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/categories` | List categories |
| `POST` | `/api/categories` | Create category |
| `GET` | `/api/uom` | List units of measure |
| `POST` | `/api/uom` | Create unit of measure |

---

## 🔄 Inventory Operation Flow

```
┌──────────┐     Validate      ┌──────────┐
│  Draft   │ ──────────────►   │   Done   │
│ (Created)│                   │(Stock    │
└──────────┘                   │ Updated) │
      │                        └──────────┘
      │ Cancel
      ▼
┌──────────┐
│Cancelled │
│(No stock │
│ change)  │
└──────────┘
```

- **Receipts**: Validate → stock **increases** at destination
- **Deliveries**: Validate → stock **decreases** at source
- **Transfers**: Validate → stock **decreases** at source, **increases** at destination
- **Adjustments**: Applied **immediately** (no draft state)

---

## 👥 Team

Built for the **Odoo Hackathon** by the Core Inventory team.

---

## 📄 License

This project is for hackathon/educational purposes.
