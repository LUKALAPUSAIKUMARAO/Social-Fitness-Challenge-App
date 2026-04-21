const express = require('express');
const router = express.Router();
const challengeController = require('../controllers/challengeController');
const authMiddleware = require('../middleware/authMiddleware');

// Get today's challenge
router.get('/today', authMiddleware, challengeController.getTodayChallenge);

module.exports = router;
