// routes/conversation.routes.js
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middlewares/auth.middleware");
const { getOrCreateConversation, getUserConversations, getMessages, sendMessage } = require("../controllers/conversation.controller");

router.post("/", authMiddleware, getOrCreateConversation); // start/get chat with a user
router.get("/", authMiddleware, getUserConversations); // all chats for navbar
router.get("/:id/messages", authMiddleware, getMessages); // load messages
router.post("/:id/messages", authMiddleware, sendMessage); // send (REST fallback)

module.exports = router;
