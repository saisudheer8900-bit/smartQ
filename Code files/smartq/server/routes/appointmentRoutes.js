import express from 'express';
import {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  rescheduleAppointment,
  qrCheckIn,
  getHospitalAppointments,
  updateAppointmentStatus
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, authorize('patient'), bookAppointment);
router.get('/my', protect, authorize('patient'), getMyAppointments);
router.post('/qr-checkin', protect, authorize('patient', 'staff', 'hospital_admin'), qrCheckIn);
router.get('/hospital', protect, authorize('staff', 'hospital_admin'), getHospitalAppointments);

router.patch('/:id/cancel', protect, cancelAppointment);
router.patch('/:id/reschedule', protect, authorize('patient'), rescheduleAppointment);
router.patch('/:id/status', protect, authorize('staff', 'hospital_admin'), updateAppointmentStatus);

export default router;
