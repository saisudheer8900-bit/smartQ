import express from 'express';
import {
  getLiveQueue,
  getHospitalQueuesOverview,
  joinLiveQueue,
  getMyActiveTokens,
  addWalkInToken,
  callNextPatient,
  updateTokenStatus,
  toggleDepartmentQueuePause
} from '../controllers/queueController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/hospital', protect, authorize('staff', 'hospital_admin'), getHospitalQueuesOverview);
router.get('/my', protect, authorize('patient'), getMyActiveTokens);
router.post('/join', protect, authorize('patient'), joinLiveQueue);
router.post('/walk-in', protect, authorize('staff', 'hospital_admin'), addWalkInToken);
router.post('/call-next', protect, authorize('staff', 'hospital_admin'), callNextPatient);
router.patch('/tokens/:id/status', protect, authorize('staff', 'hospital_admin'), updateTokenStatus);
router.patch('/departments/:departmentId/pause', protect, authorize('staff', 'hospital_admin'), toggleDepartmentQueuePause);

router.get('/:hospitalId/:departmentId', getLiveQueue);

export default router;
