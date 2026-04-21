const db = require('../config/db');

const createGroupTables = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS groups (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      invite_code VARCHAR(20) UNIQUE NOT NULL,
      created_by INT REFERENCES users(id),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS group_members (
      group_id INT REFERENCES groups(id) ON DELETE CASCADE,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (group_id, user_id)
    );
  `;
  await db.query(query);
};

// Initialize table on load
createGroupTables().catch(console.error);

const createGroup = async (name, inviteCode, userId) => {
  const query = `
    INSERT INTO groups (name, invite_code, created_by)
    VALUES ($1, $2, $3)
    RETURNING *;
  `;
  const result = await db.query(query, [name, inviteCode, userId]);
  return result.rows[0];
};

const getGroupByCode = async (inviteCode) => {
  const query = `SELECT * FROM groups WHERE invite_code = $1;`;
  const result = await db.query(query, [inviteCode]);
  return result.rows[0];
};

const getGroupById = async (groupId) => {
  const query = `SELECT * FROM groups WHERE id = $1;`;
  const result = await db.query(query, [groupId]);
  return result.rows[0];
};

const addMemberToGroup = async (groupId, userId) => {
  const query = `
    INSERT INTO group_members (group_id, user_id)
    VALUES ($1, $2)
    RETURNING *;
  `;
  const result = await db.query(query, [groupId, userId]);
  return result.rows[0];
};

const getGroupMemberCount = async (groupId) => {
  const query = `SELECT COUNT(*) FROM group_members WHERE group_id = $1;`;
  const result = await db.query(query, [groupId]);
  return parseInt(result.rows[0].count);
};

const getUserGroup = async (userId) => {
  const query = `
    SELECT g.* FROM groups g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = $1;
  `;
  const result = await db.query(query, [userId]);
  return result.rows[0]; // Assuming user can only be in one group
};

const getGroupMembers = async (groupId) => {
  const query = `
    SELECT u.id, u.name, u.email 
    FROM users u
    JOIN group_members gm ON u.id = gm.user_id
    WHERE gm.group_id = $1;
  `;
  const result = await db.query(query, [groupId]);
  return result.rows;
};

module.exports = {
  createGroup,
  getGroupByCode,
  getGroupById,
  addMemberToGroup,
  getGroupMemberCount,
  getUserGroup,
  getGroupMembers
};
