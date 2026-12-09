import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import Account from "../model/accountModel.js";
import sendEmail from "../Utils/sendEmail.js";

const CODE_TTL_MIN = 10;     // code 10 minutes valid
const RESEND_WAIT_SEC = 60;  // navin code sathi 60 sec thamba
const MAX_ATTEMPTS = 5;      // 5 chukicha attempts nantar lock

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

// ---------- FORGOT PASSWORD: 6-digit code email var pathva ----------
export const forgotPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").toLowerCase().trim();
    if (!email) return res.status(400).json({ message: "Email is required" });

    const genericMsg = "If this email is registered, a 6-digit code has been sent.";

    const account = await Account.findOne({ email });
    if (!account) return res.status(200).json({ message: genericMsg });

    // 60 sec cooldown
    if (
      account.resetCodeSentAt &&
      Date.now() - account.resetCodeSentAt.getTime() < RESEND_WAIT_SEC * 1000
    ) {
      return res.status(429).json({ message: "Please wait a minute before requesting a new code" });
    }

    const code = String(crypto.randomInt(100000, 1000000)); // 6 digits
    account.resetCodeHash = await bcrypt.hash(code, 10);
    account.resetCodeExpires = new Date(Date.now() + CODE_TTL_MIN * 60 * 1000);
    account.resetCodeSentAt = new Date();
    account.resetAttempts = 0;
    await account.save();

    try {
      await sendEmail({
        to: account.email,
        subject: "Your MediCare HMS password reset code",
        html: `
          <div style="font-family:Arial,sans-serif;max-width:420px;margin:auto;padding:24px;border:1px solid #e8f4fa;border-radius:12px">
            <h2 style="color:#3b8fb5;margin-top:0">MediCare HMS</h2>
            <p>Hi ${account.name},</p>
            <p>Use this code to reset your password:</p>
            <p style="font-size:32px;font-weight:bold;letter-spacing:8px;background:#e8f4fa;padding:12px;text-align:center;border-radius:8px">${code}</p>
            <p>This code expires in ${CODE_TTL_MIN} minutes. If you did not request this, ignore this email.</p>
          </div>`,
      });
    } catch (mailError) {
      // email gela nahi tar cooldown reset kara
      account.resetCodeSentAt = undefined;
      await account.save();
      throw mailError;
    }

    res.status(200).json({ message: genericMsg });
  } catch (error) {
    console.log("forgotPassword error:", error.message);
    res.status(500).json({ message: "Could not send email. Try again later." });
  }
};

// ---------- RESET PASSWORD: code + new password ----------
export const resetPassword = async (req, res) => {
  try {
    const { email, code, newPassword } = req.body;

    if (!email || !code || !newPassword) {
      return res.status(400).json({ message: "All fields are required" });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const account = await Account.findOne({ email: email.toLowerCase().trim() });
    const invalid = { message: "Invalid or expired code" };

    if (!account || !account.resetCodeHash || account.resetCodeExpires < new Date()) {
      return res.status(400).json(invalid);
    }
    if (account.resetAttempts >= MAX_ATTEMPTS) {
      return res.status(429).json({ message: "Too many wrong attempts. Request a new code." });
    }

    const match = await bcrypt.compare(String(code), account.resetCodeHash);
    if (!match) {
      account.resetAttempts += 1;
      await account.save();
      return res.status(400).json(invalid);
    }

    account.password = await bcrypt.hash(newPassword, 10);
    account.resetCodeHash = undefined;
    account.resetCodeExpires = undefined;
    account.resetCodeSentAt = undefined;
    account.resetAttempts = 0;
    await account.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};