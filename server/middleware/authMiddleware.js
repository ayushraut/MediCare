import jwt from "jsonwebtoken";
import Account from "../model/accountModel.js";

export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized, please login" });
    }

    const token = header.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const account = await Account.findById(decoded.id).select("-password");
    if (!account) {
      return res.status(401).json({ message: "User no longer exists" });
    }

    req.user = account;
    next();
  } catch (error) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};