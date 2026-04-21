const challengeModel = require('../models/challengeModel');
const userModel = require('../models/userModel');

const getTodayChallenge = async (req, res) => {
  try {
    // Get day of the year to loop challenges indefinitely
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const oneDay = 1000 * 60 * 60 * 24;
    const dayOfYear = Math.floor(diff / oneDay);

    const challenge = await challengeModel.getChallengeByDay(dayOfYear);
    
    if (!challenge) {
      return res.status(404).json({ error: 'No challenge found for today' });
    }

    // Apply Punishment Multiplier
    const userId = req.user.userId;
    const user = await userModel.getUserById(userId);
    const multiplier = parseFloat(user.punishment_multiplier) || 1.0;

    if (multiplier > 1.0) {
      challenge.tasks = challenge.tasks.map(task => ({
        ...task,
        quantity: Math.ceil(task.quantity * multiplier),
        original_quantity: task.quantity
      }));
    }

    res.status(200).json({ challenge, multiplier });
  } catch (error) {
    console.error('Get today challenge error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getTodayChallenge,
};
