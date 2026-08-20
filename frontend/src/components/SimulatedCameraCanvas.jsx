import React, { useEffect, useRef, useState } from 'react';
import { Camera, Eye, EyeOff, AlertCircle, WifiOff } from 'lucide-react';

export const SimulatedCameraCanvas = ({
  status = 'NORMAL',
  cameraStatus = 'ONLINE',
  roomNumber = 'Room 101',
  patientName = 'Patient',
  height = 200,
  showControls = true
}) => {
  const canvasRef = useRef(null);
  const [showAIOverlay, setShowAIOverlay] = useState(true);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animationFrameId;

    let tick = 0;

    const render = () => {
      tick += 0.05;
      const width = canvas.width;
      const height = canvas.height;

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Handle Offline Camera
      if (cameraStatus === 'OFFLINE') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, width, height);

        // Render noise lines
        ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
        for (let i = 0; i < height; i += 4) {
          if (Math.sin(tick * 5 + i) > 0) {
            ctx.fillRect(0, i, width, 2);
          }
        }

        // Offline Banner
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(width / 2 - 90, height / 2 - 20, 180, 40);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('CAMERA FEED OFFLINE', width / 2, height / 2 + 5);

        // Subtext
        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px Inter, sans-serif';
        ctx.fillText('Check connection or power source', width / 2, height / 2 + 30);
        return;
      }

      // 1. Room Background (Dark medical surveillance aesthetic)
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#0f172a');
      grad.addColorStop(1, '#020617');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floor Grid Lines
      ctx.strokeStyle = 'rgba(51, 65, 85, 0.3)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, height * 0.4);
        ctx.lineTo(x - 40, height);
        ctx.stroke();
      }
      for (let y = height * 0.4; y < height; y += 20) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Hospital Bed Frame
      const bedX = width * 0.2;
      const bedY = height * 0.35;
      const bedW = width * 0.6;
      const bedH = height * 0.45;

      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bedX, bedY, bedW, bedH, 8);
      ctx.fill();
      ctx.stroke();

      // Bed Pillow & Mattress Details
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.roundRect(bedX + 10, bedY + 10, bedW * 0.25, bedH - 20, 6);
      ctx.fill();

      // Blanket Line
      ctx.fillStyle = '#0f766e';
      ctx.fillRect(bedX + bedW * 0.35, bedY + 5, bedW * 0.6, bedH - 10);

      // Patient Coordinates based on status
      let px, py, pw, ph, statusColor, statusLabel, poseJoints = [];

      const breatheOffset = Math.sin(tick * 2) * 2;

      if (status === 'NORMAL') {
        px = bedX + bedW * 0.15;
        py = bedY + bedH * 0.25 + breatheOffset;
        pw = bedW * 0.7;
        ph = bedH * 0.5;
        statusColor = '#22c55e';
        statusLabel = 'POSE: RESTING (NORMAL)';

        // Skeleton Joints in bed
        poseJoints = [
          { x: px + 20, y: py + ph * 0.5 }, // Head
          { x: px + 50, y: py + ph * 0.5 }, // Spine
          { x: px + 90, y: py + ph * 0.4 }, // Hip
          { x: px + 140, y: py + ph * 0.4 }, // Knee
          { x: px + 180, y: py + ph * 0.4 }  // Foot
        ];
      } else if (status === 'FALL_DETECTED') {
        // Patient on floor next to bed
        px = width * 0.25;
        py = height * 0.75 + Math.sin(tick * 4) * 1;
        pw = width * 0.5;
        ph = height * 0.2;
        statusColor = '#ef4444';
        statusLabel = 'CRITICAL: FALL DETECTED ON FLOOR';

        poseJoints = [
          { x: px + 15, y: py + 15 },
          { x: px + 45, y: py + 25 },
          { x: px + 85, y: py + 10 },
          { x: px + 125, y: py + 28 },
          { x: px + 160, y: py + 20 }
        ];

        // Impact Alert Indicator on floor
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(px + 45, py + 20, 30 + Math.sin(tick * 6) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      } else if (status === 'BED_EXIT') {
        // Patient standing beside bed
        px = bedX + bedW + 10;
        py = height * 0.25 + breatheOffset;
        pw = width * 0.18;
        ph = height * 0.6;
        statusColor = '#f97316';
        statusLabel = 'WARNING: UNASSISTED BED EXIT';

        poseJoints = [
          { x: px + pw * 0.5, y: py + 15 }, // Head
          { x: px + pw * 0.5, y: py + 45 }, // Shoulder
          { x: px + pw * 0.5, y: py + 85 }, // Hip
          { x: px + pw * 0.3, y: py + 130 }, // Left Knee
          { x: px + pw * 0.7, y: py + 130 }  // Right Knee
        ];
      } else if (status === 'HELP_GESTURE') {
        px = bedX + bedW * 0.15;
        py = bedY + bedH * 0.25 + breatheOffset;
        pw = bedW * 0.7;
        ph = bedH * 0.5;
        statusColor = '#eab308';
        statusLabel = 'ALERT: HELP GESTURE RECOGNIZED';

        // Raised Arm Pose
        const handY = py - 25 + Math.sin(tick * 8) * 4;
        poseJoints = [
          { x: px + 20, y: py + ph * 0.5 },
          { x: px + 45, y: py + ph * 0.3 }, // Shoulder
          { x: px + 40, y: handY }, // Raised Hand
          { x: px + 90, y: py + ph * 0.5 },
          { x: px + 150, y: py + ph * 0.5 }
        ];

        // Hand Glow Pulse
        ctx.fillStyle = 'rgba(234, 179, 8, 0.4)';
        ctx.beginPath();
        ctx.arc(px + 40, handY, 15 + Math.sin(tick * 6) * 4, 0, Math.PI * 2);
        ctx.fill();
      } else if (status === 'PROLONGED_INACTIVITY') {
        px = bedX + bedW * 0.15;
        py = bedY + bedH * 0.25;
        pw = bedW * 0.7;
        ph = bedH * 0.5;
        statusColor = '#3b82f6';
        statusLabel = 'NOTICE: PROLONGED INACTIVITY (45m+)';

        poseJoints = [
          { x: px + 20, y: py + ph * 0.5 },
          { x: px + 50, y: py + ph * 0.5 },
          { x: px + 90, y: py + ph * 0.5 },
          { x: px + 140, y: py + ph * 0.5 }
        ];
      }

      // Draw AI Detection Bounding Box & Keypoint Overlay
      if (showAIOverlay && px && py) {
        // AI Bounding Box
        ctx.strokeStyle = statusColor;
        ctx.lineWidth = 2;
        ctx.strokeRect(px, py, pw, ph);

        // Bounding Box Corner Brackets
        const len = 12;
        ctx.lineWidth = 3;
        // Top-Left
        ctx.beginPath(); ctx.moveTo(px, py + len); ctx.lineTo(px, py); ctx.lineTo(px + len, py); ctx.stroke();
        // Top-Right
        ctx.beginPath(); ctx.moveTo(px + pw - len, py); ctx.lineTo(px + pw, py); ctx.lineTo(px + pw, py + len); ctx.stroke();
        // Bottom-Left
        ctx.beginPath(); ctx.moveTo(px, py + ph - len); ctx.lineTo(px, py + ph); ctx.lineTo(px + len, py + ph); ctx.stroke();
        // Bottom-Right
        ctx.beginPath(); ctx.moveTo(px + pw - len, py + ph); ctx.lineTo(px + pw, py + ph); ctx.lineTo(px + pw, py + ph - len); ctx.stroke();

        // Skeleton Joints Line
        if (poseJoints.length > 1) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(poseJoints[0].x, poseJoints[0].y);
          for (let i = 1; i < poseJoints.length; i++) {
            ctx.lineTo(poseJoints[i].x, poseJoints[i].y);
          }
          ctx.stroke();

          // Joint dots
          poseJoints.forEach((j) => {
            ctx.fillStyle = statusColor;
            ctx.beginPath();
            ctx.arc(j.x, j.y, 4, 0, Math.PI * 2);
            ctx.fill();
          });
        }

        // Bounding Box Tag
        ctx.fillStyle = statusColor;
        ctx.fillRect(px, py - 20, Math.max(pw * 0.8, 140), 20);
        ctx.fillStyle = '#000000';
        ctx.font = 'bold 10px Inter, sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(`${patientName} | AI: 98.4%`, px + 6, py - 6);
      }

      // CCTV HUD Overlays
      // 1. Top Bar: Live REC dot + Camera ID
      ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
      ctx.fillRect(0, 0, width, 26);

      // Red REC dot
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(14, 13, 5 + Math.sin(tick * 4) * 1, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`CAM-AI • ${roomNumber}`, 26, 17);

      // Live Timestamp
      const now = new Date();
      const timeStr = now.toLocaleTimeString();
      ctx.textAlign = 'right';
      ctx.font = '11px "JetBrains Mono", monospace';
      ctx.fillStyle = '#00f2fe';
      ctx.fillText(`LIVE ${timeStr}`, width - 10, 17);

      // Bottom Status Banner
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(0, height - 24, width, 24);

      ctx.fillStyle = statusColor;
      ctx.beginPath();
      ctx.arc(12, height - 12, 4, 0, Math.PI * 2);
      ctx.fill();

      ctx.font = 'bold 10px Inter, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(statusLabel, 22, height - 8);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [status, cameraStatus, roomNumber, patientName, showAIOverlay]);

  return (
    <div className="relative group rounded-lg overflow-hidden border border-slate-800 bg-slate-950 shadow-inner">
      <canvas
        ref={canvasRef}
        width={360}
        height={height}
        className="w-full object-cover block"
      />

      {/* Control Buttons Overlay */}
      {showControls && cameraStatus === 'ONLINE' && (
        <div className="absolute top-2 right-2 opacity-80 group-hover:opacity-100 transition-opacity flex items-center space-x-1 bg-slate-900/80 backdrop-blur px-2 py-1 rounded text-xs text-slate-300">
          <button
            onClick={() => setShowAIOverlay(!showAIOverlay)}
            className="flex items-center space-x-1 hover:text-cyan-400 transition-colors"
            title="Toggle AI Pose & Box Overlay"
          >
            {showAIOverlay ? <Eye className="w-3.5 h-3.5 text-cyan-400" /> : <EyeOff className="w-3.5 h-3.5 text-slate-500" />}
            <span>AI Vision</span>
          </button>
        </div>
      )}

      {/* Offline Watermark */}
      {cameraStatus === 'OFFLINE' && (
        <div className="absolute inset-0 bg-slate-950/80 flex flex-col items-center justify-center text-slate-400 p-4">
          <WifiOff className="w-8 h-8 text-red-400 mb-2 animate-pulse" />
          <span className="font-semibold text-slate-200 text-sm">CAMERA OFFLINE</span>
          <span className="text-xs text-slate-500 mt-1">No video stream available</span>
        </div>
      )}
    </div>
  );
};
