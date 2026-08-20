import express from 'express';
import { getIncidents, acknowledgeIncident } from '../controllers/incidentController.js';

const router = express.Router();

router.get('/', getIncidents);
router.patch('/:id/acknowledge', acknowledgeIncident);

export default router;
