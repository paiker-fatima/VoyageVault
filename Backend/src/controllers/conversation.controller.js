// controllers/conversation.controller.js
const conversationModel = require("../models/conversation.model");
const messageModel = require("../models/message.model");

// Get existing conversation or create new one
const getOrCreateConversation = async (req, res) => {
  try {
    const { recipientId } = req.body;
    const myId = req.user._id;

    if (!recipientId) {
      return res.status(400).json({ message: "recipientId is required" });
    }

    if (recipientId.toString() === myId.toString()) {
      return res.status(400).json({ message: "Cannot start a conversation with yourself" });
    }

    // Check if conversation already exists between these two users
    let conversation = await conversationModel.findOne({
      participants: { $all: [myId, recipientId] },
    }).populate("participants", "username");

    if (!conversation) {
      conversation = await conversationModel.create({
        participants: [myId, recipientId],
      });
      conversation = await conversation.populate(
        "participants",
        "username",
      );
    }

    res.json(conversation);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// All conversations for current user (for chats page + navbar)
const getUserConversations = async (req, res) => {
  try {
    const conversations = await conversationModel
      .find({
        participants: req.user._id,
      })
      .populate("participants", "username")
      .populate("lastMessage.sender", "username")
      .sort({ updatedAt: -1 }); // most recent first

    res.json(conversations);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Messages for a specific conversation
const getMessages = async (req, res) => {
  try {
    const conversation = await conversationModel.findById(req.params.id);
    if (!conversation)
      return res.status(404).json({ message: "Conversation not found" });

    // Make sure current user is a participant
    const isParticipant = Array.isArray(conversation.participants) &&
      conversation.participants.some((participant) =>
        participant?.toString() === req.user?._id?.toString(),
      );
    if (!isParticipant) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const messages = await messageModel.find({ conversation: req.params.id })
      .populate("sender", "username")
      .sort({ createdAt: 1 }); // oldest first

    // Mark messages as read
    await messageModel.updateMany(
      {
        conversation: req.params.id,
        sender: { $ne: req.user._id },
        read: false,
      },
      { read: true },
    );

    res.json(messages);
  } catch (err) {
    console.error("getMessages error:", err);
    res.status(500).json({ message: err.message });
  }
};

// REST fallback for sending (socket is primary)
const sendMessage = async (req, res) => {
  try {
    const { text } = req.body;
    const message = await messageModel.create({
      conversation: req.params.id,
      sender: req.user._id,
      text,
    });

    await conversationModel.findByIdAndUpdate(req.params.id, {
      lastMessage: { text, sender: req.user._id, createdAt: new Date() },
      updatedAt: new Date(),
    });

    const populated = await message.populate(
      "sender",
      "username",
    );
    res.status(201).json(populated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getOrCreateConversation,
  getUserConversations,
  getMessages,
  sendMessage,
};
