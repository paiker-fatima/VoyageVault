// socket/socket.js
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const userModel = require("./src/models/user.model");
const conversationModel = require("./src/models/conversation.model");
const messageModel = require("./src/models/message.model");

// Map of userId → socketId for delivering messages to right socket
const onlineUsers = new Map();

function initSocket(server) {
  const io = new Server(server, {
    cors: { origin: process.env.CLIENT_URL || "http://localhost:5173" },
  });

  // Auth middleware — verify token before any socket events
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("No token"));
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.user = await userModel.findById(decoded.id).select("-password");
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    onlineUsers.set(userId, socket.id);

    // Join a conversation room
    socket.on("join_conversation", (conversationId) => {
      socket.join(conversationId);
    });

    // Leave a conversation room
    socket.on("leave_conversation", (conversationId) => {
      socket.leave(conversationId);
    });

    // Send a message
    socket.on("send_message", async ({ conversationId, text }) => {
      try {
        const message = await messageModel.create({
          conversation: conversationId,
          sender: socket.user._id,
          text,
        });

        await conversationModel.findByIdAndUpdate(conversationId, {
          lastMessage: { text, sender: socket.user._id, createdAt: new Date() },
          updatedAt: new Date(),
        });

        const populated = await message.populate("sender", "username");

        // Emit to everyone in the conversation room (including sender)
        // Make sure conversation id is included in the emitted object
        io.to(conversationId).emit("receive_message", {
          ...populated.toObject(), // convert mongoose doc to plain object
          conversation: conversationId, // explicitly include this
        });

        // Also update conversation list for both participants
        io.to(conversationId).emit("conversation_updated", {
          conversationId,
          lastMessage: { text, sender: socket.user._id, createdAt: new Date() },
        });
      } catch (err) {
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
    });
  });

  return io;
}

module.exports = initSocket;
