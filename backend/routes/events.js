import express from 'express';
import { simulateEvent, resetSystem } from '../controllers/eventController.js';

const router = express.Router();

router.post('/simulate', simulateEvent);
router.post('/reset', resetSystem);

export default router;
