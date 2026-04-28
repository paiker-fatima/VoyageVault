require("dotenv").config();
const express = require("express");
const { connectDB } = require("./src/config/mongo.config");
const app = express();

const cors = require("cors");

connectDB();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

const authRoute = require("./src/routes/auth.route");
app.use("/auth", authRoute);

const postRoutes = require("./src/routes/post.route");
app.use("/posts", postRoutes);

const conversationRoutes = require("./src/routes/conversation.route");
app.use("/conversations", conversationRoutes);

module.exports = app;