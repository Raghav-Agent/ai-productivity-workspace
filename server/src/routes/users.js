const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const User = require("../models/User");

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get("/profile", protect, async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      data: { user: req.user },
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch profile",
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put("/profile", protect, async (req, res) => {
  try {
    const { name, bio } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (bio !== undefined) {
      updates["settings.bio"] = bio;
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update profile",
    });
  }
});

// @route   POST /api/users/api-keys
// @desc    Add new API key
// @access  Private
router.post("/api-keys", protect, async (req, res) => {
  try {
    const { name, key } = req.body;

    if (!name || !key) {
      return res.status(400).json({
        success: false,
        message: "Name and key are required",
      });
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          apiKeys: {
            name,
            key,
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    );

    res.status(201).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Add API key error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to add API key",
    });
  }
});

// @route   DELETE /api/users/api-keys/:keyId
// @desc    Delete an API key
// @access  Private
router.delete("/api-keys/:keyId", protect, async (req, res) => {
  try {
    const { keyId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $pull: { apiKeys: { _id: keyId } },
      },
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Delete API key error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete API key",
    });
  }
});

// @route   PUT /api/users/settings
// @desc    Update user settings (theme, notifications)
// @access  Private
router.put("/settings", protect, async (req, res) => {
  try {
    const { theme, notifications } = req.body;
    const updates = {};

    if (theme) updates["settings.theme"] = theme;
    if (notifications) {
      updates["settings.notifications"] = {
        ...req.user.settings.notifications,
        ...notifications,
      };
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true }
    );

    res.status(200).json({
      success: true,
      data: { user },
    });
  } catch (error) {
    console.error("Update settings error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update settings",
    });
  }
});

module.exports = router;
