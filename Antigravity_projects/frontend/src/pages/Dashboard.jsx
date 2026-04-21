import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getTodayChallenge, getTodayProgress, markTaskProgress, getProfile, getLeaderboard } from '../services/api';

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || '{}'));
  const [challenge, setChallenge] = useState(null);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [points, setPoints] = useState(0);
  const [multiplier, setMultiplier] = useState(1.0);
  const [leaderboard, setLeaderboard] = useState([]);
  const [groupName, setGroupName] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileData = await getProfile();
        if (profileData.user) {
          setUser(profileData.user);
          setPoints(profileData.user.points || 0);
        }

        const challengeData = await getTodayChallenge();
        setChallenge(challengeData.challenge);
        setMultiplier(challengeData.multiplier || 1.0);
        
        if (challengeData.challenge) {
          const progData = await getTodayProgress(challengeData.challenge.id);
          setProgressMap(progData.progress || {});
        }

        const lbData = await getLeaderboard();
        setLeaderboard(lbData.leaderboard || []);
        setGroupName(lbData.groupName || '');
      } catch (err) {
        if (err.message.includes('No token') || err.message.includes('not valid')) {
          handleLogout();
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleMarkTask = async (taskId, status) => {
    try {
      const res = await markTaskProgress(taskId, challenge.id, status);
      setProgressMap(prev => ({ ...prev, [taskId]: status }));
      if (res.stats) {
        setPoints(res.stats.points);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to update task');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  return (
    <div className="container" style={{ textAlign: 'left', minWidth: '400px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>Dashboard</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link to="/group" style={{ color: '#38bdf8', textDecoration: 'none' }}>My Group</Link>
          <Link to="/profile" style={{ color: '#38bdf8', textDecoration: 'none' }}>Profile</Link>
        </div>
      </div>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1e293b', padding: '1rem', borderRadius: '8px', marginTop: '1rem' }}>
        <div>
          <p style={{ margin: 0, color: '#cbd5e1' }}>Welcome back,</p>
          <h3 style={{ margin: 0 }}>{user.name}!</h3>
        </div>
        <div style={{ textAlign: 'right' }}>
          <p style={{ margin: 0, color: '#cbd5e1', fontSize: '0.9rem' }}>Total Points</p>
          <h2 style={{ margin: 0, color: '#10b981' }}>{points}</h2>
        </div>
      </div>
      
      <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#334155', borderRadius: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h3 style={{ marginTop: 0, color: '#38bdf8' }}>Today's Challenge</h3>
          {multiplier > 1.0 && (
            <span style={{ backgroundColor: '#ef4444', color: '#fff', padding: '0.2rem 0.5rem', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 'bold' }}>
              Difficulty: {multiplier}x (Punishment)
            </span>
          )}
        </div>
        {loading ? (
          <p>Loading challenge...</p>
        ) : challenge ? (
          <div>
            <h4 style={{ marginBottom: '0.5rem' }}>{challenge.title}</h4>
            <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
              {challenge.tasks.map((task) => (
                <li key={task.id} style={{ marginBottom: '1rem', padding: '1rem', backgroundColor: '#1e293b', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <span style={{ fontWeight: 'bold' }}>{task.name}</span> <br/>
                    <span style={{ fontSize: '0.9rem', color: '#cbd5e1' }}>{task.quantity} {task.unit}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      onClick={() => handleMarkTask(task.id, 'done')}
                      style={{ 
                        padding: '0.5rem 1rem', 
                        backgroundColor: progressMap[task.id] === 'done' ? '#10b981' : '#475569', 
                        color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' 
                      }}>
                      Done
                    </button>
                    <button 
                      onClick={() => handleMarkTask(task.id, 'missed')}
                      style={{ 
                        padding: '0.5rem 1rem', 
                        backgroundColor: progressMap[task.id] === 'missed' ? '#ef4444' : '#475569', 
                        color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' 
                      }}>
                      Missed
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p>No challenge available for today.</p>
        )}
      </div>

      {leaderboard.length > 0 && (
        <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#334155', borderRadius: '8px' }}>
          <h3 style={{ marginTop: 0, color: '#fcd34d' }}>🏆 {groupName} Leaderboard</h3>
          <ul style={{ paddingLeft: 0, listStyle: 'none' }}>
            {leaderboard.map((member, index) => (
              <li key={member.id} style={{ 
                marginBottom: '0.5rem', 
                padding: '0.75rem', 
                backgroundColor: member.id === user.id ? '#475569' : '#1e293b', 
                borderRadius: '4px', 
                display: 'flex', 
                justifyContent: 'space-between' 
              }}>
                <div>
                  <span style={{ fontWeight: 'bold' }}>{index + 1}. {member.name}</span>
                  {member.id === user.id && <span style={{ fontSize: '0.8rem', marginLeft: '0.5rem', color: '#38bdf8' }}>(You)</span>}
                </div>
                <div style={{ display: 'flex', gap: '1rem', color: '#cbd5e1' }}>
                  <span>Points: <strong style={{ color: '#10b981' }}>{member.points}</strong></span>
                  <span>Streak: <strong>🔥 {member.streak}</strong></span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{ marginTop: '2rem' }}>
        <button onClick={handleLogout} style={{ marginTop: '1rem', padding: '0.5rem', backgroundColor: '#ef4444', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Dashboard;
