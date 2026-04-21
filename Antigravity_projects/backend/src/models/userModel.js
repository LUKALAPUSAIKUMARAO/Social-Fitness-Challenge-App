const db = require('../config/db');

// Create the users table if it doesn't exist
const createUserTable = async () => {
  const createQuery = `
    CREATE TABLE IF NOT EXISTS users (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      email VARCHAR(100) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      weight DECIMAL(5,2),
      height DECIMAL(5,2),
      fitness_goal VARCHAR(255),
      points INT DEFAULT 0,
      punishment_multiplier DECIMAL(3,2) DEFAULT 1.0,
      streak INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await db.query(createQuery);
  
  // For SQLite/Postgres simple schema evolution without proper migration tools
  try {
    await db.query(`ALTER TABLE users ADD COLUMN weight DECIMAL(5,2);`);
    await db.query(`ALTER TABLE users ADD COLUMN height DECIMAL(5,2);`);
    await db.query(`ALTER TABLE users ADD COLUMN fitness_goal VARCHAR(255);`);
    await db.query(`ALTER TABLE users ADD COLUMN points INT DEFAULT 0;`);
    await db.query(`ALTER TABLE users ADD COLUMN punishment_multiplier DECIMAL(3,2) DEFAULT 1.0;`);
    await db.query(`ALTER TABLE users ADD COLUMN streak INT DEFAULT 0;`);
  } catch (err) {
    // Columns likely already exist, ignore error
  }
};

// Initialize table on load
createUserTable().catch(console.error);

const createUser = async (name, email, passwordHash) => {
  const query = `
    INSERT INTO users (name, email, password_hash)
    VALUES ($1, $2, $3)
    RETURNING id, name, email;
  `;
  const result = await db.query(query, [name, email, passwordHash]);
  return result.rows[0];
};

const getUserByEmail = async (email) => {
  const query = `SELECT * FROM users WHERE email = $1;`;
  const result = await db.query(query, [email]);
  return result.rows[0];
};

const getUserById = async (id) => {
  const query = `SELECT id, name, email, weight, height, fitness_goal, points, punishment_multiplier, streak FROM users WHERE id = $1;`;
  const result = await db.query(query, [id]);
  return result.rows[0];
};

const updateUserProfile = async (id, weight, height, fitnessGoal) => {
  const query = `
    UPDATE users 
    SET weight = $1, height = $2, fitness_goal = $3 
    WHERE id = $4 
    RETURNING id, name, email, weight, height, fitness_goal;
  `;
  const result = await db.query(query, [weight, height, fitnessGoal, id]);
  return result.rows[0];
};

const updateUserStats = async (id, pointsChange, multiplierChange, streakChange, resetStreak) => {
  let query;
  if (resetStreak) {
    query = `
      UPDATE users 
      SET points = points + $1, 
          punishment_multiplier = punishment_multiplier + $2,
          streak = 0
      WHERE id = $3 
      RETURNING points, punishment_multiplier, streak;
    `;
    const result = await db.query(query, [pointsChange, multiplierChange, id]);
    return result.rows[0];
  } else {
    query = `
      UPDATE users 
      SET points = points + $1, 
          punishment_multiplier = punishment_multiplier + $2,
          streak = streak + $3
      WHERE id = $4 
      RETURNING points, punishment_multiplier, streak;
    `;
    const result = await db.query(query, [pointsChange, multiplierChange, streakChange, id]);
    return result.rows[0];
  }
};

module.exports = {
  createUser,
  getUserByEmail,
  getUserById,
  updateUserProfile,
  updateUserStats,
};
