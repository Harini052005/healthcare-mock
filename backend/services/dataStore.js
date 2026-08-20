import { INITIAL_ROOMS, INITIAL_INCIDENTS } from '../data/initialData.js';
import { processSafetyEvent } from './aiAgentService.js';

let rooms = JSON.parse(JSON.stringify(INITIAL_ROOMS));
let incidents = JSON.parse(JSON.stringify(INITIAL_INCIDENTS));

export const dataStore = {
  getRooms: () => rooms,

  getRoomById: (id) => rooms.find((r) => r.id === String(id)),

  updateRoomCameraStatus: (id, status) => {
    const room = rooms.find((r) => r.id === String(id));
    if (room) {
      room.cameraStatus = status; // ONLINE or OFFLINE
      if (status === "OFFLINE") {
        room.lastActivity = "Camera Feed Disconnected";
      } else {
        room.lastActivity = "Camera reconnected - Stream online";
      }
    }
    return room;
  },

  getIncidents: ({ room, severity, eventType, status } = {}) => {
    let result = [...incidents];
    if (room) {
      result = result.filter(
        (i) => i.roomId === String(room) || i.roomNumber.toLowerCase().includes(String(room).toLowerCase())
      );
    }
    if (severity) {
      result = result.filter((i) => i.severity.toUpperCase() === severity.toUpperCase());
    }
    if (eventType) {
      result = result.filter((i) => i.eventType.toUpperCase() === eventType.toUpperCase());
    }
    if (status) {
      result = result.filter((i) => i.status.toUpperCase() === status.toUpperCase());
    }
    // Return newest first
    return result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  },

  acknowledgeIncident: (incidentId, nurseName = "Nurse Sarah Jenkins") => {
    let incident = incidents.find((i) => i.id === String(incidentId));

    // Fallback 1: Match active incident by room ID or room number
    if (!incident) {
      incident = incidents.find(
        (i) => (i.roomId === String(incidentId) || i.roomNumber.toLowerCase().includes(String(incidentId).toLowerCase())) && i.status === "ACTIVE"
      );
    }

    // Fallback 2: Match any active incident in system
    if (!incident && incidents.length > 0) {
      incident = incidents.find((i) => i.status === "ACTIVE") || incidents[0];
    }

    if (incident) {
      incident.status = "ACKNOWLEDGED";
      incident.acknowledgedBy = nurseName;
      incident.acknowledgedAt = new Date().toISOString();

      // Clear matching room currentEvent
      const room = rooms.find(
        (r) => r.id === incident.roomId || (r.currentEvent && (r.currentEvent.id === incidentId || r.currentEvent.id === incident.id))
      );
      if (room) {
        room.status = "NORMAL";
        room.currentEvent = null;
        room.lastActivity = `Event acknowledged by ${nurseName} at ${new Date().toLocaleTimeString()}`;
      }
    }
    return incident;
  },

  simulateEvent: ({ roomId, eventType }) => {
    const room = rooms.find((r) => r.id === String(roomId));
    if (!room) {
      throw new Error(`Room with ID ${roomId} not found`);
    }

    if (room.cameraStatus === "OFFLINE") {
      throw new Error(`Cannot trigger AI alert: Camera in ${room.roomNumber} is OFFLINE.`);
    }

    // Process event through AI Safety Agent
    const aiResult = processSafetyEvent({ eventType, room });

    const newIncidentId = `inc-${Date.now().toString().slice(-6)}`;
    const timestamp = new Date().toISOString();

    const eventDetails = {
      id: newIncidentId,
      eventType: eventType,
      severity: aiResult.severity,
      timestamp,
      details: aiResult.summary,
      acknowledged: false
    };

    // Update Room state
    room.status = eventType;
    room.currentEvent = eventDetails;
    room.lastActivity = `${eventType.replace("_", " ")} detected (${new Date().toLocaleTimeString()})`;

    // Create Incident record
    const newIncident = {
      id: newIncidentId,
      roomId: room.id,
      roomNumber: room.roomNumber,
      patientName: room.patientName,
      eventType,
      severity: aiResult.severity,
      timestamp,
      status: "ACTIVE",
      aiExplanation: aiResult.reasoning,
      aiActionRecommendation: aiResult.actionRecommendation,
      acknowledgedBy: null,
      acknowledgedAt: null
    };

    incidents.unshift(newIncident);

    return {
      room,
      incident: newIncident,
      aiResult
    };
  },

  resetAll: () => {
    rooms = JSON.parse(JSON.stringify(INITIAL_ROOMS));
    incidents = JSON.parse(JSON.stringify(INITIAL_INCIDENTS));
    return { rooms, incidents };
  },

  getAnalyticsSummary: () => {
    const totalRooms = rooms.length;
    const normalCount = rooms.filter((r) => r.status === "NORMAL").length;
    const needsAttentionCount = rooms.filter((r) => ["BED_EXIT", "PROLONGED_INACTIVITY", "HELP_GESTURE"].includes(r.status)).length;
    const criticalAlertsCount = rooms.filter((r) => r.status === "FALL_DETECTED").length;

    const totalIncidents = incidents.length;
    const fallsCount = incidents.filter((i) => i.eventType === "FALL_DETECTED").length;
    const bedExitsCount = incidents.filter((i) => i.eventType === "BED_EXIT").length;
    const helpGesturesCount = incidents.filter((i) => i.eventType === "HELP_GESTURE").length;
    const inactivityCount = incidents.filter((i) => i.eventType === "PROLONGED_INACTIVITY").length;

    const activeIncidents = incidents.filter((i) => i.status === "ACTIVE").length;
    const acknowledgedIncidents = incidents.filter((i) => i.status === "ACKNOWLEDGED").length;
    const resolvedIncidents = incidents.filter((i) => i.status === "RESOLVED").length;

    const incidentsByRoom = rooms.map((r) => {
      const roomIncidents = incidents.filter((i) => i.roomId === r.id);
      return {
        roomNumber: r.roomNumber,
        patientName: r.patientName,
        riskLevel: r.riskLevel,
        count: roomIncidents.length,
        falls: roomIncidents.filter((i) => i.eventType === "FALL_DETECTED").length,
        bedExits: roomIncidents.filter((i) => i.eventType === "BED_EXIT").length,
        helpGestures: roomIncidents.filter((i) => i.eventType === "HELP_GESTURE").length,
        inactivity: roomIncidents.filter((i) => i.eventType === "PROLONGED_INACTIVITY").length
      };
    });

    return {
      summary: {
        totalRooms,
        normalCount,
        needsAttentionCount,
        criticalAlertsCount
      },
      incidentCounts: {
        total: totalIncidents,
        falls: fallsCount,
        bedExits: bedExitsCount,
        helpGestures: helpGesturesCount,
        inactivity: inactivityCount
      },
      statusBreakdown: {
        active: activeIncidents,
        acknowledged: acknowledgedIncidents,
        resolved: resolvedIncidents
      },
      incidentsByRoom
    };
  }
};
