import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getProfile, updateProfile } from '../services/api';

function Profile() {
  const [weight, setWeight] = useState('');
  const [height, setHeight] = useState('');
  const [fitnessGoal, setFitnessGoal] = useState('');
  const [bmi, setBmi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await getProfile();
        if (data.user) {
          setWeight(data.user.weight || '');
          setHeight(data.user.height || '');
          setFitnessGoal(data.user.fitness_goal || '');
          setBmi(data.bmi);
        }
      } catch (err) {
        if (err.message.includes('No token') || err.message.includes('not valid')) {
          localStorage.removeItem('token');
          navigate('/login');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const data = await updateProfile({ weight, height, fitnessGoal });
      setBmi(data.bmi);
      setMessage('Profile updated successfully!');
    } catch (err) {
      setMessage('Error: ' + err.message);
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container" style={{ textAlign: 'left' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>User Profile</h2>
        <Link to="/dashboard" style={{ color: '#38bdf8', textDecoration: 'none' }}>Back to Dashboard</Link>
      </div>

      {message && <p style={{ color: message.includes('Error') ? 'red' : 'green' }}>{message}</p>}
      
      <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Weight (kg)</label>
          <input 
            type="number" 
            step="0.1"
            value={weight} 
            onChange={(e) => setWeight(e.target.value)} 
            style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Height (cm)</label>
          <input 
            type="number" 
            step="0.1"
            value={height} 
            onChange={(e) => setHeight(e.target.value)} 
            style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '0.5rem' }}>Fitness Goal</label>
          <select 
            value={fitnessGoal} 
            onChange={(e) => setFitnessGoal(e.target.value)}
            style={{ width: '100%', padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
          >
            <option value="">Select a goal</option>
            <option value="Lose Weight">Lose Weight</option>
            <option value="Build Muscle">Build Muscle</option>
            <option value="Improve Endurance">Improve Endurance</option>
            <option value="Maintain Fitness">Maintain Fitness</option>
          </select>
        </div>
        
        <button type="submit" style={{ padding: '0.5rem', backgroundColor: '#38bdf8', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', marginTop: '1rem' }}>
          Save Profile
        </button>
      </form>

      {bmi && (
        <div style={{ marginTop: '2rem', padding: '1rem', backgroundColor: '#334155', borderRadius: '8px' }}>
          <h3>Your BMI: {bmi}</h3>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#cbd5e1' }}>
            {bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal weight' : bmi < 30 ? 'Overweight' : 'Obese'}
          </p>
        </div>
      )}
    </div>
  );
}

export default Profile;
