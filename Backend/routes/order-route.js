import { Router } from 'express';
import authMiddleware, { adminMiddleware } from '../middleware/auth-middleware.js';
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  getOrderById,
  updateOrderStatus
} from '../controller/order-controller.js';

const orderRouter = Router();

// POST /api/orders - place a new order
orderRouter.post('/', authMiddleware, createOrder);

// GET /api/orders/my - get current user's orders
orderRouter.get('/my', authMiddleware, getMyOrders);

// GET /api/orders - get all orders (admin only)
orderRouter.get('/', authMiddleware, adminMiddleware, getAllOrders);

// GET /api/orders/:id - get single order
orderRouter.get('/:id', authMiddleware, getOrderById);

// PUT /api/orders/:id/status - update order status (admin only)
orderRouter.put('/:id/status', authMiddleware, adminMiddleware, updateOrderStatus);

export default orderRouter;
