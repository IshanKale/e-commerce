/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const app = express();
const PORT = 3000;

// Parsers for incoming request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * ----------------------------------------------------
 * IN-MEMORY DATA SERVICES (MOCKED SERVICES)
 * ----------------------------------------------------
 */

// Initial seed products
let products = [
  {
    _id: "prod-1",
    name: "Acoustic Pro Wireless Noise-Canceling Headphones",
    price: 14999,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80",
    description: "Immerse yourself in rich, high-fidelity sound. Features hybrid active noise canceling, 40 hours of continuous wireless playback, and plush protein-leather earcups for therapeutic comfort.",
    category: "Electronics",
    stock: 12,
    rating: 4.8
  },
  {
    _id: "prod-2",
    name: "PulseFit GPS Smart Sports Fitness Tracker",
    price: 3499,
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80",
    description: "Monitor your resting heart-rate, active oxygen saturation, steps taken, and spatial GPS routes. Fully water-resistant to 50 meters, with a bright, full-color always-on AMOLED touchscreen.",
    category: "Electronics",
    stock: 25,
    rating: 4.3
  },
  {
    _id: "prod-3",
    name: "Tactile Storm Ergonomic RGB Mechanical Keyboard",
    price: 5999,
    image: "https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=600&q=80",
    description: "Custom mechanical switches offering a satisfying, linear tactile click without the noise. Highlighting per-key customizable dynamic RGB arrays and a solid aircraft-grade anodized aluminum frame.",
    category: "Electronics",
    stock: 8,
    rating: 4.6
  },
  {
    _id: "prod-4",
    name: "AeroView 32\" Ultra-Wide 4K IPS Pro Monitor",
    price: 24999,
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=600&q=80",
    description: "Experience absolute visual clarity. Perfect for video editors and developers, delivering 99% sRGB color spectrum accuracy, dual high-bandwidth premium HDMI pipelines, and anti-glare filtering.",
    category: "Electronics",
    stock: 5,
    rating: 4.7
  },
  {
    _id: "prod-5",
    name: "Nordic Minimalist Solid Oak Writing Study Table",
    price: 8499,
    image: "https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600&q=80",
    description: "Refresh your learning space. Clean, sturdy workstation assembled entirely from premium ethically farmed Northern European solid oak wood. Includes dual discrete slider storage drawers.",
    category: "Furniture",
    stock: 6,
    rating: 4.5
  },
  {
    _id: "prod-6",
    name: "PosturMax Ergonomic Adjustable Mesh Office Chair",
    price: 11200,
    image: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&q=80",
    description: "Engage ergonomic lumbar spine safety support. Highly customizable features include 3D pivot armrests, high tension double-woven breathable back mesh, gas lift height, and dynamic lean tension.",
    category: "Furniture",
    stock: 14,
    rating: 4.4
  },
  {
    _id: "prod-7",
    name: "Siesta Cloud Soft Cushion Velvet Sofa Lounge Armchair",
    price: 18990,
    image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600&q=80",
    description: "Charming living room luxury. Generously cushioned velvet fibers paired with raw organic wooden base framework, adding classic aesthetic vibes to any contemporary residential flat.",
    category: "Furniture",
    stock: 4,
    rating: 4.9
  },
  {
    _id: "prod-8",
    name: "Classic Indigo Denim Trucker Jacket",
    price: 2499,
    image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&q=80",
    description: "Layer up with our classic, heavyweight 100% natural cotton indigo jacket. Built with vintage mental buttons, reinforced double chest-pockets, and clean buttoned-cuff lines.",
    category: "Clothing",
    stock: 30,
    rating: 4.2
  },
  {
    _id: "prod-9",
    name: "SoftTouch Comfort Cotton Lounge Overcast Hoodie",
    price: 1899,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600&q=80",
    description: "Stay cozy all day long. Premium ring-spun ultra-soft cotton lined internally with thermal fleece insulation. Highlights a drawstring adjustable hoodie pouch and custom ribbed wrist-linings.",
    category: "Clothing",
    stock: 22,
    rating: 4.1
  },
  {
    _id: "prod-10",
    name: "StrideAdvance Breathable Athletic Trainer Sneakers",
    price: 4200,
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80",
    description: "Take command of your fitness. Engineered lightweight training runners. Showcases high-rebound shock-absorbing sole tech and breathable microfiber knit mesh shell to keep you Cool.",
    category: "Clothing",
    stock: 15,
    rating: 4.6
  },
  {
    _id: "prod-11",
    name: "HydroHeat Rapid Kettle Premium Stainless Steel",
    price: 1299,
    image: "https://images.unsplash.com/photo-1594212699903-ec8a3cee50f6?w=600&q=80",
    description: "Boil water in under 90 seconds. Features high capacity 1.8-liter premium food-grade stainless steel container, complete with safety auto-shutoff and dry boil thermal heat sensor cuts.",
    category: "Kitchen",
    stock: 18,
    rating: 4.3
  },
  {
    _id: "prod-12",
    name: "CrispSmart Intelligent Air Fryer Cooker",
    price: 7999,
    image: "https://images.unsplash.com/photo-1621972750749-0fbb1abb7736?w=600&q=80",
    description: "Savor roasted deep-fried delicacies with 85% less cooking oils. Smart tech encompasses 8 automated preset culinary options, and a durable dishwasher-friendly Teflon-free frying tray.",
    category: "Kitchen",
    stock: 9,
    rating: 4.7
  }
];

// In-memory users seed list
let users = [
  {
    id: "user-1",
    name: "Jane Smith",
    email: "user@shopnow.demo",
    password: "password123", // For mock demo purposes
    role: "user"
  },
  {
    id: "user-2",
    name: "ShopNow Admin",
    email: "admin@shopnow.demo",
    password: "admin123", // For mock demo purposes
    role: "admin"
  }
];

// In-memory placed orders list
let orders = [
  {
    _id: "ord-1001",
    user: "user-1",
    userName: "Jane Smith",
    shippingAddress: {
      name: "Jane Smith",
      phone: "9876543210",
      address: "Flat 405, Orchid Residency, Koramangala",
      city: "Bengaluru",
      pincode: "560034"
    },
    items: [
      {
        _id: "prod-2",
        name: "PulseFit GPS Smart Sports Fitness Tracker",
        price: 3499,
        quantity: 1,
        image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&q=80"
      }
    ],
    itemsCount: 1,
    subtotal: 3499,
    shippingFee: 50,
    total: 3549,
    status: "Processing",
    paymentId: "pay_mock123abc",
    createdAt: new Date(Date.now() - 36 * 3600000).toISOString() // 1.5 days ago
  },
  {
    _id: "ord-1002",
    user: "user-1",
    userName: "Jane Smith",
    shippingAddress: {
      name: "Jane Smith",
      phone: "9876543210",
      address: "Flat 405, Orchid Residency, Koramangala",
      city: "Bengaluru",
      pincode: "560034"
    },
    items: [
      {
        _id: "prod-11",
        name: "HydroHeat Rapid Kettle Premium Stainless Steel",
        price: 1299,
        quantity: 2,
        image: "https://images.unsplash.com/photo-1594212699903-ec8a3cee50f6?w=600&q=80"
      }
    ],
    itemsCount: 2,
    subtotal: 2598,
    shippingFee: 50,
    total: 2648,
    status: "Delivered",
    paymentId: "pay_mock987xyz",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString() // 5 days ago
  }
];

// Active mock transactions checklist (for Razorpay simulation)
let payOrdersStore = new Map();

/**
 * ----------------------------------------------------
 * API ENDPOINTS IMPLEMENTATION
 * ----------------------------------------------------
 */

// Simple endpoint log middleware list
app.use((req, res, next) => {
  console.log(`[API LOG] - ${req.method} ${req.url}`);
  next();
});

// Helper: JWT verification simulation
const authenticateUser = (req: any, res: any, next: any) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: "Access denied. Auth token missing." });
  }
  
  const token = authHeader.split(' ')[1];
  // Match inside register list or simulated logins
  const foundUser = users.find(u => u.id === token || u.email === token);
  if (!foundUser) {
    return res.status(402).json({ message: "Invalid session token." });
  }
  
  req.user = foundUser;
  next();
};

// Helper: Admin validator simulation
const authenticateAdmin = (req: any, res: any, next: any) => {
  authenticateUser(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden. Admin clearance required." });
    }
    next();
  });
};

/**
 * AUTHENTICATION API
 */

// POST /api/auth/register
app.post('/api/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Please supply name, email and password." });
  }

  // Check collision
  const collision = users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (collision) {
    return res.status(400).json({ message: "An account with this email is already registered." });
  }

  const newUser = {
    id: `user-${Date.now()}`,
    name,
    email: email.toLowerCase(),
    password,
    role: "user"
  };

  users.push(newUser);
  
  // Use email or id as mock token
  res.status(201).json({
    token: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role
  });
});

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: "Please enter your email and password." });
  }

  const target = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
  if (!target) {
    return res.status(401).json({ message: "Invalid email credentials or password." });
  }

  res.json({
    token: target.id,
    name: target.name,
    email: target.email,
    role: target.role
  });
});

// GET /api/auth/me
app.get('/api/auth/me', authenticateUser, (req: any, res) => {
  res.json({
    id: req.user.id,
    name: req.user.name,
    email: req.user.email,
    role: req.user.role
  });
});

// PUT /api/auth/profile
app.put('/api/auth/profile', authenticateUser, (req: any, res) => {
  const { name, oldPassword, newPassword } = req.body;
  const userToUpdate = users.find(u => u.id === req.user.id);
  
  if (!userToUpdate) {
    return res.status(404).json({ message: "User account not found." });
  }

  if (name) {
    userToUpdate.name = name;
  }

  if (newPassword) {
    if (userToUpdate.password !== oldPassword) {
      return res.status(400).json({ message: "Old password does not match current records." });
    }
    userToUpdate.password = newPassword;
  }

  res.json({
    message: "Profile updated successfully",
    user: {
      id: userToUpdate.id,
      name: userToUpdate.name,
      email: userToUpdate.email,
      role: userToUpdate.role
    }
  });
});

/**
 * PRODUCTS API
 */

// GET /api/products
app.get('/api/products', (req, res) => {
  const { search, category } = req.query;
  let matches = [...products];

  if (category) {
    matches = matches.filter(p => p.category?.toLowerCase() === (category as string).toLowerCase());
  }

  if (search) {
    const q = (search as string).toLowerCase();
    matches = matches.filter(p => 
      p.name.toLowerCase().includes(q) || 
      p.description.toLowerCase().includes(q)
    );
  }

  res.json(matches);
});

// GET /api/products/:id
app.get('/api/products/:id', (req, res) => {
  const p = products.find(item => item._id === req.params.id);
  if (!p) {
    return res.status(404).json({ message: "The product you seek does not exist." });
  }
  res.json(p);
});

// POST /api/products (admin only)
app.post('/api/products', authenticateAdmin, (req, res) => {
  const { name, price, description, category, image, stock } = req.body;
  if (!name || !price || !category) {
    return res.status(400).json({ message: "Please specify product name, price, and category." });
  }

  const newProduct = {
    _id: `prod-${Date.now()}`,
    name,
    price: Number(price),
    description: description || "Product summary details.",
    category,
    image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
    stock: stock !== undefined ? Number(stock) : 10,
    rating: 4.5
  };

  products.push(newProduct);
  res.status(201).json(newProduct);
});

// PUT /api/products/:id (admin only)
app.put('/api/products/:id', authenticateAdmin, (req, res) => {
  const targetIdx = products.findIndex(p => p._id === req.params.id);
  if (targetIdx === -1) {
    return res.status(404).json({ message: "Product to edit was not found." });
  }

  const p = products[targetIdx];
  const { name, price, description, category, image, stock } = req.body;

  products[targetIdx] = {
    ...p,
    name: name || p.name,
    price: price !== undefined ? Number(price) : p.price,
    description: description !== undefined ? description : p.description,
    category: category || p.category,
    image: image || p.image,
    stock: stock !== undefined ? Number(stock) : p.stock
  };

  res.json(products[targetIdx]);
});

// DELETE /api/products/:id (admin only)
app.delete('/api/products/:id', authenticateAdmin, (req, res) => {
  const targetIdx = products.findIndex(p => p._id === req.params.id);
  if (targetIdx === -1) {
    return res.status(404).json({ message: "Product to delet was not found." });
  }

  products.splice(targetIdx, 1);
  res.json({ message: "Product deleted successfully" });
});

/**
 * MOCK PAYMENT MODULES
 */

// POST /api/payment/create-order
app.post('/api/payment/create-order', authenticateUser, (req, res) => {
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
app.post('/api/payment/verify', authenticateUser, (req, res) => {
  const { razorpay_order_id, razorpay_payment_id } = req.body;
  if (!razorpay_order_id) {
    return res.status(400).json({ message: "Missing razorpay payment logs verification" });
  }

  // Simply mock the success conditions
  res.json({
    success: true,
    message: "Transaction authorized successfully",
    paymentId: razorpay_payment_id || `pay_mock_${Date.now()}`
  });
});

/**
 * ORDERS MANAGEMENT API
 */

// POST /api/orders
app.post('/api/orders', authenticateUser, (req: any, res) => {
  const { items, shippingAddress, subtotal, shippingFee, total, paymentId } = req.body;
  
  if (!items || items.length === 0 || !shippingAddress) {
    return res.status(400).json({ message: "Order contents or address missing." });
  }

  const itemsCount = items.reduce((sum: number, item: any) => sum + item.quantity, 0);

  const newOrder = {
    _id: `ord-${1000 + orders.length + 1}`,
    user: req.user.id,
    userName: req.user.name,
    shippingAddress,
    items,
    itemsCount,
    subtotal: Number(subtotal),
    shippingFee: Number(shippingFee || 50),
    total: Number(total),
    status: "Processing",
    paymentId: paymentId || `pay_mock_${Date.now()}`,
    createdAt: new Date().toISOString()
  };

  // Deplete stock counts inside current database memory
  items.forEach((orderedItem: any) => {
    const productDef = products.find(p => p._id === orderedItem._id);
    if (productDef) {
      productDef.stock = Math.max(0, productDef.stock - orderedItem.quantity);
    }
  });

  orders.unshift(newOrder); // Add to beginning
  res.status(201).json(newOrder);
});

// GET /api/orders/my
app.get('/api/orders/my', authenticateUser, (req: any, res) => {
  const customerOrders = orders.filter(o => o.user === req.user.id);
  res.json(customerOrders);
});

// GET /api/orders (admin only)
app.get('/api/orders', authenticateAdmin, (req, res) => {
  res.json(orders);
});

// GET /api/orders/:id
app.get('/api/orders/:id', authenticateUser, (req: any, res) => {
  const orderObj = orders.find(o => o._id === req.params.id);
  if (!orderObj) {
    return res.status(404).json({ message: "The order ID supplied does not exist." });
  }

  // Allow either admin or actual order owner to view detail
  if (req.user.role !== 'admin' && orderObj.user !== req.user.id) {
    return res.status(403).json({ message: "Access forbidden. You do not own this order record." });
  }

  res.json(orderObj);
});

// PUT /api/orders/:id/status (admin only)
app.put('/api/orders/:id/status', authenticateAdmin, (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ message: "Please specify status updates" });
  }

  const orderObj = orders.find(o => o._id === req.params.id);
  if (!orderObj) {
    return res.status(404).json({ message: "Order not found" });
  }

  orderObj.status = status;
  res.json(orderObj);
});

/**
 * ----------------------------------------------------
 * VITE MIDDLEWARE SETUP
 * ----------------------------------------------------
 */
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Enable Vite dev middleware on express
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production statics serving
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[ShopNow Server] is up and running on http://localhost:${PORT}`);
  });
}

startServer();
