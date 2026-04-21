import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMyGroup, createGroup, joinGroup } from '../services/api';

function Group() {
  const [group, setGroup] = useState(null);
  const [loading, setLoading] = useState(true);
  const [createName, setCreateName] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchGroup = async () => {
    try {
      const data = await getMyGroup();
      setGroup(data.group);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroup();
  }, []);

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await createGroup(createName);
      setSuccess('Group created successfully!');
      fetchGroup();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleJoinGroup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await joinGroup(inviteCode);
      setSuccess('Successfully joined the group!');
      fetchGroup();
    } catch (err) {
      setError(err.message);
    }
  };

  if (loading) return <div className="container">Loading...</div>;

  return (
    <div className="container" style={{ textAlign: 'left', minWidth: '400px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2>My Group</h2>
        <Link to="/dashboard" style={{ color: '#38bdf8', textDecoration: 'none' }}>Back to Dashboard</Link>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}

      {group ? (
        <div style={{ marginTop: '1rem', padding: '1.5rem', backgroundColor: '#334155', borderRadius: '8px' }}>
          <h3 style={{ color: '#38bdf8', marginTop: 0 }}>{group.name}</h3>
          <p><strong>Invite Code:</strong> {group.invite_code}</p>
          
          <h4 style={{ marginTop: '1.5rem', marginBottom: '0.5rem' }}>Members ({group.members.length}/10)</h4>
          <ul style={{ paddingLeft: '1.2rem', color: '#cbd5e1' }}>
            {group.members.map((member) => (
              <li key={member.id} style={{ marginBottom: '0.5rem' }}>{member.name}</li>
            ))}
          </ul>
        </div>
      ) : (
        <div style={{ marginTop: '1rem' }}>
          <p>You are not in a group yet. Create or join one to compete with friends!</p>
          
          <div style={{ marginTop: '2rem', padding: '1.5rem', backgroundColor: '#334155', borderRadius: '8px' }}>
            <h4 style={{ marginTop: 0 }}>Create a Group</h4>
            <form onSubmit={handleCreateGroup} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                placeholder="Group Name" 
                value={createName} 
                onChange={(e) => setCreateName(e.target.value)} 
                required 
                style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: 'none' }}
              />
              <button type="submit" style={{ padding: '0.5rem 1rem', backgroundColor: '#38bdf8', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Create</button>
            </form>
          </div>

          <div style={{ marginTop: '1rem', padding: '1.5rem', backgroundColor: '#334155', borderRadius: '8px' }}>
            <h4 style={{ marginTop: 0 }}>Join a Group</h4>
            <form onSubmit={handleJoinGroup} style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                placeholder="Invite Code (e.g. A1B2C3D4)" 
                value={inviteCode} 
                onChange={(e) => setInviteCode(e.target.value)} 
                required 
                style={{ flex: 1, padding: '0.5rem', borderRadius: '4px', border: 'none' }}
              />
              <button type="submit" style={{ padding: '0.5rem 1rem', backgroundColor: '#10b981', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Join</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Group;
