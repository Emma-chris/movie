# Auth Routes Setup - Complete Solution

## Problem

Frontend sends `POST http://localhost:5000/auth/signup` but gets **404 Not Found**.

## Root Cause

The backend had auth routes registered at `/api/auth`, but the frontend was calling `/auth` (without the `/api` prefix).

## ✅ Solution

### 1. Auth Routes (`routes/auth.ts`)

```typescript
import { Router } from "express";
import { signup, login } from "../controllers/authController";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);

export default router;
```

**Explanation:**

- Defines two routes: `/signup` and `/login`
- These are relative to wherever the router is mounted
- Imports controller functions from `authController.ts`

---

### 2. Auth Controller (`controllers/authController.ts`)

```typescript
import { Request, Response } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User";

/**
 * Signup - Create new user account
 * @route POST /auth/signup
 * @access Public
 */
export const signup = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Check if user already exists
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: "User already exists" });
    }

    // Hash password
    const hashed = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({ email, password: hashed });

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    return res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Signup error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

/**
 * Login - Authenticate existing user
 * @route POST /auth/login
 * @access Public
 */
export const login = async (req: Request, res: Response): Promise<Response> => {
  try {
    const { email, password } = req.body;

    // Validate input
    if (!email || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required" });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET || "secret",
      { expiresIn: "7d" }
    );

    return res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
```

**Key Improvements:**

- ✅ Added input validation
- ✅ Explicit `Promise<Response>` return type
- ✅ Consistent `return` statements
- ✅ Better error logging
- ✅ JSDoc comments

---

### 3. App Configuration (`app.ts`)

```typescript
import express from "express";
import morgan from "morgan";
import helmet from "helmet";
import cors from "cors";
import authRoutes from "./routes/auth";
import favoritesRoutes from "./routes/favorites";
import searchRoutes from "./routes/search";

const app = express();

// Middleware
app.use(helmet());
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

// API routes (with /api prefix)
app.use("/api/auth", authRoutes);
app.use("/api/favorites", favoritesRoutes);
app.use("/api/search", searchRoutes);

// Public routes (no /api prefix) to support frontends that call without /api
app.use("/search", searchRoutes);
import {
  getPublicFavorites,
  addPublicFavorite,
  deletePublicFavorite,
} from "./controllers/favoritesController";
import { optionalAuth } from "./middleware/auth";
app.get("/favorites", optionalAuth, getPublicFavorites);
app.post("/favorites", optionalAuth, addPublicFavorite);
app.delete("/favorites/:id", optionalAuth, deletePublicFavorite);

// Public auth routes (no /api prefix)
app.use("/auth", authRoutes);

app.get("/", (req, res) => res.json({ message: "Movie Discovery API" }));

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ message: "Not Found" });
});

// Error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ message: err.message || "Internal server error" });
});

export default app;
```

**Explanation:**

- Line 16: Registers auth routes at `/api/auth` → `/api/auth/signup`, `/api/auth/login`
- Line 30: Registers auth routes at `/auth` → `/auth/signup`, `/auth/login`
- Both routes work! Frontend can call either endpoint

---

### 4. Server Entry Point (`index.ts`)

```typescript
import dotenv from "dotenv";
dotenv.config();

import app from "./app";
import connectDB from "./config/db";

const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to DB", err);
    process.exit(1);
  });
```

---

## Available Endpoints

### With `/api` prefix:

- `POST http://localhost:5000/api/auth/signup`
- `POST http://localhost:5000/api/auth/login`

### Without `/api` prefix:

- `POST http://localhost:5000/auth/signup` ✅ **Now works!**
- `POST http://localhost:5000/auth/login` ✅ **Now works!**

---

## Frontend Usage

### Signup Request

```typescript
const signup = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/auth/signup", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Signup failed");
    }

    // Store token
    localStorage.setItem("token", data.token);

    return data;
  } catch (error) {
    console.error("Signup error:", error);
    throw error;
  }
};
```

### Login Request

```typescript
const login = async (email: string, password: string) => {
  try {
    const response = await fetch("http://localhost:5000/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Login failed");
    }

    // Store token
    localStorage.setItem("token", data.token);

    return data;
  } catch (error) {
    console.error("Login error:", error);
    throw error;
  }
};
```

---

## Response Examples

### Success Response (201 for signup, 200 for login)

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "email": "user@example.com"
  }
}
```

### Error Responses

**400 - User Already Exists**

```json
{
  "message": "User already exists"
}
```

**400 - Invalid Credentials**

```json
{
  "message": "Invalid credentials"
}
```

**400 - Missing Fields**

```json
{
  "message": "Email and password are required"
}
```

**500 - Server Error**

```json
{
  "message": "Server error"
}
```

---

## JWT Authentication Flow

1. **User signs up or logs in**

   - Frontend sends email + password
   - Backend validates and creates/finds user
   - Backend generates JWT token with user ID

2. **Frontend stores token**

   ```typescript
   localStorage.setItem("token", data.token);
   ```

3. **Frontend includes token in subsequent requests**

   ```typescript
   fetch("http://localhost:5000/favorites", {
     headers: {
       Authorization: `Bearer ${token}`,
     },
   });
   ```

4. **Backend verifies token**
   - Auth middleware extracts token from header
   - Verifies signature using JWT_SECRET
   - Attaches user ID to `req.userId`

---

## Testing

### Using curl

**Signup:**

```bash
curl -X POST http://localhost:5000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

**Login:**

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Using Postman

1. Create new POST request
2. URL: `http://localhost:5000/auth/signup`
3. Headers: `Content-Type: application/json`
4. Body (raw JSON):
   ```json
   {
     "email": "test@example.com",
     "password": "password123"
   }
   ```
5. Send request
6. Copy token from response

---

## Environment Variables

Make sure your `.env` file includes:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/movie-app
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
TMDB_API_KEY=your-tmdb-api-key
```

---

## Summary

✅ **Fixed:** Added public auth routes at `/auth` (without `/api` prefix)  
✅ **Works:** Frontend can now call `POST http://localhost:5000/auth/signup`  
✅ **Clean:** TypeScript with proper types and error handling  
✅ **Secure:** JWT authentication with bcrypt password hashing  
✅ **Flexible:** Both `/auth` and `/api/auth` endpoints work
