import { Router } from "express";
import authMiddleware, { adminMiddleware } from "../middleware/auth-middleware.js";
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductReviews,
  createProductReview,
  getAdminProducts
} from "../controller/product-controller.js";

const productRouter = Router();

productRouter.get("/admin/all", authMiddleware, adminMiddleware, getAdminProducts);
productRouter.get("/", getProducts);
productRouter.get("/:id", getProductById);
productRouter.post("/", authMiddleware, adminMiddleware, createProduct);
productRouter.put("/:id", authMiddleware, adminMiddleware, updateProduct);
productRouter.delete("/:id", authMiddleware, adminMiddleware, deleteProduct);

productRouter.get("/:id/reviews", getProductReviews);
productRouter.post("/:id/reviews", authMiddleware, createProductReview);

export default productRouter;
