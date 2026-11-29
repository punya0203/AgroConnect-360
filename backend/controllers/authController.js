const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { validateName, validateEmail, validateNewPassword } = require("../utils/validators");

// ==========================================
// REGISTER (Simple & Secure)
// ==========================================
const register = async (req, res) => {
  try {
    let { name, email, password, confirmPassword, role } = req.body;

    // Validate required fields
    if (!name || !email || !password || !role) {
      return res.status(400).json({
        success: false,
        message: "Full Name, Email, Password, and Role are required.",
      });
    }

    // Validate full name (letters only - no numbers like "1234")
    const nameError = validateName(name);
    if (nameError) {
      return res.status(400).json({ success: false, message: nameError });
    }
    name = name.trim().replace(/\s+/g, " ");

    // Validate email format
    const emailError = validateEmail(email);
    if (emailError) {
      return res.status(400).json({ success: false, message: emailError });
    }
    email = email.trim().toLowerCase();

    // Validate password strength
    const passwordError = validateNewPassword(password);
    if (passwordError) {
      return res.status(400).json({ success: false, message: passwordError });
    }

    // Validate password confirmation if provided
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    // Role validation: Do NOT allow public users to register as Admin
    const roleLower = String(role).trim().toLowerCase();
    if (roleLower === "admin") {
      return res.status(403).json({
        success: false,
        message: "Admin registration is not permitted. Admin accounts must be authorized by an administrator.",
      });
    }

    const ALLOWED_ROLES = ["farmer", "user"];
    if (!ALLOWED_ROLES.includes(roleLower)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role selected. Allowed roles: Farmer or Consumer / Buyer.",
      });
    }

    // Check whether the email is already registered
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "This email address is already registered. Please sign in or use another email.",
      });
    }

    // Secure password hashing
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user in MongoDB
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: roleLower,
      isEmailVerified: true,
      profileCompleted: true,
      isActive: true,
      lastLogin: null,
      // farmers must be approved by the admin before they can list crops
      approvalStatus: roleLower === "farmer" ? "pending" : "approved",
    });

    return res.status(201).json({
      success: true,
      message: roleLower === "farmer"
        ? "Account created! Your farmer account is waiting for admin approval. You can sign in now, but you can add crops only after approval."
        : "Account created successfully! Please sign in to continue.",
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        approvalStatus: user.approvalStatus,
      },
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to complete registration. Please try again later.",
    });
  }
};

// ==========================================
// LOGIN (Simple & Secure)
// ==========================================
const login = async (req, res) => {
  try {
    let { email, password, role: requestedRole } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email and password must be text.",
      });
    }

    // Validate email format before hitting the database
    const loginEmailError = validateEmail(email);
    if (loginEmailError) {
      return res.status(400).json({ success: false, message: loginEmailError });
    }

    email = email.trim().toLowerCase();

    // Find user in MongoDB
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check for password presence (in case of legacy accounts created before password auth)
    if (!user.password) {
      return res.status(401).json({
        success: false,
        message: "This account was created without a password. Please register a new account or contact support.",
      });
    }

    // Account active check
    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: "Your account has been deactivated. Please contact support.",
      });
    }

    // Compare password hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Portal check: if the user picked Farmer / Buyer / Admin on the login page,
    // the account must really belong to that role. (Password is already verified.)
    if (requestedRole) {
      const wanted = String(requestedRole).toLowerCase();
      if (user.role && user.role !== wanted) {
        const names = { farmer: "Farmer", user: "Buyer", admin: "Admin" };
        return res.status(403).json({
          success: false,
          message: `This account is registered as ${names[user.role] || user.role}. Please choose the ${names[user.role] || user.role} tab to sign in.`,
        });
      }
    }

    // Update lastLogin timestamp
    user.lastLogin = new Date();
    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      {
        userId: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        profileCompleted: user.profileCompleted,
        approvalStatus: user.approvalStatus || "approved",
        approvalNote: user.approvalNote || "",
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to sign in. Please try again later.",
    });
  }
};

// ==========================================
// GET CURRENT USER (/api/auth/me)
// ==========================================
const getMe = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }
    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        email: user.email,
        name: user.name,
        role: user.role,
        profileCompleted: user.profileCompleted,
        approvalStatus: user.approvalStatus || "approved",
        approvalNote: user.approvalNote || "",
      },
    });
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({
      success: false,
      message: "Error fetching user profile.",
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
};