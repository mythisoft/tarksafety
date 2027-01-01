import { Router } from 'express';
import {
  createLog,
  getLogs,
  getLogById,
  updateLog,
  deleteLog,
  deleteLogsBulk,
  getLogStats
} from '../controllers/activityLogController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

// Create log entry (can be called by other controllers internally)
router.post('/', protect, createLog);

// Get all logs with filtering and pagination
router.get('/', protect, getLogs);

// Get log statistics
router.get('/stats', protect, getLogStats);

// Get single log by ID
router.get('/:id', protect, getLogById);

// Update log entry
router.patch('/:id', protect, updateLog);

// Delete single log entry
router.delete('/:id', protect, deleteLog);

// Bulk delete log entries
router.post('/bulk/delete', protect, deleteLogsBulk);

export default router;