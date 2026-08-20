import axios from 'axios';

const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const fetchRooms = async () => {
  const res = await API.get('/rooms');
  return res.data;
};

export const fetchRoomById = async (id) => {
  const res = await API.get(`/rooms/${id}`);
  return res.data;
};

export const updateCameraState = async (id, cameraStatus) => {
  const res = await API.patch(`/rooms/${id}/camera`, { cameraStatus });
  return res.data;
};

export const fetchIncidents = async (params = {}) => {
  const res = await API.get('/incidents', { params });
  return res.data;
};

export const acknowledgeIncident = async (id, nurseName = "Nurse Sarah Jenkins") => {
  const res = await API.patch(`/incidents/${id}/acknowledge`, { nurseName });
  return res.data;
};

export const simulateEvent = async (roomId, eventType) => {
  const res = await API.post('/events/simulate', { roomId, eventType });
  return res.data;
};

export const resetSystemState = async () => {
  const res = await API.post('/events/reset');
  return res.data;
};

export const fetchAnalytics = async () => {
  const res = await API.get('/analytics');
  return res.data;
};

export default API;
