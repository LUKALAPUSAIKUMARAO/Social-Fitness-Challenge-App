require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Import Routes
const authRoutes = require('./src/routes/authRoutes');
const profileRoutes = require('./src/routes/profileRoutes');
const challengeRoutes = require('./src/routes/challengeRoutes');
const groupRoutes = require('./src/routes/groupRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const leaderboardRoutes = require('./src/routes/leaderboardRoutes');

// Middleware
app.use(cors());
app.use(express.json());

// Routes Placeholder
app.get("/", (req, res) => {
  res.send("Fitness Challenge API is running!");
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/leaderboard', leaderboardRoutes);

// Server Initialization
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
