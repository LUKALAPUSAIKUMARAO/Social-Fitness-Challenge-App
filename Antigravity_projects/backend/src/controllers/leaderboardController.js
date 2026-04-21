const groupModel = require('../models/groupModel');
const db = require('../config/db');

const getGroupLeaderboard = async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // Check if user is in a group
    const group = await groupModel.getUserGroup(userId);
    if (!group) {
      return res.status(200).json({ leaderboard: [] }); // Empty if no group
    }

    // Fetch members of the same group ordered by points DESC, then streak DESC
    const query = `
      SELECT u.id, u.name, u.points, u.streak 
      FROM users u
      JOIN group_members gm ON u.id = gm.user_id
      WHERE gm.group_id = $1
      ORDER BY u.points DESC, u.streak DESC;
    `;
    const result = await db.query(query, [group.id]);

    res.status(200).json({ leaderboard: result.rows, groupName: group.name });
  } catch (error) {
    console.error('Get leaderboard error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  getGroupLeaderboard,
};
