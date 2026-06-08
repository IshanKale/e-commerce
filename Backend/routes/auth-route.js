import { Router } from "express";
import {
  getMe,
  register,
  login,
  refreshToken,
  logout,
  updateProfile,
} from "../controller/auth-controller.js";
import authMiddleware from "../middleware/auth-middleware.js";

const authRouter = Router();

authRouter.post("/register", register);
authRouter.post("/login", login);
authRouter.post("/refresh-token", refreshToken);
authRouter.post("/logout", logout);
authRouter.get("/me", authMiddleware, getMe);
authRouter.put("/profile", authMiddleware, updateProfile);

export default authRouter;
