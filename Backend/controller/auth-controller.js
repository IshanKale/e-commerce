// POST   /api/auth/register
// POST   /api/auth/login
// POST   /api/auth/refresh-token
// POST   /api/auth/logout
// GET    /api/auth/me
import User from "../model/user.js";
import { hash, compare } from "bcrypt";
import config from "../utils/ENVconfig.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
} from "../utils/JWTgenerate.js";

config();

export async function register(req, res) {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "Missing fields" });

    const existing = await User.findOne({ $or: [{ email }, { name }] });
    if (existing)
      return res.status(409).json({ message: "User already registered" });

    const hashed = await hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();

    const token = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });

    user.refreshTokens.push(refreshToken);
    await user.save();

    res
      .status(201)
      .json({
        message: "User registered successfully",
        token,
        name: user.name,
        email: user.email,
        role: user.role,
        refreshToken,
      });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Missing credentials" });

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await compare(password, user.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = generateAccessToken({ id: user._id });
    const refreshToken = generateRefreshToken({ id: user._id });

    user.refreshTokens.push(refreshToken);
    await user.save();

    res.status(200).json({ 
      token, 
      name: user.name, 
      email: user.email, 
      role: user.role,
      refreshToken 
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function updateProfile(req, res) {
  try {
    const { name, email, oldPassword, newPassword } = req.body;
    const userId = req.userId;
    const user = await User.findById(userId);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    
    if (email) {
      const existing = await User.findOne({ email: email.toLowerCase(), _id: { $ne: userId } });
      if (existing) {
        return res.status(400).json({ message: "Email is already taken by another user." });
      }
      user.email = email.toLowerCase();
    }

    if (newPassword) {
      if (!oldPassword) return res.status(400).json({ message: "Old password is required to set a new password." });
      const ok = await compare(oldPassword, user.password);
      if (!ok) return res.status(400).json({ message: "Old password does not match current records." });
      user.password = await hash(newPassword, 10);
    }

    await user.save();

    res.json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function refreshToken(req, res) {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "Missing token" });

    let payload;
    try {
      payload = verifyToken(token, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const user = await User.findById(payload.id);
    if (!user || !user.refreshTokens.includes(token))
      return res.status(401).json({ message: "Refresh token not recognized" });

    const accessToken = generateAccessToken({ id: user._id });
    res.status(200).json({ accessToken });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function logout(req, res) {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: "Missing token" });

    let payload;
    try {
      payload = verifyToken(token, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return res.status(200).json({ message: "Logged out" });
    }

    await User.findByIdAndUpdate(payload.id, {
      $pull: { refreshTokens: token },
    });
    res.status(200).json({ message: "Logged out" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}

export async function getMe(req, res) {
  try {
    const userId = req.userId || req.params.id;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const user = await User.findById(userId).select("-password -refreshTokens");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
}
