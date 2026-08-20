import { dataStore } from '../services/dataStore.js';

export const simulateEvent = (req, res) => {
  try {
    const { roomId, eventType } = req.body;
    if (!roomId || !eventType) {
      return res.status(400).json({ success: false, message: "roomId and eventType are required" });
    }

    const validEvents = ["FALL_DETECTED", "BED_EXIT", "HELP_GESTURE", "PROLONGED_INACTIVITY"];
    if (!validEvents.includes(eventType)) {
      return res.status(400).json({ success: false, message: `Invalid eventType. Allowed: ${validEvents.join(", ")}` });
    }

    const result = dataStore.simulateEvent({ roomId, eventType });

    // Live socket broadcast
    const io = req.app.get('io');
    if (io) {
      io.emit('new_alert', {
        room: result.room,
        incident: result.incident,
        aiResult: result.aiResult
      });
      io.emit('rooms_updated', dataStore.getRooms());
    }

    res.json({
      success: true,
      message: `Simulated ${eventType} in ${result.room.roomNumber}`,
      data: result
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const resetSystem = (req, res) => {
  try {
    const state = dataStore.resetAll();
    const io = req.app.get('io');
    if (io) {
      io.emit('system_reset', state);
      io.emit('rooms_updated', state.rooms);
    }
    res.json({ success: true, message: "System state reset to baseline default", data: state });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
