const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const Note = require("../models/Note");

// @route   GET /api/notes
// @desc    Get all notes for user
// @access  Private
router.get("/", protect, async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 50, 
      archived = false, 
      pinned = false,
      tag 
    } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const query = { userId: req.user._id, isArchived: archived === "true" };

    if (pinned === "true") {
      query.isPinned = true;
    }

    if (tag) {
      query.tags = tag;
    }

    const notes = await Note.find(query)
      .sort({ isPinned: -1, updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Note.countDocuments(query);

    res.status(200).json({
      success: true,
      data: {
        notes,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get notes error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch notes",
    });
  }
});

// @route   POST /api/notes
// @desc    Create a new note
// @access  Private
router.post("/", protect, async (req, res) => {
  try {
    const { title, content, tags = [] } = req.body;

    if (!title || !content) {
      return res.status(400).json({
        success: false,
        message: "Title and content are required",
      });
    }

    const note = await Note.create({
      userId: req.user._id,
      title,
      content,
      tags,
    });

    res.status(201).json({
      success: true,
      data: { note },
    });
  } catch (error) {
    console.error("Create note error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create note",
    });
  }
});

// @route   PUT /api/notes/:id
// @desc    Update a note
// @access  Private
router.put("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, tags, isPinned } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      {
        title,
        content,
        tags,
        isPinned,
        updatedAt: Date.now(),
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { note },
    });
  } catch (error) {
    console.error("Update note error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update note",
    });
  }
});

// @route   DELETE /api/notes/:id
// @desc    Delete or archive a note
// @access  Private
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { archive = true } = req.query;

    const note = await Note.findOne({ _id: id, userId: req.user._id });
    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    if (archive === "true") {
      note.isArchived = true;
      await note.save();
    } else {
      await Note.findByIdAndDelete(id);
    }

    res.status(200).json({
      success: true,
      message: archive === "true" ? "Note archived" : "Note deleted",
    });
  } catch (error) {
    console.error("Delete note error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete note",
    });
  }
});

// @route   POST /api/notes/:id/pin
// @desc    Pin/unpin a note
// @access  Private
router.post("/:id/pin", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { pinned } = req.body;

    const note = await Note.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      { isPinned: pinned },
      { new: true }
    );

    if (!note) {
      return res.status(404).json({
        success: false,
        message: "Note not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { note },
    });
  } catch (error) {
    console.error("Pin note error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update note pin status",
    });
  }
});

module.exports = router;
