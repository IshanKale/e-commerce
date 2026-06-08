import Product from "../model/product.js";
import Review from "../model/review.js";
import Order from "../model/order.js";

export async function getProducts(req, res) {
  try {
    const { search, category, page = 1, limit = 12 } = req.query;
    let filter = {};

    if (category) {
      // Use regex for case-insensitive exact match
      filter.category = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    if (search) {
      const q = search.toLowerCase();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } }
      ];
    }

    const pageNum = parseInt(page, 10);
    const limitNum = parseInt(limit, 10);
    const skip = (pageNum - 1) * limitNum;

    const totalProducts = await Product.countDocuments(filter);
    
    // Sort logic: First sort by stock descending (inStock goes to top, out of stock (0) goes to bottom)
    // Then sort by newest created
    const products = await Product.find(filter)
      .sort({ stock: -1, createdAt: -1 })
      .skip(skip)
      .limit(limitNum);
    
    // Obfuscate exact stock numbers for public API
    const safeProducts = products.map(p => {
      const doc = p.toObject();
      doc.inStock = doc.stock > 0;
      delete doc.stock;
      return doc;
    });

    const totalPages = Math.ceil(totalProducts / limitNum);

    res.json({
      products: safeProducts,
      totalPages,
      currentPage: pageNum,
      totalProducts
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "The product you seek does not exist." });
    }

    const doc = product.toObject();
    doc.inStock = doc.stock > 0;
    delete doc.stock;

    res.json(doc);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function getAdminProducts(req, res) {
  try {
    const products = await Product.find({ owner: req.userId }).sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function createProduct(req, res) {
  try {
    const { name, price, description, category, image, images, stock } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ message: "Please specify product name, price, and category." });
    }

    const newProduct = new Product({
      owner: req.userId,
      name,
      price: Number(price),
      description: description || "Product summary details.",
      category,
      image: image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500",
      images: Array.isArray(images) ? images : [],
      stock: stock !== undefined ? Number(stock) : 10
    });

    await newProduct.save();
    res.status(201).json(newProduct);
  } catch (err) {
    console.error("CREATE PRODUCT ERROR:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function updateProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product to edit was not found." });
    }

    if (product.owner && product.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Forbidden: You can only edit your own products." });
    }

    const { name, price, description, category, image, images, stock } = req.body;

    if (name) product.name = name;
    if (price !== undefined) product.price = Number(price);
    if (description !== undefined) product.description = description;
    if (category) product.category = category;
    if (image) product.image = image;
    if (images !== undefined) product.images = Array.isArray(images) ? images : [];
    if (stock !== undefined) product.stock = Number(stock);

    await product.save();
    res.json(product);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function deleteProduct(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product to delete was not found." });
    }

    if (product.owner && product.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: "Forbidden: You can only delete your own products." });
    }

    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted successfully" });
} catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function getProductReviews(req, res) {
  try {
    const reviews = await Review.find({ product: req.params.id }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function createProductReview(req, res) {
  try {
    const productId = req.params.id;
    const { rating, comment } = req.body;

    if (!rating || !comment) {
      return res.status(400).json({ message: "Please provide a rating and comment." });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found." });
    }

    // Check if user has purchased the item and it's delivered
    // Find an order by this user that contains the product and is 'Delivered'
    const order = await Order.findOne({
      user: req.userId,
      status: "Delivered",
      "items._id": productId
    });

    if (!order) {
      return res.status(400).json({ message: "You can only review products you have purchased and received." });
    }

    // Check if user already reviewed this product
    const alreadyReviewed = await Review.findOne({
      user: req.userId,
      product: productId
    });

    if (alreadyReviewed) {
      return res.status(400).json({ message: "You have already reviewed this product." });
    }

    // Create review
    const review = new Review({
      user: req.userId,
      name: req.user ? req.user.name : "User",
      product: productId,
      rating: Number(rating),
      comment
    });

    // We might need user's name. We can fetch it if req.user is not populated
    if (!req.user || !req.user.name) {
      import("../model/user.js").then(async ({ default: User }) => {
        const u = await User.findById(req.userId);
        if (u) {
          review.name = u.name;
        }
        await review.save();
        updateProductRating(productId, product);
      });
      res.status(201).json({ message: "Review added successfully" });
      return;
    }

    await review.save();
    
    // Update product rating
    await updateProductRating(productId, product);

    res.status(201).json(review);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

async function updateProductRating(productId, product) {
  const reviews = await Review.find({ product: productId });
  const numReviews = reviews.length;
  const rating = reviews.reduce((acc, item) => item.rating + acc, 0) / numReviews;
  
  product.rating = Number(rating.toFixed(1));
  product.numReviews = numReviews;
  await product.save();
}
