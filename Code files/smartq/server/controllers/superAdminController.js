import Hospital from '../models/Hospital.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import QueueToken from '../models/QueueToken.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import ActivityLog from '../models/ActivityLog.js';
import { getTodayDateString, createPatientNotification } from '../utils/queueHelper.js';
import { logActivity } from '../utils/activityLogger.js';

export const getPlatformOverview = async (req, res, next) => {
  try {
    const today = getTodayDateString();
    const [
      totalHospitals,
      pendingHospitals,
      approvedHospitals,
      rejectedHospitals,
      totalUsers,
      totalPatients,
      totalStaff,
      totalAppointments,
      todayTokens,
      recentLogs
    ] = await Promise.all([
      Hospital.countDocuments(),
      Hospital.countDocuments({ status: 'pending' }),
      Hospital.countDocuments({ status: 'approved' }),
      Hospital.countDocuments({ status: 'rejected' }),
      User.countDocuments(),
      User.countDocuments({ role: 'patient' }),
      User.countDocuments({ role: { $in: ['staff', 'hospital_admin'] } }),
      Appointment.countDocuments(),
      QueueToken.countDocuments({ queueDate: today }),
      ActivityLog.find().sort({ createdAt: -1 }).limit(12).lean()
    ]);

    // Last 7 days platform activity chart
    const weeklyTrend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const [appointments, tokens] = await Promise.all([
        Appointment.countDocuments({ appointmentDate: dateStr }),
        QueueToken.countDocuments({ queueDate: dateStr })
      ]);
      weeklyTrend.push({ label, date: dateStr, appointments, tokens });
    }

    res.json({
      success: true,
      data: {
        stats: {
          totalHospitals,
          pendingHospitals,
          approvedHospitals,
          rejectedHospitals,
          totalUsers,
          totalPatients,
          totalStaff,
          totalAppointments,
          todayTokens
        },
        weeklyTrend,
        recentLogs
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getAllHospitals = async (req, res, next) => {
  try {
    const { status = '', search = '' } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const hospitals = await Hospital.find(filter)
      .populate('adminId', 'name email phone')
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await Promise.all(
      hospitals.map(async (h) => {
        const [departmentsCount, doctorsCount, appointmentsCount] = await Promise.all([
          Department.countDocuments({ hospitalId: h._id }),
          Doctor.countDocuments({ hospitalId: h._id }),
          Appointment.countDocuments({ hospitalId: h._id })
        ]);
        return {
          ...h,
          departmentsCount,
          doctorsCount,
          appointmentsCount
        };
      })
    );

    res.json({
      success: true,
      data: enriched
    });
  } catch (error) {
    next(error);
  }
};

export const updateHospitalStatus = async (req, res, next) => {
  try {
    const { status, rejectionReason = '' } = req.body;
    if (!['approved', 'rejected', 'pending'].includes(status)) {
      res.status(400);
      throw new Error('Invalid status');
    }

    const hospital = await Hospital.findById(req.params.id);
    if (!hospital) {
      res.status(404);
      throw new Error('Hospital not found');
    }

    hospital.status = status;
    hospital.rejectionReason = status === 'rejected' ? rejectionReason : '';
    await hospital.save();

    await logActivity({
      actor: req.user,
      action: `HOSPITAL_${status.toUpperCase()}`,
      entityType: 'Hospital',
      entityId: hospital._id,
      details: `${hospital.name} marked as ${status}`
    });

    if (hospital.adminId) {
      await createPatientNotification({
        userId: hospital.adminId,
        title: `Hospital Registration ${status === 'approved' ? 'Approved' : 'Updated'}`,
        message:
          status === 'approved'
            ? `${hospital.name} has been approved! Your hospital portal is now active.`
            : `${hospital.name} registration status changed to ${status}.${rejectionReason ? ` Reason: ${rejectionReason}` : ''}`,
        type: 'system',
        metadata: { hospitalId: hospital._id, status }
      });
    }

    res.json({
      success: true,
      message: `Hospital ${status} successfully`,
      data: hospital
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (req, res, next) => {
  try {
    const { role = '', search = '' } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(filter)
      .select('-password')
      .populate('hospitalId', 'name city')
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      success: true,
      data: users
    });
  } catch (error) {
    next(error);
  }
};

export const toggleUserActive = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    if (String(user._id) === String(req.user._id)) {
      res.status(400);
      throw new Error('Cannot deactivate your own Super Admin account');
    }

    user.isActive = !user.isActive;
    await user.save();

    await logActivity({
      actor: req.user,
      action: user.isActive ? 'USER_ACTIVATED' : 'USER_DEACTIVATED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} (${user.role}) ${user.isActive ? 'activated' : 'deactivated'}`
    });

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'}`,
      data: { _id: user._id, isActive: user.isActive }
    });
  } catch (error) {
    next(error);
  }
};

export const getPlatformActivityLogs = async (req, res, next) => {
  try {
    const logs = await ActivityLog.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};
