import Hospital from '../models/Hospital.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import Service from '../models/Service.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import QueueToken from '../models/QueueToken.js';
import { getTodayDateString } from '../utils/queueHelper.js';
import { logActivity } from '../utils/activityLogger.js';

// PUBLIC / PATIENT: List approved hospitals with search & summary metrics
export const getApprovedHospitals = async (req, res, next) => {
  try {
    const { search = '', city = '', type = '' } = req.query;
    const filter = { status: 'approved' };

    if (city) {
      filter.city = { $regex: city, $options: 'i' };
    }
    if (type) {
      filter.type = { $regex: type, $options: 'i' };
    }
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { city: { $regex: search, $options: 'i' } },
        { address: { $regex: search, $options: 'i' } },
        { type: { $regex: search, $options: 'i' } }
      ];
    }

    const hospitals = await Hospital.find(filter).sort({ name: 1 }).lean();
    const today = getTodayDateString();

    const enriched = await Promise.all(
      hospitals.map(async (h) => {
        const [departments, doctorCount, waitingCount, servingCount] = await Promise.all([
          Department.find({ hospitalId: h._id, isActive: true }).select('name code avgWaitMinutes').lean(),
          Doctor.countDocuments({ hospitalId: h._id, isAvailable: true }),
          QueueToken.countDocuments({ hospitalId: h._id, queueDate: today, status: 'waiting' }),
          QueueToken.countDocuments({ hospitalId: h._id, queueDate: today, status: 'serving' })
        ]);

        return {
          ...h,
          departments,
          doctorCount,
          waitingCount,
          servingCount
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

// PUBLIC / PATIENT: Full hospital profile with departments, doctors, services & live queue summary
export const getHospitalDetails = async (req, res, next) => {
  try {
    const { id } = req.params;
    const hospital = await Hospital.findById(id).lean();
    if (!hospital) {
      res.status(404);
      throw new Error('Hospital not found');
    }

    const today = getTodayDateString();
    const [departments, doctors, services, todayTokens] = await Promise.all([
      Department.find({ hospitalId: id, isActive: true }).sort({ name: 1 }).lean(),
      Doctor.find({ hospitalId: id }).populate('departmentId', 'name code').sort({ name: 1 }).lean(),
      Service.find({ hospitalId: id, isActive: true }).populate('departmentId', 'name').sort({ name: 1 }).lean(),
      QueueToken.find({ hospitalId: id, queueDate: today }).sort({ tokenNumber: 1 }).lean()
    ]);

    const departmentQueues = departments.map((dept) => {
      const deptTokens = todayTokens.filter(
        (t) => String(t.departmentId) === String(dept._id)
      );
      const serving = deptTokens.find((t) => t.status === 'serving') || null;
      const waitingCount = deptTokens.filter((t) => t.status === 'waiting').length;
      return {
        ...dept,
        currentTokenCode: serving?.tokenCode || 'None',
        waitingCount,
        estimatedWaitMinutes: waitingCount * (dept.avgWaitMinutes || 15)
      };
    });

    res.json({
      success: true,
      data: {
        hospital,
        departments: departmentQueues,
        doctors,
        services
      }
    });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Dashboard overview & daily chart metrics
export const getMyHospitalDashboard = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    if (!hospitalId) {
      res.status(400);
      throw new Error('No hospital associated with this account');
    }

    const hospital = await Hospital.findById(hospitalId).lean();
    const today = getTodayDateString();

    const [
      departments,
      doctors,
      staff,
      services,
      todayAppointments,
      todayTokens,
      recentAppointments
    ] = await Promise.all([
      Department.find({ hospitalId }).lean(),
      Doctor.find({ hospitalId }).populate('departmentId', 'name').lean(),
      User.find({ hospitalId, role: 'staff' }).select('-password').populate('departmentId', 'name').lean(),
      Service.find({ hospitalId }).populate('departmentId', 'name').lean(),
      Appointment.find({ hospitalId, appointmentDate: today }).lean(),
      QueueToken.find({ hospitalId, queueDate: today }).lean(),
      Appointment.find({ hospitalId })
        .populate('patientId', 'name email phone')
        .populate('departmentId', 'name')
        .populate('doctorId', 'name specialization')
        .sort({ createdAt: -1 })
        .limit(8)
        .lean()
    ]);

    // Last 7 days trend
    const dailyStats = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const [apptCount, completedTokens] = await Promise.all([
        Appointment.countDocuments({ hospitalId, appointmentDate: dateStr }),
        QueueToken.countDocuments({ hospitalId, queueDate: dateStr, status: 'completed' })
      ]);
      dailyStats.push({ date: dateStr, label, appointments: apptCount, served: completedTokens });
    }

    // Department queue load today
    const departmentBreakdown = departments.map((dept) => {
      const tokens = todayTokens.filter((t) => String(t.departmentId) === String(dept._id));
      return {
        _id: dept._id,
        name: dept.name,
        code: dept.code,
        waiting: tokens.filter((t) => t.status === 'waiting').length,
        serving: tokens.filter((t) => t.status === 'serving').length,
        completed: tokens.filter((t) => t.status === 'completed').length,
        queuePaused: dept.queuePaused
      };
    });

    res.json({
      success: true,
      data: {
        hospital,
        stats: {
          totalDepartments: departments.length,
          totalDoctors: doctors.length,
          totalStaff: staff.length,
          totalServices: services.length,
          todayAppointments: todayAppointments.length,
          waitingTokens: todayTokens.filter((t) => t.status === 'waiting').length,
          servingTokens: todayTokens.filter((t) => t.status === 'serving').length,
          completedTokens: todayTokens.filter((t) => t.status === 'completed').length
        },
        dailyStats,
        departmentBreakdown,
        recentAppointments
      }
    });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Update hospital profile
export const updateMyHospital = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const hospital = await Hospital.findById(hospitalId);
    if (!hospital) {
      res.status(404);
      throw new Error('Hospital not found');
    }

    const fields = [
      'name',
      'phone',
      'address',
      'city',
      'state',
      'type',
      'description',
      'operatingHours',
      'avgConsultationMinutes',
      'isOpen'
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        hospital[field] = req.body[field];
      }
    });

    if (req.file) {
      hospital.logo = `/uploads/${req.file.filename}`;
    }

    await hospital.save();

    res.json({
      success: true,
      message: 'Hospital profile updated successfully',
      data: hospital
    });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Department CRUD
export const getHospitalDepartments = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const departments = await Department.find({ hospitalId }).sort({ name: 1 }).lean();
    res.json({ success: true, data: departments });
  } catch (error) {
    next(error);
  }
};

export const addDepartment = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { name, code, description, floor, avgWaitMinutes } = req.body;

    if (!name) {
      res.status(400);
      throw new Error('Department name is required');
    }

    const generatedCode =
      (code && code.trim().toUpperCase()) ||
      name.replace(/[^a-zA-Z]/g, '').slice(0, 4).toUpperCase() ||
      'DEPT';

    const department = await Department.create({
      hospitalId,
      name: name.trim(),
      code: generatedCode,
      description: description || '',
      floor: floor || 'Ground Floor',
      avgWaitMinutes: Number(avgWaitMinutes) || 15
    });

    await logActivity({
      actor: req.user,
      action: 'DEPARTMENT_ADDED',
      entityType: 'Department',
      entityId: department._id,
      details: `Added department ${department.name} (${department.code})`
    });

    res.status(201).json({
      success: true,
      message: 'Department added successfully',
      data: department
    });
  } catch (error) {
    next(error);
  }
};

export const updateDepartment = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const department = await Department.findOne({ _id: req.params.id, hospitalId });
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    ['name', 'code', 'description', 'floor', 'avgWaitMinutes', 'isActive', 'queuePaused'].forEach((f) => {
      if (req.body[f] !== undefined) department[f] = req.body[f];
    });

    await department.save();
    res.json({ success: true, message: 'Department updated', data: department });
  } catch (error) {
    next(error);
  }
};

export const deleteDepartment = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const department = await Department.findOneAndDelete({ _id: req.params.id, hospitalId });
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }
    res.json({ success: true, message: 'Department removed' });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Doctor CRUD
export const getHospitalDoctors = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const doctors = await Doctor.find({ hospitalId })
      .populate('departmentId', 'name code')
      .sort({ name: 1 })
      .lean();
    res.json({ success: true, data: doctors });
  } catch (error) {
    next(error);
  }
};

export const addDoctor = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const {
      name,
      departmentId,
      specialization,
      qualification,
      experienceYears,
      consultationFee,
      avgConsultationMinutes,
      roomNumber,
      email,
      phone,
      startTime,
      endTime
    } = req.body;

    if (!name || !departmentId || !specialization) {
      res.status(400);
      throw new Error('Doctor name, department, and specialization are required');
    }

    const doctor = await Doctor.create({
      hospitalId,
      departmentId,
      name: name.trim(),
      specialization: specialization.trim(),
      qualification: qualification || 'MBBS, MD',
      experienceYears: Number(experienceYears) || 5,
      consultationFee: Number(consultationFee) || 500,
      avgConsultationMinutes: Number(avgConsultationMinutes) || 15,
      roomNumber: roomNumber || 'Room 101',
      email: email || '',
      phone: phone || '',
      startTime: startTime || '09:00',
      endTime: endTime || '17:00',
      avatar: req.file ? `/uploads/${req.file.filename}` : ''
    });

    const populated = await Doctor.findById(doctor._id).populate('departmentId', 'name code');

    res.status(201).json({
      success: true,
      message: 'Doctor added successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const updateDoctor = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const doctor = await Doctor.findOne({ _id: req.params.id, hospitalId });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found');
    }

    [
      'name',
      'departmentId',
      'specialization',
      'qualification',
      'experienceYears',
      'consultationFee',
      'avgConsultationMinutes',
      'roomNumber',
      'email',
      'phone',
      'startTime',
      'endTime',
      'isAvailable'
    ].forEach((f) => {
      if (req.body[f] !== undefined) doctor[f] = req.body[f];
    });

    if (req.file) {
      doctor.avatar = `/uploads/${req.file.filename}`;
    }

    await doctor.save();
    const populated = await Doctor.findById(doctor._id).populate('departmentId', 'name code');

    res.json({ success: true, message: 'Doctor updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteDoctor = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const doctor = await Doctor.findOneAndDelete({ _id: req.params.id, hospitalId });
    if (!doctor) {
      res.status(404);
      throw new Error('Doctor not found');
    }
    res.json({ success: true, message: 'Doctor removed' });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Service CRUD
export const getHospitalServices = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const services = await Service.find({ hospitalId })
      .populate('departmentId', 'name')
      .sort({ name: 1 })
      .lean();
    res.json({ success: true, data: services });
  } catch (error) {
    next(error);
  }
};

export const addService = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { name, departmentId, description, fee, durationMinutes } = req.body;
    if (!name) {
      res.status(400);
      throw new Error('Service name is required');
    }

    const service = await Service.create({
      hospitalId,
      departmentId: departmentId || null,
      name: name.trim(),
      description: description || '',
      fee: Number(fee) || 0,
      durationMinutes: Number(durationMinutes) || 20
    });

    const populated = await Service.findById(service._id).populate('departmentId', 'name');
    res.status(201).json({ success: true, message: 'Service added', data: populated });
  } catch (error) {
    next(error);
  }
};

export const updateService = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const service = await Service.findOne({ _id: req.params.id, hospitalId });
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }

    ['name', 'departmentId', 'description', 'fee', 'durationMinutes', 'isActive'].forEach((f) => {
      if (req.body[f] !== undefined) service[f] = req.body[f];
    });

    await service.save();
    const populated = await Service.findById(service._id).populate('departmentId', 'name');
    res.json({ success: true, message: 'Service updated', data: populated });
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const service = await Service.findOneAndDelete({ _id: req.params.id, hospitalId });
    if (!service) {
      res.status(404);
      throw new Error('Service not found');
    }
    res.json({ success: true, message: 'Service deleted' });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Staff Management
export const getHospitalStaff = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const staff = await User.find({ hospitalId, role: 'staff' })
      .select('-password')
      .populate('departmentId', 'name code')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, data: staff });
  } catch (error) {
    next(error);
  }
};

export const addStaffMember = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { name, email, password, phone, departmentId } = req.body;

    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) {
      res.status(400);
      throw new Error('Email already registered');
    }

    const staff = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role: 'staff',
      phone: phone || '',
      hospitalId,
      departmentId: departmentId || null
    });

    const populated = await User.findById(staff._id)
      .select('-password')
      .populate('departmentId', 'name code');

    res.status(201).json({
      success: true,
      message: 'Hospital staff account created',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

export const toggleStaffStatus = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const staff = await User.findOne({ _id: req.params.id, hospitalId, role: 'staff' });
    if (!staff) {
      res.status(404);
      throw new Error('Staff member not found');
    }

    staff.isActive = !staff.isActive;
    await staff.save();

    res.json({
      success: true,
      message: `Staff member ${staff.isActive ? 'activated' : 'deactivated'}`,
      data: { _id: staff._id, isActive: staff.isActive }
    });
  } catch (error) {
    next(error);
  }
};

export const deleteStaffMember = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const staff = await User.findOneAndDelete({ _id: req.params.id, hospitalId, role: 'staff' });
    if (!staff) {
      res.status(404);
      throw new Error('Staff member not found');
    }
    res.json({ success: true, message: 'Staff member removed' });
  } catch (error) {
    next(error);
  }
};

// HOSPITAL ADMIN: Daily reports & statistics
export const getHospitalReports = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const date = req.query.date || getTodayDateString();

    const [appointments, tokens, departments] = await Promise.all([
      Appointment.find({ hospitalId, appointmentDate: date })
        .populate('departmentId', 'name')
        .populate('doctorId', 'name')
        .lean(),
      QueueToken.find({ hospitalId, queueDate: date })
        .populate('departmentId', 'name code')
        .lean(),
      Department.find({ hospitalId }).lean()
    ]);

    const completedTokens = tokens.filter((t) => t.status === 'completed');
    const waitDurations = completedTokens
      .filter((t) => t.calledAt && t.createdAt)
      .map((t) => Math.max(1, Math.round((new Date(t.calledAt) - new Date(t.createdAt)) / 60000)));

    const avgWaitMinutes = waitDurations.length
      ? Math.round(waitDurations.reduce((a, b) => a + b, 0) / waitDurations.length)
      : 12;

    const byDepartment = departments.map((dept) => {
      const deptTokens = tokens.filter((t) => String(t.departmentId?._id || t.departmentId) === String(dept._id));
      const deptAppts = appointments.filter((a) => String(a.departmentId?._id || a.departmentId) === String(dept._id));
      return {
        department: dept.name,
        code: dept.code,
        appointments: deptAppts.length,
        totalTokens: deptTokens.length,
        completed: deptTokens.filter((t) => t.status === 'completed').length,
        waiting: deptTokens.filter((t) => t.status === 'waiting').length,
        skipped: deptTokens.filter((t) => t.status === 'skipped').length
      };
    });

    res.json({
      success: true,
      data: {
        date,
        summary: {
          totalAppointments: appointments.length,
          completedAppointments: appointments.filter((a) => a.status === 'completed').length,
          cancelledAppointments: appointments.filter((a) => a.status === 'cancelled').length,
          totalTokens: tokens.length,
          completedTokens: completedTokens.length,
          waitingTokens: tokens.filter((t) => t.status === 'waiting').length,
          skippedTokens: tokens.filter((t) => t.status === 'skipped').length,
          qrCheckIns: tokens.filter((t) => t.checkedInViaQR).length,
          avgWaitMinutes
        },
        byDepartment
      }
    });
  } catch (error) {
    next(error);
  }
};
