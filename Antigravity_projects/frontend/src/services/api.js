const API_URL = 'http://localhost:5000/api';

export const loginUser = async (email, password) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to login');
  }
  return data;
};

export const signupUser = async (name, email, password) => {
  const response = await fetch(`${API_URL}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password }),
  });
  
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Failed to signup');
  }
  return data;
};

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  };
};

export const getProfile = async () => {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to fetch profile');
  return data;
};

export const updateProfile = async (profileData) => {
  const response = await fetch(`${API_URL}/profile`, {
    method: 'PUT',
    headers: getAuthHeaders(),
    body: JSON.stringify(profileData),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to update profile');
  return data;
};

export const getTodayChallenge = async () => {
  const response = await fetch(`${API_URL}/challenges/today`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to fetch today challenge');
  return data;
};

export const getTodayProgress = async (challengeId) => {
  const response = await fetch(`${API_URL}/progress/today/${challengeId}`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to fetch progress');
  return data;
};

export const markTaskProgress = async (taskId, challengeId, status) => {
  const response = await fetch(`${API_URL}/progress/mark`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ taskId, challengeId, status }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to update progress');
  return data;
};

export const getLeaderboard = async () => {
  const response = await fetch(`${API_URL}/leaderboard`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to fetch leaderboard');
  return data;
};

export const getMyGroup = async () => {
  const response = await fetch(`${API_URL}/groups/my-group`, {
    method: 'GET',
    headers: getAuthHeaders(),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to fetch group');
  return data;
};

export const createGroup = async (name) => {
  const response = await fetch(`${API_URL}/groups/create`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ name }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to create group');
  return data;
};

export const joinGroup = async (inviteCode) => {
  const response = await fetch(`${API_URL}/groups/join`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ inviteCode }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Failed to join group');
  return data;
};
