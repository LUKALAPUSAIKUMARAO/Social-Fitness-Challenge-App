const db = require('../config/db');

const createChallengeTables = async () => {
  const query = `
    CREATE TABLE IF NOT EXISTS challenges (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      day_number INT UNIQUE NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS challenge_tasks (
      id SERIAL PRIMARY KEY,
      challenge_id INT REFERENCES challenges(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      quantity INT NOT NULL,
      unit VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  await db.query(query);
  await seedChallenges();
};

const seedChallenges = async () => {
  // Check if we have challenges
  const result = await db.query('SELECT COUNT(*) FROM challenges;');
  if (parseInt(result.rows[0].count) === 0) {
    console.log("Seeding initial fitness challenges...");
    const challenges = [
      { day: 1, title: 'Full Body Starter', tasks: [{ name: 'Pushups', qty: 15, unit: 'reps' }, { name: 'Squats', qty: 20, unit: 'reps' }, { name: 'Plank', qty: 30, unit: 'seconds' }] },
      { day: 2, title: 'Cardio Burn', tasks: [{ name: 'Jumping Jacks', qty: 50, unit: 'reps' }, { name: 'High Knees', qty: 40, unit: 'reps' }, { name: 'Burpees', qty: 10, unit: 'reps' }] },
      { day: 3, title: 'Core Crusher', tasks: [{ name: 'Crunches', qty: 30, unit: 'reps' }, { name: 'Leg Raises', qty: 20, unit: 'reps' }, { name: 'Bicycle Crunches', qty: 40, unit: 'reps' }] },
      { day: 4, title: 'Leg Day', tasks: [{ name: 'Squats', qty: 40, unit: 'reps' }, { name: 'Lunges', qty: 30, unit: 'reps' }, { name: 'Wall Sit', qty: 45, unit: 'seconds' }] },
      { day: 5, title: 'Upper Body Strength', tasks: [{ name: 'Pushups', qty: 25, unit: 'reps' }, { name: 'Tricep Dips', qty: 20, unit: 'reps' }, { name: 'Arm Circles', qty: 60, unit: 'seconds' }] },
      { day: 6, title: 'Full Body Endurance', tasks: [{ name: 'Burpees', qty: 15, unit: 'reps' }, { name: 'Mountain Climbers', qty: 50, unit: 'reps' }, { name: 'Plank', qty: 60, unit: 'seconds' }] },
      { day: 7, title: 'Active Recovery', tasks: [{ name: 'Stretching', qty: 10, unit: 'minutes' }, { name: 'Light Walk', qty: 15, unit: 'minutes' }] }
    ];

    for (const c of challenges) {
      const cRes = await db.query('INSERT INTO challenges (title, day_number) VALUES ($1, $2) RETURNING id;', [c.title, c.day]);
      const challengeId = cRes.rows[0].id;
      for (const t of c.tasks) {
        await db.query('INSERT INTO challenge_tasks (challenge_id, name, quantity, unit) VALUES ($1, $2, $3, $4);', [challengeId, t.name, t.qty, t.unit]);
      }
    }
  }
};

// Initialize table on load
createChallengeTables().catch(console.error);

const getChallengeByDay = async (dayNumber) => {
  // Normalize day number to 1-7 for loop cycle
  const normalizedDay = ((dayNumber - 1) % 7) + 1;
  
  const challengeQuery = `SELECT * FROM challenges WHERE day_number = $1;`;
  const challengeRes = await db.query(challengeQuery, [normalizedDay]);
  const challenge = challengeRes.rows[0];

  if (!challenge) return null;

  const tasksQuery = `SELECT id, name, quantity, unit FROM challenge_tasks WHERE challenge_id = $1;`;
  const tasksRes = await db.query(tasksQuery, [challenge.id]);

  return { ...challenge, tasks: tasksRes.rows };
};

module.exports = {
  getChallengeByDay,
};
