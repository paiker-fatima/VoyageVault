// models/conversation.model.js
const mongoose = require("mongoose");
const { Schema } = mongoose;9

const conversationSchema = new Schema(
  {
    participants: [
      { type: Schema.Types.ObjectId, ref: "user", required: true },
    ],
    lastMessage: {
      text: String,
      sender: { type: Schema.Types.ObjectId, ref: "user" },
      createdAt: { type: Date, default: Date.now },
    },
  },
  { timestamps: true },
);

const conversationModel = mongoose.model("conversation", conversationSchema);
module.exports = conversationModel;
