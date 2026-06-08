import { Router } from 'express';
import authMiddleware from '../middleware/auth-middleware.js';

const paymentRouter = Router();

let payOrdersStore = new Map();

// POST /api/payment/create-order
paymentRouter.post('/create-order', authMiddleware, (req, res) => {
  const { amount } = req.body;
  if (!amount) {
    return res.status(400).json({ message: "Please supply transaction amount totals" });
  }

  const razorId = `rzp_order_${Math.floor(Math.random() * 10000000)}`;
  payOrdersStore.set(razorId, {
    id: razorId,
    amount: amount,
    status: "created"
  });

  res.json({
    id: razorId,
    amount: amount,
    currency: "INR"
  });
});

// POST /api/payment/verify
paymentRouter.post('/verify', authMiddleware, (req, res) => {
  const { razorpay_order_id, razorpay_payment_id } = req.body;
  if (!razorpay_order_id) {
    return res.status(400).json({ message: "Missing razorpay payment logs verification" });
  }

  res.json({
    success: true,
    message: "Transaction authorized successfully",
    paymentId: razorpay_payment_id || `pay_mock_${Date.now()}`
  });
});

export default paymentRouter;
