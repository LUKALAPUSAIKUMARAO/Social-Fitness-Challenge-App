const userModel = require('../models/userModel');

const getProfile = async (req, res) => {
  try {
    const userId = req.user.userId; // From JWT middleware (to be implemented)
    const user = await userModel.getUserById(userId);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Calculate BMI if height and weight exist
    let bmi = null;
    if (user.weight && user.height) {
      // Height is expected in cm
      const heightInMeters = user.height / 100;
      bmi = (user.weight / (heightInMeters * heightInMeters)).toFixed(2);
    }

    res.status(200).json({ user, bmi });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { weight, height, fitnessGoal } = req.body;

    const updatedUser = await userModel.updateUserProfile(userId, weight, height, fitnessGoal);

    let bmi = null;
    if (updatedUser.weight && updatedUser.height) {
      const heightInMeters = updatedUser.height / 100;
      bmi = (updatedUser.weight / (heightInMeters * heightInMeters)).toFixed(2);
    }

    res.status(200).json({ user: updatedUser, bmi });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
