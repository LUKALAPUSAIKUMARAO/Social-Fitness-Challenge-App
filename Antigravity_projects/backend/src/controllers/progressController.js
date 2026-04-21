const progressModel = require('../models/progressModel');
const userModel = require('../models/userModel');

const markTask = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { taskId, challengeId, status } = req.body;

    if (!taskId || !challengeId || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    if (status !== 'done' && status !== 'missed') {
      return res.status(400).json({ error: 'Status must be "done" or "missed"' });
    }

    // Check if progress already exists to avoid double-awarding points
    const existingProgress = await progressModel.getProgressForToday(userId, challengeId);
    const taskWasAlreadyMarked = existingProgress.find(p => p.task_id === taskId);
    
    if (taskWasAlreadyMarked && taskWasAlreadyMarked.status === status) {
      return res.status(200).json({ progress: taskWasAlreadyMarked, message: 'Status unchanged' });
    }

    // Apply punishment/reward logic
    let pointsChange = 0;
    let multiplierChange = 0.0;
    let streakChange = 0;
    let resetStreak = false;

    if (status === 'done') {
      pointsChange = 10;
      multiplierChange = -0.05; 
      // Simplified streak logic: +1 streak per task done (normally you'd do 1 per day if all tasks done)
      streakChange = 1;
    } else if (status === 'missed') {
      pointsChange = -5;
      multiplierChange = 0.1; 
      resetStreak = true;
    }

    // If changing from missed to done, give back points, etc.
    if (taskWasAlreadyMarked) {
      if (taskWasAlreadyMarked.status === 'missed' && status === 'done') {
        pointsChange = 15; 
        multiplierChange = -0.15; 
        streakChange = 1;
        resetStreak = false;
      } else if (taskWasAlreadyMarked.status === 'done' && status === 'missed') {
        pointsChange = -15; 
        multiplierChange = 0.15; 
        streakChange = -1;
        resetStreak = true;
      }
    }

    const progress = await progressModel.markTaskProgress(userId, taskId, challengeId, status);
    
    // Update user stats
    const newStats = await userModel.updateUserStats(userId, pointsChange, multiplierChange, streakChange, resetStreak);
    
    // Ensure multiplier doesn't go below 1.0
    if (newStats.punishment_multiplier < 1.0) {
      await userModel.updateUserStats(userId, 0, 1.0 - newStats.punishment_multiplier, 0, false);
    }
    
    res.status(200).json({ progress, stats: newStats });
  } catch (error) {
    console.error('Mark task error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getTodayProgress = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { challengeId } = req.params;

    if (!challengeId) {
      return res.status(400).json({ error: 'Challenge ID required' });
    }

    const progressList = await progressModel.getProgressForToday(userId, challengeId);
    
    // Convert array to a map for easier frontend consumption
    const progressMap = {};
    progressList.forEach(p => {
      progressMap[p.task_id] = p.status;
    });

    res.status(200).json({ progress: progressMap });
  } catch (error) {
    console.error('Get progress error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  markTask,
  getTodayProgress
};
