import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import Account from "../model/accountModel.js";

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });

// ---------- REGISTER (create user) ----------
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const exists = await Account.findOne({ email: email.toLowerCase() });
    if (exists) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const account = await Account.create({ name, email, password: hashed });

    res.status(201).json({
      message: "Account created",
      user: { id: account._id, name: account.name, email: account.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ---------- LOGIN ----------
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    // DB madhe user ahe ka te check
    const account = await Account.findOne({ email: email.toLowerCase() });
    if (!account) {
      return res.status(401).json({ message: "User not found. Please register first." });
    }

    const match = await bcrypt.compare(password, account.password);
    if (!match) {
      return res.status(401).json({ message: "Incorrect password" });
    }

    res.status(200).json({
      token: signToken(account._id),
      user: { id: account._id, name: account.name, email: account.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};