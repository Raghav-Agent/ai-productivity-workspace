const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const Chat = require("../models/Chat");
const OpenAI = require("openai");

// Initialize OpenRouter client
const openrouter = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
  dangerouslyAllowBrowser: true, // Only for server-side
});

// @route   POST /api/chat
// @desc    Send a message and get streaming response
// @access  Private
router.post("/", protect, async (req, res) => {
  try {
    const { message, history = [], chatId, model = "openrouter/anthropic/claude-3-haiku" } = req.body;
    const userId = req.user._id;

    // Find or create chat
    let chat = null;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId });
      if (!chat) {
        return res.status(404).json({
          success: false,
          message: "Chat not found",
        });
      }
    } else {
      chat = await Chat.create({
        userId,
        title: message.slice(0, 50) + (message.length > 50 ? "..." : ""),
        messages: [],
      });
    }

    // Add user message to chat
    chat.messages.push({
      role: "user",
      content: message,
    });
    await chat.save();

    // Prepare messages for API (including recent history)
    const apiMessages = [
      ...history.slice(-10).map((m) => ({
        role: m.role,
        content: m.content,
      })),
      { role: "user", content: message },
    ];

    // Set headers for SSE
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no"); // Nginx buffering off

    let assistantMessage = "";
    let tokensUsed = 0;

    try {
      const stream = await openrouter.chat.completions.create({
        model,
        messages: apiMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2000,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || "";
        if (content) {
          assistantMessage += content;
          res.write(`data: ${JSON.stringify({ choices: [{ delta: { content } }] })}\n\n`);
        }
        if (chunk.usage) {
          tokensUsed = chunk.usage.total_tokens;
        }
      }

      // Save assistant message to chat
      chat.messages.push({
        role: "assistant",
        content: assistantMessage,
        tokensUsed,
      });

      // Update metadata
      chat.metadata.totalTokens += tokensUsed;
      await chat.save();

      res.write("data: [DONE]\n\n");
      res.end();
    } catch (streamError) {
      console.error("Stream error:", streamError);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Failed to get AI response",
        });
      } else {
        res.write(`data: ${JSON.stringify({ error: "Stream interrupted" })}\n\n`);
        res.end();
      }
    }
  } catch (error) {
    console.error("Chat error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Server error during chat",
      });
    }
  }
});

// @route   GET /api/chat
// @desc    Get user's chats
// @access  Private
router.get("/", protect, async (req, res) => {
  try {
    const { page = 1, limit = 20, archived = false } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const chats = await Chat.find({ userId, isArchived: archived === "true" })
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Chat.countDocuments({ userId, isArchived: archived === "false" });

    res.status(200).json({
      success: true,
      data: {
        chats,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error("Get chats error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chats",
    });
  }
});

// @route   GET /api/chat/:id
// @desc    Get single chat by ID
// @access  Private
router.get("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const chat = await Chat.findOne({ _id: id, userId: req.user._id });

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    res.status(200).json({
      success: true,
      data: { chat },
    });
  } catch (error) {
    console.error("Get chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch chat",
    });
  }
});

// @route   DELETE /api/chat/:id
// @desc    Delete or archive a chat
// @access  Private
router.delete("/:id", protect, async (req, res) => {
  try {
    const { id } = req.params;
    const { archive = true } = req.query;

    const chat = await Chat.findOne({ _id: id, userId: req.user._id });
    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Chat not found",
      });
    }

    if (archive === "true") {
      chat.isArchived = true;
      await chat.save();
    } else {
      await Chat.findByIdAndDelete(id);
    }

    res.status(200).json({
      success: true,
      message: archive === "true" ? "Chat archived" : "Chat deleted",
    });
  } catch (error) {
    console.error("Delete chat error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to delete chat",
    });
  }
});

module.exports = router;
