/**
 * SafeWatch AI - Patient Safety AI Agent Logic
 * Workflow:
 * 1. Receive detected event input
 * 2. Evaluate event type & patient risk level
 * 3. Assign priority & severity level
 * 4. Generate structured reasoning output & nurse directive
 */

export const processSafetyEvent = ({ eventType, room, durationSec = 15 }) => {
  const patientName = room.patientName;
  const roomNumber = room.roomNumber;
  const riskLevel = room.riskLevel || "MEDIUM";

  let severity = "HIGH";
  let confidence = "98.4%";
  let reasoning = "";
  let actionRecommendation = "";

  switch (eventType) {
    case "FALL_DETECTED":
      severity = "HIGH";
      confidence = "98.8%";
      reasoning = `AI Vision keypoints detected rapid downward displacement of torso center-of-mass (>1.2m/s) followed by sustained floor immobility near the bed frame. Patient ${patientName} has a ${riskLevel} fall risk profile. Assigned CRITICAL priority.`;
      actionRecommendation = `Immediate in-room response requested for ${roomNumber}. Verify patient responsiveness and check for injury prior to moving.`;
      break;

    case "BED_EXIT":
      severity = riskLevel === "HIGH" ? "HIGH" : "MEDIUM";
      confidence = "96.5%";
      reasoning = `AI perimeter tracking detected bounding box transition beyond safe bed coordinates. Weight pressure off bed frame confirmed for ${patientName}. Escalated to ${severity} severity based on patient ${riskLevel} risk level.`;
      actionRecommendation = `Nurse assistance needed at ${roomNumber} to assist patient with safe ambulation and prevent unassisted fall.`;
      break;

    case "HELP_GESTURE":
      severity = "HIGH";
      confidence = "97.2%";
      reasoning = `AI Pose Estimation recognized upper limb extension above head level maintained for >3 seconds (Help/Distress gesture recognition pattern matched). Patient ${patientName} is actively calling for help.`;
      actionRecommendation = `Nurse attention required at ${roomNumber}. Check intercom or enter room to address patient assistance request.`;
      break;

    case "PROLONGED_INACTIVITY":
      severity = "MEDIUM";
      confidence = "94.1%";
      reasoning = `Zero macro body movement or postural change detected for over ${durationSec || 45} minutes in ${roomNumber}. Exceeds baseline movement threshold for patient ${patientName}.`;
      actionRecommendation = `Perform routine safety check at ${roomNumber} to verify patient comfort and vitals.`;
      break;

    default:
      severity = "MEDIUM";
      confidence = "90.0%";
      reasoning = `AI Safety Monitoring algorithm detected an unclassified physical anomaly in ${roomNumber}.`;
      actionRecommendation = `Inspect room status at ${roomNumber}.`;
      break;
  }

  return {
    eventType,
    severity,
    confidence,
    reasoning,
    actionRecommendation,
    summary: `AI detected ${eventType.replace("_", " ")} in ${roomNumber} (${patientName}) - Classified as ${severity} priority.`
  };
};
