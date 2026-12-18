import express from 'express';
import {
  getPlatformOverview,
  getAllHospitals,
  updateHospitalStatus,
  getAllUsers,
  toggleUserActive,
  getPlatformActivityLogs
} from '../controllers/superAdminController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect, authorize('super_admin'));

router.get('/overview', getPlatformOverview);
router.get('/hospitals', getAllHospitals);
router.patch('/hospitals/:id/status', updateHospitalStatus);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle', toggleUserActive);
router.get('/activity', getPlatformActivityLogs);

export default router;
