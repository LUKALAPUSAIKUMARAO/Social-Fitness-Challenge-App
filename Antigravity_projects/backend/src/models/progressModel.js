const db = require('../config/db');

const createProgressTable = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS user_progress (
      id SERIAL PRIMARY KEY,
      user_id INT REFERENCES users(id) ON DELETE CASCADE,
      task_id INT REFERENCES challenge_tasks(id) ON DELETE CASCADE,
      challenge_id INT REFERENCES challenges(id) ON DELETE CASCADE,
      status VARCHAR(20) NOT NULL, -- 'done' or 'missed'
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, task_id, date)
    );
  `;
  await db.query(query);
};

// Initialize table on load
createProgressTable().catch(console.error);

const markTaskProgress = async (userId, taskId, challengeId, status) => {
  const query = `
    INSERT INTO user_progress (user_id, task_id, challenge_id, status, date)
    VALUES ($1, $2, $3, $4, CURRENT_DATE)
    ON CONFLICT (user_id, task_id, date) 
    DO UPDATE SET status = EXCLUDED.status, created_at = CURRENT_TIMESTAMP
    RETURNING *;
  `;
  const result = await db.query(query, [userId, taskId, challengeId, status]);
  return result.rows[0];
};

const getProgressForToday = async (userId, challengeId) => {
  const query = `
    SELECT * FROM user_progress 
    WHERE user_id = $1 AND challenge_id = $2 AND date = CURRENT_DATE;
  `;
  const result = await db.query(query, [userId, challengeId]);
  return result.rows;
};

module.exports = {
  markTaskProgress,
  getProgressForToday
};
