require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize database tables in correct order
const initializeTables = async () => {
  try {
    // Import models in correct order to create tables
    require('./src/models/userModel');      // Create users table first
    require('./src/models/challengeModel'); // Create challenges table
    require('./src/models/groupModel');     // Create groups table (references users)
    require('./src/models/progressModel');  // Create progress table (references users and challenges)
    console.log('✅ Database tables initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing tables:', error);
  }
};

// Initialize tables before starting server
initializeTables();

// Import Routes
const authRoutes = require('./src/routes/authRoutes');
const profileRoutes = require('./src/routes/profileRoutes');
const challengeRoutes = require('./src/routes/challengeRoutes');
const groupRoutes = require('./src/routes/groupRoutes');
const progressRoutes = require('./src/routes/progressRoutes');
const leaderboardRoutes = require('./src/routes/leaderboardRoutes');

// Middleware
const corsOptions = {
  origin: process.env.NODE_ENV === 'production' 
    ? 'https://yourdomain.com' // Change in production
    : ['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'], // Dev origins
  credentials: true,
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));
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
