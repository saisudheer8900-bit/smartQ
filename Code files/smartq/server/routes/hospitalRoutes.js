import express from 'express';
import {
  getApprovedHospitals,
  getHospitalDetails,
  getMyHospitalDashboard,
  updateMyHospital,
  getHospitalDepartments,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getHospitalDoctors,
  addDoctor,
  updateDoctor,
  deleteDoctor,
  getHospitalServices,
  addService,
  updateService,
  deleteService,
  getHospitalStaff,
  addStaffMember,
  toggleStaffStatus,
  deleteStaffMember,
  getHospitalReports
} from '../controllers/hospitalController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

// Hospital Admin & Staff management routes (placed before /:id)
router.get('/admin/dashboard', protect, authorize('hospital_admin'), getMyHospitalDashboard);
router.put('/admin/profile', protect, authorize('hospital_admin'), upload.single('logo'), updateMyHospital);
router.get('/admin/reports', protect, authorize('hospital_admin'), getHospitalReports);

router.get('/admin/departments', protect, authorize('hospital_admin', 'staff'), getHospitalDepartments);
router.post('/admin/departments', protect, authorize('hospital_admin'), addDepartment);
router.put('/admin/departments/:id', protect, authorize('hospital_admin'), updateDepartment);
router.delete('/admin/departments/:id', protect, authorize('hospital_admin'), deleteDepartment);

router.get('/admin/doctors', protect, authorize('hospital_admin', 'staff'), getHospitalDoctors);
router.post('/admin/doctors', protect, authorize('hospital_admin'), upload.single('avatar'), addDoctor);
router.put('/admin/doctors/:id', protect, authorize('hospital_admin'), upload.single('avatar'), updateDoctor);
router.delete('/admin/doctors/:id', protect, authorize('hospital_admin'), deleteDoctor);

router.get('/admin/services', protect, authorize('hospital_admin', 'staff'), getHospitalServices);
router.post('/admin/services', protect, authorize('hospital_admin'), addService);
router.put('/admin/services/:id', protect, authorize('hospital_admin'), updateService);
router.delete('/admin/services/:id', protect, authorize('hospital_admin'), deleteService);

router.get('/admin/staff', protect, authorize('hospital_admin'), getHospitalStaff);
router.post('/admin/staff', protect, authorize('hospital_admin'), addStaffMember);
router.patch('/admin/staff/:id/toggle', protect, authorize('hospital_admin'), toggleStaffStatus);
router.delete('/admin/staff/:id', protect, authorize('hospital_admin'), deleteStaffMember);

// Public / Patient discovery routes
router.get('/', getApprovedHospitals);
router.get('/:id', getHospitalDetails);

export default router;
