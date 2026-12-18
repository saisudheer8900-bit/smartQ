import User from '../models/User.js';
import Hospital from '../models/Hospital.js';
import Notification from '../models/Notification.js';
import generateToken from '../utils/generateToken.js';
import { logActivity } from '../utils/activityLogger.js';

const formatUserResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  hospitalId: user.hospitalId,
  departmentId: user.departmentId,
  dateOfBirth: user.dateOfBirth,
  gender: user.gender,
  bloodGroup: user.bloodGroup,
  address: user.address,
  emergencyContact: user.emergencyContact,
  isActive: user.isActive,
  createdAt: user.createdAt
});

export const registerUser = async (req, res, next) => {
  const { name, email, password, phone, gender, bloodGroup, dateOfBirth, address } = req.body;

  try {
    if (!name || !email || !password) {
      res.status(400);
      throw new Error('Name, email, and password are required');
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      res.status(400);
      throw new Error('An account with this email already exists');
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: 'patient',
      phone: phone || '',
      gender: gender || '',
      bloodGroup: bloodGroup || '',
      dateOfBirth: dateOfBirth || '',
      address: address || ''
    });

    await logActivity({
      actor: user,
      action: 'PATIENT_REGISTERED',
      entityType: 'User',
      entityId: user._id,
      details: `${user.name} registered as a patient`
    });

    res.status(201).json({
      success: true,
      message: 'Patient account registered successfully',
      data: {
        ...formatUserResponse(user),
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const registerHospital = async (req, res, next) => {
  const {
    hospitalName,
    hospitalEmail,
    phone,
    address,
    city,
    state,
    type,
    description,
    registrationNumber,
    operatingHours,
    adminName,
    adminEmail,
    password
  } = req.body;

  try {
    if (!hospitalName || !hospitalEmail || !phone || !address || !city || !adminName || !adminEmail || !password) {
      res.status(400);
      throw new Error('Please fill in all required hospital and administrator fields');
    }

    const existingUser = await User.findOne({ email: adminEmail.toLowerCase() });
    if (existingUser) {
      res.status(400);
      throw new Error('Administrator email is already registered');
    }

    const existingHospital = await Hospital.findOne({ email: hospitalEmail.toLowerCase() });
    if (existingHospital) {
      res.status(400);
      throw new Error('A hospital with this email is already registered');
    }

    const logoPath = req.file ? `/uploads/${req.file.filename}` : '';

    const hospital = await Hospital.create({
      name: hospitalName,
      email: hospitalEmail.toLowerCase(),
      phone,
      address,
      city,
      state: state || '',
      type: type || 'Multi-Specialty Hospital',
      description: description || '',
      registrationNumber: registrationNumber || '',
      operatingHours: operatingHours || '08:00 AM - 09:00 PM',
      logo: logoPath,
      status: 'pending'
    });

    const adminUser = await User.create({
      name: adminName,
      email: adminEmail.toLowerCase(),
      password,
      role: 'hospital_admin',
      phone,
      hospitalId: hospital._id
    });

    hospital.adminId = adminUser._id;
    await hospital.save();

    await logActivity({
      actor: adminUser,
      action: 'HOSPITAL_REGISTERED',
      entityType: 'Hospital',
      entityId: hospital._id,
      details: `${hospital.name} (${hospital.city}) submitted registration for approval`
    });

    const populatedAdmin = await User.findById(adminUser._id)
      .select('-password')
      .populate('hospitalId', 'name status city');

    res.status(201).json({
      success: true,
      message: 'Hospital registration submitted and awaiting Super Admin approval',
      data: {
        ...formatUserResponse(populatedAdmin),
        token: generateToken(adminUser._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const loginUser = async (req, res, next) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      res.status(400);
      throw new Error('Please provide email and password');
    }

    const user = await User.findOne({ email: email.toLowerCase() }).populate(
      'hospitalId',
      'name status city'
    );

    if (!user || !(await user.comparePassword(password))) {
      res.status(401);
      throw new Error('Invalid email or password');
    }

    if (!user.isActive) {
      res.status(403);
      throw new Error('Account has been deactivated. Contact administrator.');
    }

    res.json({
      success: true,
      message: 'Login successful',
      data: {
        ...formatUserResponse(user),
        token: generateToken(user._id)
      }
    });
  } catch (error) {
    next(error);
  }
};

export const getUserProfile = async (req, res, next) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: formatUserResponse(req.user)
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const editableFields = [
      'name',
      'phone',
      'dateOfBirth',
      'gender',
      'bloodGroup',
      'address',
      'emergencyContact'
    ];

    editableFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    if (req.file) {
      user.avatar = `/uploads/${req.file.filename}`;
    }

    if (req.body.password && req.body.password.length >= 6) {
      user.password = req.body.password;
    }

    await user.save();

    const updatedUser = await User.findById(user._id)
      .select('-password')
      .populate('hospitalId', 'name status city');

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: formatUserResponse(updatedUser)
    });
  } catch (error) {
    next(error);
  }
};

export const getMyNotifications = async (req, res, next) => {
  try {
    const notifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    const unreadCount = notifications.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      data: {
        notifications,
        unreadCount
      }
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    res.json({
      success: true,
      message: 'Notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};
