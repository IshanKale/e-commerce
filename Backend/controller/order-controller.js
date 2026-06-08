import Order from "../model/order.js";
import Product from "../model/product.js";
import User from "../model/user.js";

// POST /api/orders
export async function createOrder(req, res) {
  try {
    const { items, shippingAddress, subtotal, shippingFee, total, paymentId } = req.body;

    if (!items || items.length === 0 || !shippingAddress) {
      return res.status(400).json({ message: "Order contents or address missing." });
    }

    // Validate stock securely before creating order
    for (const orderedItem of items) {
      const productDef = await Product.findById(orderedItem._id);
      if (!productDef) {
        return res.status(404).json({ message: `Product not found.` });
      }
      if (productDef.stock < orderedItem.quantity) {
        return res.status(400).json({ message: `Insufficient stock for ${productDef.name}. Please reduce the quantity and try again.` });
      }
    }

    const itemsCount = items.reduce((sum, item) => sum + item.quantity, 0);

    const newOrder = new Order({
      user: req.userId,
      userName: "User", // Fallback
      shippingAddress,
      items,
      itemsCount,
      subtotal: Number(subtotal),
      shippingFee: Number(shippingFee || 50),
      total: Number(total),
      status: "Processing",
      paymentId: paymentId || `pay_mock_${Date.now()}`
    });

    // Populate userName properly
    const userDoc = await User.findById(req.userId);
    if(userDoc) newOrder.userName = userDoc.name;

    await newOrder.save();

    // Deplete stock counts
    for (const orderedItem of items) {
      const productDef = await Product.findById(orderedItem._id);
      if (productDef) {
        productDef.stock = Math.max(0, productDef.stock - orderedItem.quantity);
        await productDef.save();
      }
    }

    res.status(201).json(newOrder);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

// GET /api/orders/my
export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({ user: req.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

// GET /api/orders (admin only)
export async function getAllOrders(req, res) {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

// GET /api/orders/:id
export async function getOrderById(req, res) {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "The order ID supplied does not exist." });
    }

    // Check ownership. Only the owner or an admin can view it.
    if (order.user.toString() !== req.userId.toString()) {
      const u = await User.findById(req.userId);
      if (!u || u.role !== 'admin') {
        return res.status(403).json({ message: "Access forbidden. You do not own this order record." });
      }
    }

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

// PUT /api/orders/:id/status (admin only)
export async function updateOrderStatus(req, res) {
  try {
    const { status } = req.body;
    if (!status) {
      return res.status(400).json({ message: "Please specify status updates" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}
