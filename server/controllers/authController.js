const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const createToken = (userId) =>
  jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });

const publicUser = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  dateOfBirth: user.dateOfBirth,
  phone: user.phone,
  profilePicture: user.profilePicture,
});

const register = async (req, res) => {
  try {
    const { fullName, email, dateOfBirth, phone, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !dateOfBirth || !phone || !password) {
      return res.status(400).json({ message: "Please fill in all required fields." });
    }

    const passwordValid =
      password.length >= 8 &&
      /[A-Z]/.test(password) &&
      /[a-z]/.test(password) &&
      /\d/.test(password) &&
      /[^A-Za-z0-9]/.test(password);

    if (!passwordValid) {
      return res.status(400).json({
        message: "Password must have 8 characters, uppercase, lowercase, number and special character.",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      email: normalizedEmail,
      dateOfBirth,
      phone: phone.trim(),
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "Account created successfully!",
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to create account." });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Enter your email and password." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: "No account found with this email." });
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
      return res.status(401).json({ message: "Incorrect password. Please try again." });
    }

    return res.json({
      message: "Login successful!",
      token: createToken(user._id.toString()),
      user: publicUser(user),
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to sign in." });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select("-password");

    if (!user) return res.status(404).json({ message: "User not found." });

    res.json(publicUser(user));
  } catch (error) {
    res.status(500).json({ message: "Unable to load profile." });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { fullName, email, dateOfBirth, phone, profilePicture } = req.body;

    if (!fullName?.trim() || !email?.trim()) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const duplicate = await User.findOne({
      email: normalizedEmail,
      _id: { $ne: req.userId },
    });

    if (duplicate) {
      return res.status(409).json({ message: "This email is already used by another account." });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      {
        fullName: fullName.trim(),
        email: normalizedEmail,
        dateOfBirth: dateOfBirth || "",
        phone: phone || "",
        profilePicture: profilePicture || "",
      },
      { new: true, runValidators: true }
    ).select("-password");

    if (!user) return res.status(404).json({ message: "User not found." });

    res.json({ message: "Profile updated successfully!", user: publicUser(user) });
  } catch (error) {
    res.status(500).json({ message: "Unable to update profile." });
  }
};

module.exports = { register, login, getProfile, updateProfile };