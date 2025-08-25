import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';


export const registerUser = async (req, res) => {
  const { name, email, phone, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.json({ success: false, error: "All fields are required" });
  }

  if (!['customer', 'driver'].includes(role)) {
    return res.json({ success: false, error: "Invalid role" });
  }

  if (password.length < 6) {
    return res.json({ success: false, error: "Password must be at least 6 characters" });
  }


  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.json({ success: false, error: "User already exists" });
    }

    const newUser = new User({
      name,
      email,
      phone,
      password,
      role
    });

    await newUser.save();
    res.json({ success: true, message: "User registered successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
};


export const loginUser = async (req, res) => {
  const { email, password } = req.body;


  if (!email || !password) {
    return res.json({ success: false, error: "Email and password are required" });
  }

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.json({ success: false, error: "Invalid email or password" });
    }

    const validPass = await user.comparePassword(password);
    if (!validPass) {
      return res.json({ success: false, error: "Invalid email or password" });
    }
    const token = jwt.sign(
      { id: user._id, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { maxAge: 24 * 60 * 60 * 1000, httpOnly: false });
    res.redirect("/home.html");
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Server error" });
  }
};

export const getCurrentUser = (req, res) => {
  const token = req.cookies.token;
  if (!token) return res.status(401).json({ error: "Not logged in" });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ name: payload.name, role: payload.role, id: payload.id });
  } catch (err) {
    res.status(401).json({ error: "Invalid token" });
  }
};

export const logoutUser = (req, res) => {
  res.clearCookie("token");
  res.redirect("/home.html");
};
