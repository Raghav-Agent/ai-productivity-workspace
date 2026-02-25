const mongoose = require("mongoose");

const chatSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: "New Chat",
      trim: true,
      maxlength: 200,
    },
    messages: [
      {
        role: {
          type: String,
          enum: ["user", "assistant", "system"],
          required: true,
        },
        content: {
          type: String,
          required: true,
        },
        timestamp: {
          type: Date,
          default: Date.now,
        },
        tokensUsed: {
          type: Number,
          default: 0,
        },
      },
    ],
    metadata: {
      model: { type: String, default: "openrouter/anthropic/claude-3-haiku" },
      totalTokens: { type: Number, default: 0 },
      temperature: { type: Number, default: 0.7 },
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Index for efficient queries
chatSchema.index({ userId: 1, createdAt: -1 });
chatSchema.index({ userId: 1, updatedAt: -1 });

// Virtual for message count
chatSchema.virtual("messageCount").get(function () {
  return this.messages.length;
});

module.exports = mongoose.model("Chat", chatSchema);
