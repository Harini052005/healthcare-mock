import { dataStore } from '../services/dataStore.js';

export const getRooms = (req, res) => {
  try {
    const rooms = dataStore.getRooms();
    res.json({ success: true, count: rooms.length, data: rooms });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getRoomById = (req, res) => {
  try {
    const { id } = req.params;
    const room = dataStore.getRoomById(id);
    if (!room) {
      return res.status(404).json({ success: false, message: `Room ${id} not found` });
    }
    const incidents = dataStore.getIncidents({ room: id });
    res.json({ success: true, data: { ...room, incidents } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCameraStatus = (req, res) => {
  try {
    const { id } = req.params;
    const { cameraStatus } = req.body;
    if (!["ONLINE", "OFFLINE"].includes(cameraStatus)) {
      return res.status(400).json({ success: false, message: "cameraStatus must be ONLINE or OFFLINE" });
    }
    const room = dataStore.updateRoomCameraStatus(id, cameraStatus);
    if (!room) {
      return res.status(404).json({ success: false, message: `Room ${id} not found` });
    }

    // Emit live socket update if available
    const io = req.app.get('io');
    if (io) {
      io.emit('room_updated', room);
    }

    res.json({ success: true, message: `Camera status updated to ${cameraStatus}`, data: room });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
