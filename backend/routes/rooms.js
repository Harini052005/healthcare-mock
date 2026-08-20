import express from 'express';
import { getRooms, getRoomById, updateCameraStatus } from '../controllers/roomController.js';

const router = express.Router();

router.get('/', getRooms);
router.get('/:id', getRoomById);
router.patch('/:id/camera', updateCameraStatus);

export default router;
