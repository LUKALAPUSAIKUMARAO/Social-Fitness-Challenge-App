const express = require('express');
const router = express.Router();
const progressController = require('../controllers/progressController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/mark', authMiddleware, progressController.markTask);
router.get('/today/:challengeId', authMiddleware, progressController.getTodayProgress);

module.exports = router;
