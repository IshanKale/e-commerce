import express from 'express'
import cors from 'cors'
import connect from './config/config.js'
import authRouter from './routes/auth-route.js'
import productRouter from './routes/product-route.js'
import orderRouter from './routes/order-route.js'
import paymentRouter from './routes/payment-route.js'

const app = express()

app.use(cors());
app.use(express.json());

// Request logger middleware
app.use((req, res, next) => {
  console.log(`[API LOG] - ${req.method} ${req.url}`);
  next();
});

// API Routes
app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/orders", orderRouter);
app.use("/api/payment", paymentRouter);

// Set port to 5000 to match the frontend's expected API Base URL
const PORT = 5000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`)
    connect();
})

// Auth:

// POST /api/auth/register → returns { token, name, email, role }
// POST /api/auth/login → returns { token, name, email, role }
// PUT /api/auth/profile → returns { message, user }

// Products:

// GET /api/products (with query params search, category) → returns array of products
// GET /api/products/:id → returns single product
// POST /api/products (admin) → creates product
// PUT /api/products/:id (admin) → updates product
// DELETE /api/products/:id (admin) → deletes product

// Payment:

// POST /api/payment/create-order → returns { id, amount, currency }
// POST /api/payment/verify → returns { success, message, paymentId }

// Orders:

// POST /api/orders → creates order
// GET /api/orders/my → user orders
// GET /api/orders (admin) → all orders
// GET /api/orders/:id → single order
// PUT /api/orders/:id/status (admin) → update status