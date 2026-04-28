const userModel = require("../models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!password || !email || !username)
      return res
        .status(400)
        .json({ message: " Email, and password are required!" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ message: "Invalid email format!" });

    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long!" });

    const userExists = await userModel.findOne({ email });
    if (userExists)
      return res
        .status(409)
        .json({ message: "User with this email id already exists!" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await userModel.create({
      username,
      email,
      password: hashedPassword,
    });
    const userObj = user.toObject();
    delete userObj.password;
    res
      .status(201)
      .json({ message: "User registered successfully!", user: userObj });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Registration failed", error: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!password || !email)
      return res
        .status(400)
        .json({ message: " Email, and password are required!" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ message: "Invalid email format!" });

    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "Password must be at least 6 characters long!" });

    const userExists = await userModel.findOne({ email }, "+password");
    if (!userExists)
      return res.status(409).json({ message: "Wrong Credentials!" });

    const isMatch = await bcrypt.compare(password, userExists.password);
    if (!isMatch)
      return res.status(409).json({ message: "Wrong Credentials!" });

    const user = userExists.toObject();
    delete user.password;

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    res.status(201).json({
      message: "User logged in successfully!",
      user: user,
      token: token,
    });
  } catch (err) {
    res.status(500).json({ message: "Login failed", error: err.message });
  }
};

const getCurrentUser = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id);
    res.status(200).json({
      message: "User fetched successfully!",
      user: user,
    });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Failed to get current user!", error: error.message });
  }
};

const logoutUser = async (req, res) => {
  res.status(200).json({ message: "User logged out successfully" });
};

module.exports = { registerUser, loginUser, getCurrentUser, logoutUser };
