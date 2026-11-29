const User = require("../models/User");

// COMPLETE PROFILE
const completeProfile = async (req, res) => {
  try {
    const {
      name,
      phone,
      location,
      district,
      state,
      role,
    } = req.body;

    const finalDistrict = district?.trim() || "";
    const finalState = state?.trim() || "";
    let finalLocation = location?.trim() || "";
    if (!finalLocation && (finalDistrict || finalState)) {
      finalLocation = [finalDistrict, finalState].filter(Boolean).join(", ");
    }

    if (!name) {
      return res.status(400).json({
        success: false,
        message: "Name is required",
      });
    }

    const user = await User.findById(
      req.user._id
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // SECURITY: a role is fixed once it is set. It can only be chosen while the
    // account has no role yet, and "admin" can never be self-assigned.
    let finalRole = user.role;
    if (!finalRole) {
      if (!["farmer", "user"].includes(role)) {
        return res.status(400).json({
          success: false,
          message: "Invalid user role",
        });
      }
      finalRole = role;
    } else if (role && role !== user.role) {
      return res.status(403).json({
        success: false,
        message: "Your account role cannot be changed. Sign out and sign in with a different account instead.",
      });
    }

    user.name = name.trim();
    user.phone = phone?.trim() || "";
    user.district = finalDistrict;
    user.state = finalState;
    user.location = finalLocation;
    user.role = finalRole;
    user.profileCompleted = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile completed successfully",
      user: {
        _id: user._id,
        id:  user._id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        district: user.district,
        state: user.state,
        location: user.location,
        role: user.role,
        profileCompleted: user.profileCompleted,
        approvalStatus: user.approvalStatus || "approved",
        profileComplete:  user.profileCompleted,
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error(
      "Complete profile error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Unable to complete profile",
    });
  }
};

// GET CURRENT USER
const getProfile = async (req, res) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        _id: req.user._id,
        id:  req.user._id,
        email: req.user.email,
        name: req.user.name,
        phone: req.user.phone,
        district: req.user.district,
        state: req.user.state,
        location: req.user.location,
        role: req.user.role,
        profileCompleted: req.user.profileCompleted,
        approvalStatus: req.user.approvalStatus || "approved",
        profileComplete:  req.user.profileCompleted,
        createdAt: req.user.createdAt,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Unable to load profile",
    });
  }
};

// ============================================================
// GET FARM DETAILS — GET /api/profile/farm
// ============================================================
const getFarmDetails = async (req, res) => {
  try {
    const user = req.user;
    return res.status(200).json({
      success: true,
      farm: {
        farmName:          user.farmName          || "",
        farmArea:          user.farmArea          ?? null,
        areaUnit:          user.areaUnit          || "Acre",
        soilType:          user.soilType          || "",
        irrigation:        user.irrigation        || "",
        waterSource:       user.waterSource       || "",
        season:            user.season            || "",
        previousCrop:      user.previousCrop      || "",
        farmingExperience: user.farmingExperience ?? null,
        // Identity fields from profile
        name:     user.name     || "",
        location: user.location || "",
        district: user.district || "",
        state:    user.state    || "",
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load farm details" });
  }
};

// ============================================================
// UPDATE FARM DETAILS — PUT /api/profile/farm
// ============================================================
const updateFarmDetails = async (req, res) => {
  try {
    const {
      farmName, farmArea, areaUnit, soilType,
      irrigation, waterSource, season, previousCrop, farmingExperience,
    } = req.body;

    const user = await require("../models/User").findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (farmName          !== undefined) user.farmName          = farmName.trim();
    if (farmArea          !== undefined) user.farmArea          = farmArea ? Number(farmArea) : null;
    if (areaUnit          !== undefined) user.areaUnit          = areaUnit;
    if (soilType          !== undefined) user.soilType          = soilType;
    if (irrigation        !== undefined) user.irrigation        = irrigation;
    if (waterSource       !== undefined) user.waterSource       = waterSource;
    if (season            !== undefined) user.season            = season;
    if (previousCrop      !== undefined) user.previousCrop      = previousCrop.trim();
    if (farmingExperience !== undefined) user.farmingExperience = farmingExperience ? Number(farmingExperience) : null;

    await user.save();

    // Update localStorage-cached user on next profile fetch
    return res.status(200).json({
      success: true,
      message: "Farm details updated successfully",
      farm: {
        farmName: user.farmName, farmArea: user.farmArea, areaUnit: user.areaUnit,
        soilType: user.soilType, irrigation: user.irrigation, waterSource: user.waterSource,
        season: user.season, previousCrop: user.previousCrop, farmingExperience: user.farmingExperience,
        name: user.name, location: user.location, district: user.district, state: user.state,
      },
    });
  } catch (error) {
    console.error("Update farm details error:", error);
    return res.status(500).json({ success: false, message: "Unable to update farm details" });
  }
}

// UPDATE GENERAL PROFILE (Admin, User, Farmer)
const updateProfile = async (req, res) => {
  try {
    const { name, phone, location, district, state } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    if (name !== undefined) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();
    if (district !== undefined) user.district = district.trim();
    if (state !== undefined) user.state = state.trim();
    if (location !== undefined) user.location = location.trim();
    user.profileCompleted = true;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user: {
        _id: user._id,
        id: user._id,
        email: user.email,
        name: user.name,
        phone: user.phone,
        district: user.district,
        state: user.state,
        location: user.location,
        role: user.role,
        profileCompleted: user.profileCompleted,
        approvalStatus: user.approvalStatus || "approved",
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    return res.status(500).json({ success: false, message: "Unable to update profile" });
  }
};

// SAMPLE DATA (optional, user-triggered)
const { addSampleData, clearSampleData } = require("../services/sampleData");

const loadSampleData = async (req, res) => {
  try {
    const result = await addSampleData(req.user);
    return res.status(result.added ? 201 : 200).json({ success: result.added, ...result });
  } catch (error) {
    console.error("Sample data error:", error);
    return res.status(500).json({ success: false, message: "Unable to add sample data" });
  }
};

const removeSampleData = async (req, res) => {
  try {
    const result = await clearSampleData(req.user);
    return res.status(200).json({ success: true, ...result });
  } catch (error) {
    console.error("Clear sample data error:", error);
    return res.status(500).json({ success: false, message: "Unable to remove sample data" });
  }
};

module.exports = {
  loadSampleData,
  removeSampleData,
  completeProfile,
  updateProfile,
  getProfile,
  getFarmDetails,
  updateFarmDetails,
};