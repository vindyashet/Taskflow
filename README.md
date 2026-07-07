# TaskFlow

> A secure, modern, full-stack task management dashboard for personal productivity.

TaskFlow is a modern web application that allows users to securely register, log in, and organize their daily workflows. The application uses JWT-based authentication to isolate and protect user data and provides a responsive, high-end dashboard for creating, reading, updating, searching, filtering, and deleting tasks. The project is designed with scalability, resilience, and visual excellence in mind.

---

## 🚀 Key Features

* 🔐 **Secure User Authentication**: Custom user registration and login using JWT (JSON Web Tokens) and password hashing with `bcryptjs`.
* 🛡️ **Protected Workspaces**: Route guards prevent unauthorized users from accessing the Dashboard or Profile settings.
* 📋 **Full Task CRUD**: Intuitive card layout to create, view, modify, and delete tasks.
* 🔍 **Real-time Search & Filtering**: Instantly search task titles and descriptions, or filter tasks by status tabs (*Pending, In Progress, Completed*).
* ⚙️ **Profile Management**: Update user profile information securely.
* 🎨 **Premium Glassmorphic Design**: Customized Slate/Indigo theme with smooth keyframe micro-animations, color-coded badges, loading spinners, and custom scrolls.
* 🔌 **Database Resilience Fallback**: Auto-detects MongoDB availability. If disconnected, it seamlessly switches to a local file database persistence so the application remains 100% functional and testable out-of-the-box.

---

## 🛠️ Tech Stack

### Frontend
* **React 19 + Vite** — High-performance frontend compilation & Hot Module Replacement (HMR).
* **Tailwind CSS v3** — Utility-first responsive design framework.
* **React Router v6** — Client-side declarative routing.
* **Axios** — HTTP client with interceptors for auth headers and session expiration checks.

### Backend
* **Node.js + Express.js** — Modular REST API design.
* **JSON Web Tokens (JWT)** — Session credentials security.
* **Bcryptjs** — Platform-independent secure password hashing.

### Database
* **Mongoose + MongoDB Atlas** — Document-oriented primary cloud database.
* **File-based Fallback** — Persistent JSON file database (`backend/data/db_fallback.json`) when MongoDB is offline.

---

## 📁 Folder Structure

```text
TaskFlow/
├── package.json               # Root orchestrator package configuration
├── postman_collection.json    # Postman collection for API endpoints testing
├── README.md                  # Project documentation
├── backend/
│   ├── package.json           # Backend dependencies configuration
│   ├── .env                   # Local environment variables
│   ├── .env.example           # Variables template
│   └── src/
│       ├── index.js           # Server bootloader and routes configuration
│       ├── config/            # Mongoose connections
│       ├── controllers/       # Registration, Login, and Tasks controllers
│       ├── middleware/        # JWT validator and form input validation rules
│       ├── models/            # Mongoose Schema models
│       ├── services/          # Data Access layer (handles DB vs JSON switches)
│       └── utils/             # Database file read/write helper
└── frontend/
    ├── package.json           # Frontend dependencies configuration
    ├── index.html             # Main entry HTML template with Google Fonts
    ├── tailwind.config.js     # Tailwind design config
    ├── postcss.config.js      # PostCSS config
    └── src/
        ├── main.jsx           # App mounting entry point
        ├── App.jsx            # Router and layout wiring
        ├── index.css          # Styling declarations & glassmorphic system
        ├── components/        # Protected/Guest Route guards, Spinner, Navbar, TaskCard, TaskFormModal, Toast
        ├── context/           # AuthContext managing user sessions and fallback indicators
        ├── pages/             # Login, Register, Dashboard, Profile views
        └── services/          # Axios HTTP client configuration
```

---

## ⚙️ Setup and Installation

### Prerequisites
* **Node.js** (v18.0.0 or higher recommended)
* **NPM** (v9.0.0 or higher)
* **MongoDB** (Optional - Fallback database starts automatically if local or Atlas instance is not running)

### Quick Start (Run Both Concurrently)

1. Clone or navigate to the project directory:
   ```bash
   cd TaskFlow
   ```

2. Install all dependencies (Root, Backend, and Frontend):
   ```bash
   npm install && npm run install-all
   ```

3. Configure Environment Variables:
   * Copy the example configuration in the backend:
     ```bash
     cp backend/.env.example backend/.env
     ```
   * *Note: The application has pre-configured defaults for local port (`5001`) and JWT secret. You do not need to edit this file to run in fallback mode!*

4. Run the Dev Servers concurrently:
   ```bash
   npm run dev
   ```

5. Access the application:
   * **Frontend Dashboard**: [http://localhost:5173](http://localhost:5173)
   * **Backend REST API Health**: [http://localhost:5001/api/health](http://localhost:5001/api/health)

---

## 🧪 Running Automated API Tests

We have included a pure Node.js automated test script that runs inside the terminal and tests all backend endpoints end-to-end (signup, login, profile fetch, profile update, task CRUD, filtering, search, and deletion).

Make sure the server is running (`npm run dev`), then open a new terminal tab and run:
```bash
node backend/src/test_api.js
```

---

## 📈 Scaling Frontend-Backend Integration for Production

For a production-ready cloud deployment, the architecture should scale to handle high traffic, minimize latency, and resolve security risks. Here is the blueprint for scaling:

### 1. Hardening Authentication Security
* **HttpOnly Cookies**: Rather than storing JWT tokens in `localStorage` (which is vulnerable to Cross-Site Scripting (XSS) attacks), transition to storing JWT tokens in a secure, signed `httpOnly` cookie with `SameSite=Strict` and `Secure` attributes enabled.
* **Token Rotation**: Implement a dual-token system using short-lived access tokens (e.g. 15 minutes) and long-lived refresh tokens stored securely in the database to enable silent background session refreshes.

### 2. Enhancing Backend Performance
* **Horizontal Scaling (Stateless Nodes)**: Keep the Node.js/Express.js backend completely stateless. Deploy backend containers (e.g., using Docker and Kubernetes) behind an Application Load Balancer (like AWS ALB or Nginx) to distribute traffic round-robin.
* **API Gateway & Rate Limiting**: Introduce an API Gateway (e.g., Kong, AWS API Gateway) to manage rate limiting (`express-rate-limit` for endpoints protection) to defend against DDoS attacks.
* **Clustered Nodes**: Utilize Node's native `cluster` module or a process manager like PM2 in production to run multiple node workers matching the CPU core count.

### 3. Database Scaling (MongoDB Atlas)
* **Read Replicas**: Configure a MongoDB Atlas Replica Set. Direct write operations to the primary node and distribute read queries across secondary read replicas.
* **Indexing**: Create compound index keys in MongoDB for user queries, specifically:
  * `{ user: 1, status: 1 }`
  * `{ user: 1, createdAt: -1 }`
  This speeds up filtered dashboard loading operations from $O(N)$ to $O(\log N)$.
* **Caching Layer**: Deploy a Redis cache cluster. Cache frequently accessed queries like active task lists. Invalidate the cache whenever a write/update operation is performed on tasks.

### 4. Frontend Optimization & CDN Distribution
* **Static Assets Caching**: Build the frontend bundle using `npm run build` and host the static files on a global Content Delivery Network (CDN) like AWS CloudFront, Vercel, or Cloudflare.
* **Code Splitting**: Leverage React's `lazy` and `Suspense` modules to split routes dynamically. Instead of loading the entire app bundle on the first load, load `/login`, `/dashboard`, and `/profile` assets only as the user visits them.
