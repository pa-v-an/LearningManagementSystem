import bcrypt from "bcryptjs";
import { User } from "../models/index.js";
import { setAuthCookie } from "../utils/token.js";

export async function register(req, res) {
  const { name, email, password, role = "student" } = req.body;
  if (!name || !email || !password || password.length < 8) {
    return res
      .status(400)
      .json({
        message: "Name, valid email and password (8+ characters) are required",
      });
  }
  if (!["student", "instructor"].includes(role))
    return res.status(400).json({ message: "Invalid registration role" });
  if (await User.findOne({ email }))
    return res.status(409).json({ message: "Email already registered" });
  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role,
  });
  setAuthCookie(res, user._id);
  res
    .status(201)
    .json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
}

export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (
    !user ||
    !user.isActive ||
    !(await bcrypt.compare(password || "", user.password))
  ) {
    return res.status(401).json({ message: "Invalid email or password" });
  }
  setAuthCookie(res, user._id);
  res.json({
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
}

export function logout(req, res) {
  res.clearCookie("learnhub_token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  });
  res.json({ message: "Logged out successfully" });
}

export function me(req, res) {
  res.json({ user: req.user });
}
