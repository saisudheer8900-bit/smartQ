import express from 'express';
import {
  registerUser,
  registerHospital,
  loginUser,
  getUserProfile,
  updateUserProfile,
  getMyNotifications,
  markNotificationsRead
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';

const router = express.Router();

router.post('/register', registerUser);
router.post('/register-hospital', upload.single('logo'), registerHospital);
router.post('/login', loginUser);
router.get('/me', protect, getUserProfile);
router.put('/profile', protect, upload.single('avatar'), updateUserProfile);
router.get('/notifications', protect, getMyNotifications);
router.put('/notifications/read', protect, markNotificationsRead);

export default router;
