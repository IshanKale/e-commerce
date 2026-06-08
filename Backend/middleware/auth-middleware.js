import config from "../utils/ENVconfig.js";
import { verifyToken } from "../utils/JWTgenerate.js";
import User from "../model/user.js";

config();

export default function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ message: "No token provided" });
  const token = auth.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });
  try {
    const payload = verifyToken(token, process.env.JWT_SECRET);
    req.userId = payload.id;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" ,code :"TOKEN_EXPIRED"});
  }
}

export async function adminMiddleware(req, res, next) {
  try {
    const user = await User.findById(req.userId);
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: "Forbidden. Admin clearance required." });
    }
    next();
  } catch (err) {
    return res.status(500).json({ message: "Server error", error: err.message });
  }
}
