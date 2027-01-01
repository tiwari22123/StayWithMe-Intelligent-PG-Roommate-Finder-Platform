require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const authRoutes = require("./routes/authRoutes");
const pgRoutes = require("./routes/PgRoutes");
const roommateRoutes = require("./routes/RoommateRoutes");
const favoriteRoutes = require("./routes/favoriteRoutes");
const Message = require("./models/Message");
const protect = require("./middleware/authMiddleware");

const PORT = process.env.PORT || 5000;


app.use(
  cors({
    origin: [
      "http://localhost:8081",
      "http://127.0.0.1:8081",
      "https://staywithme-frontend-gq9g2criz-adya21.vercel.app",
    ],
    credentials: true,
  })
);


app.use(express.json());

// MongoDB connection
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB Connected"))
  .catch((error) =>
    console.error("MongoDB Connection Error:", error.message)
  );

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/pg", pgRoutes);
app.use("/api/roommate", roommateRoutes);
app.use("/api/favorite", favoriteRoutes);


// GET TOTAL UNREAD MESSAGE COUNT
app.get("/api/messages/unread/count", protect, async (req, res) => {
  try {
    const currentUserId = req.user.id;

    const unreadCount = await Message.countDocuments({
      receiver: currentUserId,
      status: { $ne: "read" },
    });

    res.status(200).json({ unreadCount });
  } catch (error) {
    console.error("Unread Count Error:", error.message);
    res.status(500).json({
      message: "Unable to get unread message count",
    });
  }
});

// GET CHAT HISTORY
app.get("/api/messages/:otherUserId", protect, async (req, res) => {
  try {
    const currentUserId = req.user.id;
    const otherUserId = req.params.otherUserId;

    const messages = await Message.find({
      $or: [
        { sender: currentUserId, receiver: otherUserId },
        { sender: otherUserId, receiver: currentUserId },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json(messages);
  } catch (error) {
    console.error("Chat history error:", error.message);
    res.status(500).json({
      message: "Unable to load chat history",
    });
  }
});


app.get("/", (req, res) => {
  res.send("Server Running");
});

// Socket.IO setup
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:8081",
      "http://127.0.0.1:8081",
      "https://staywithme-frontend-gq9g2criz-adya21.vercel.app",
    ],
    methods: ["GET", "POST"],
  },
});
// Track currently online users
const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log("Socket Connected:", socket.id);

  socket.on("joinRoom", async (userId) => {
    try {
      if (!userId) {
        console.log("Cannot join room: user ID missing");
        return;
      }

      const roomId = String(userId);

      // Join the user's personal chat room
      socket.join(roomId);
      console.log(`User ${roomId} joined chat room`);

      // Add this socket to the user's online connections
      if (!onlineUsers.has(roomId)) {
        onlineUsers.set(roomId, new Set());
      }

      onlineUsers.get(roomId).add(socket.id);

      // Notify connected clients that this user is online
      io.emit("userStatusChanged", {
        userId: roomId,
        isOnline: true,
      });

      // Find messages that have not yet been delivered
      const pendingMessages = await Message.find({
        receiver: roomId,
        status: "sent",
      });

      // Mark those messages as delivered
      await Message.updateMany(
        {
          receiver: roomId,
          status: "sent",
        },
        {
          $set: { status: "delivered" },
        }
      );

      // Notify each sender about the delivery
      pendingMessages.forEach((message) => {
        io.to(String(message.sender)).emit("messageStatusUpdated", {
          messageId: String(message._id),
          status: "delivered",
        });
      });

      console.log(
        `Delivered ${pendingMessages.length} pending messages to ${roomId}`
      );
    } catch (error) {
      console.error("Join Room Error:", error.message);
    }
  });
  // Check whether a particular user is online
  socket.on("checkUserStatus", (targetUserId) => {
    if (!targetUserId) return;

    const userId = String(targetUserId);

    socket.emit("userStatusChanged", {
      userId,
      isOnline: onlineUsers.has(userId),
    });
  });

  socket.on("sendMessage", async (data) => {
    try {
      const { sender, receiver, text } = data || {};

      if (!sender || !receiver || !text?.trim()) {
        console.log("Message rejected: sender, receiver, or text missing");
        return;
      }

      const message = await Message.create({
        sender,
        receiver,
        text: text.trim(),
        status: "sent",
      });

      console.log("MESSAGE SAVED:", message._id);

      io.to(String(receiver)).emit("receiveMessage", message);
      io.to(String(sender)).emit("receiveMessage", message);

    } catch (error) {
      console.error("Message Error:", error.message);
    }
  });

  socket.on("readMessage", async ({ messageId, readerId }) => {
    console.log("READ MESSAGE EVENT RECEIVED:", messageId, readerId);
    try {
      const message = await Message.findOne({
        _id: messageId,
        receiver: readerId,
      });

      if (!message || message.status === "read") return;

      message.status = "read";
      await message.save();

      io.to(String(message.sender)).emit("messageStatusUpdated", {
        messageId: String(message._id),
        status: "read",
      });

      console.log("MESSAGE READ:", message._id);
    } catch (error) {
      console.error("Read Message Error:", error.message);
    }
  });

  socket.on("disconnect", (reason) => {
    console.log("Socket Disconnected:", socket.id, reason);

    // Find which user owned this socket
    for (const [userId, socketIds] of onlineUsers.entries()) {
      if (socketIds.has(socket.id)) {
        socketIds.delete(socket.id);

        // Mark offline only when all their connections are closed
        if (socketIds.size === 0) {
          onlineUsers.delete(userId);

          io.emit("userStatusChanged", {
            userId,
            isOnline: false,
          });

          console.log(`User ${userId} is now offline`);
        }

        break;
      }
    }
  });

  socket.on("error", (error) => {
    console.error("Socket Error:", error.message);
  });
});

// Start HTTP and Socket.IO together
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Server Running on ${PORT}`);
});
