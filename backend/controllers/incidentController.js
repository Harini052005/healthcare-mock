import { dataStore } from '../services/dataStore.js';

export const getIncidents = (req, res) => {
  try {
    const { room, severity, eventType, status } = req.query;
    const incidents = dataStore.getIncidents({ room, severity, eventType, status });
    res.json({ success: true, count: incidents.length, data: incidents });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const acknowledgeIncident = (req, res) => {
  try {
    const { id } = req.params;
    const { nurseName } = req.body;
    const incident = dataStore.acknowledgeIncident(id, nurseName || "Nurse Sarah");
    if (!incident) {
      return res.status(404).json({ success: false, message: `Incident ${id} not found` });
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('incident_acknowledged', incident);
      io.emit('rooms_updated', dataStore.getRooms());
    }

    res.json({ success: true, message: "Incident acknowledged", data: incident });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
