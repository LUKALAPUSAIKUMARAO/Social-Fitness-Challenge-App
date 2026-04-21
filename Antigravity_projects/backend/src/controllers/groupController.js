const groupModel = require('../models/groupModel');
const crypto = require('crypto');

const generateInviteCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase(); // e.g., 'A1B2C3D4'
};

const createGroup = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Group name is required' });
    }

    // Check if user is already in a group
    const existingGroup = await groupModel.getUserGroup(userId);
    if (existingGroup) {
      return res.status(400).json({ error: 'You are already in a group' });
    }

    const inviteCode = generateInviteCode();
    const newGroup = await groupModel.createGroup(name, inviteCode, userId);
    
    // Add creator to the group automatically
    await groupModel.addMemberToGroup(newGroup.id, userId);

    res.status(201).json({ group: newGroup });
  } catch (error) {
    console.error('Create group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const joinGroup = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { inviteCode } = req.body;

    if (!inviteCode) {
      return res.status(400).json({ error: 'Invite code is required' });
    }

    // Check if user is already in a group
    const existingGroup = await groupModel.getUserGroup(userId);
    if (existingGroup) {
      return res.status(400).json({ error: 'You are already in a group' });
    }

    const group = await groupModel.getGroupByCode(inviteCode);
    if (!group) {
      return res.status(404).json({ error: 'Invalid invite code' });
    }

    // Enforce size limit (2-10 users)
    const memberCount = await groupModel.getGroupMemberCount(group.id);
    if (memberCount >= 10) {
      return res.status(400).json({ error: 'This group is already full (max 10 members)' });
    }

    await groupModel.addMemberToGroup(group.id, userId);

    res.status(200).json({ message: 'Successfully joined the group', group });
  } catch (error) {
    console.error('Join group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getMyGroup = async (req, res) => {
  try {
    const userId = req.user.userId;
    const group = await groupModel.getUserGroup(userId);
    
    if (!group) {
      return res.status(200).json({ group: null }); // It's okay to not be in a group
    }

    const members = await groupModel.getGroupMembers(group.id);

    res.status(200).json({ group: { ...group, members } });
  } catch (error) {
    console.error('Get group error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  createGroup,
  joinGroup,
  getMyGroup
};
