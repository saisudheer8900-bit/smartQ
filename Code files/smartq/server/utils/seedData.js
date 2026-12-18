import User from '../models/User.js';
import Hospital from '../models/Hospital.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import Service from '../models/Service.js';
import Appointment from '../models/Appointment.js';
import QueueToken from '../models/QueueToken.js';
import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';
import { getTodayDateString } from './queueHelper.js';

export const seedDatabase = async () => {
  const existingUsers = await User.countDocuments();
  if (existingUsers > 0) return;

  console.log('Seeding SmartQ initial database...');
  const today = getTodayDateString();

  // 1. Super Admin
  const superAdmin = await User.create({
    name: 'Dr. Vikram Mehta',
    email: 'superadmin@smartq.com',
    password: 'Password@123',
    role: 'super_admin',
    phone: '+91 98000 00001'
  });

  // 2. Approved Hospitals
  const sunrise = await Hospital.create({
    name: 'Sunrise Medical Center',
    email: 'admin@sunrise.com',
    phone: '+91 98765 01234',
    address: '42 Jubilee Hills Road, Banjara Hills',
    city: 'Hyderabad',
    state: 'Telangana',
    type: 'Multi-Specialty Hospital',
    description: 'NABH-accredited multi-specialty hospital with smart digital outpatient queue & rapid diagnostics.',
    registrationNumber: 'REG-TG-2021-8841',
    status: 'approved',
    operatingHours: '08:00 AM - 09:00 PM',
    avgConsultationMinutes: 15,
    isOpen: true
  });

  const apollo = await Hospital.create({
    name: 'Apollo Care Institute',
    email: 'admin@apollocare.com',
    phone: '+91 98765 09988',
    address: '18 Indiranagar 100ft Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    type: 'Super-Specialty Hospital',
    description: 'Advanced tertiary care institute specializing in cardiology, neurology, and preventive healthcare.',
    registrationNumber: 'REG-KA-2020-4512',
    status: 'approved',
    operatingHours: '07:30 AM - 10:00 PM',
    avgConsultationMinutes: 15,
    isOpen: true
  });

  // Pending & Rejected Hospitals for Super Admin Workflow
  const cityCare = await Hospital.create({
    name: 'City Care Hospital',
    email: 'citycare@example.com',
    phone: '+91 98765 43210',
    address: '105 Main Road, Secunderabad',
    city: 'Hyderabad',
    state: 'Telangana',
    type: 'General Hospital',
    description: '24/7 emergency, general medicine, cardiology, and dental outpatient services.',
    registrationNumber: 'REG-TG-2025-9102',
    status: 'pending',
    operatingHours: '08:00 AM - 08:00 PM'
  });

  await Hospital.create({
    name: 'Green Valley Clinic',
    email: 'greenvalley@example.com',
    phone: '+91 98765 12345',
    address: '78 North Avenue, Adyar',
    city: 'Chennai',
    state: 'Tamil Nadu',
    type: 'Specialty Clinic',
    registrationNumber: 'REG-TN-2025-1190',
    status: 'rejected',
    rejectionReason: 'Incomplete clinical establishment license verification.'
  });

  // 3. Hospital Admins & Staff
  const sunriseAdmin = await User.create({
    name: 'Priya Nair',
    email: 'admin@sunrise.com',
    password: 'Password@123',
    role: 'hospital_admin',
    phone: '+91 98765 01235',
    hospitalId: sunrise._id
  });
  sunrise.adminId = sunriseAdmin._id;
  await sunrise.save();

  const apolloAdmin = await User.create({
    name: 'Karthik Reddy',
    email: 'admin@apollocare.com',
    password: 'Password@123',
    role: 'hospital_admin',
    phone: '+91 98765 09989',
    hospitalId: apollo._id
  });
  apollo.adminId = apolloAdmin._id;
  await apollo.save();

  const cityCareAdmin = await User.create({
    name: 'Rahul Sharma',
    email: 'citycare@example.com',
    password: 'Password@123',
    role: 'hospital_admin',
    phone: '+91 98765 43211',
    hospitalId: cityCare._id
  });
  cityCare.adminId = cityCareAdmin._id;
  await cityCare.save();

  // 4. Departments for Sunrise & Apollo
  const cardDept = await Department.create({
    hospitalId: sunrise._id,
    name: 'Cardiology',
    code: 'CARD',
    description: 'Heart & vascular outpatient consultations, ECG, and cardiac screening.',
    floor: '2nd Floor, Wing A',
    avgWaitMinutes: 15
  });

  const genDept = await Department.create({
    hospitalId: sunrise._id,
    name: 'General Medicine',
    code: 'GEN',
    description: 'Primary care, fever clinic, chronic care management, and health checkups.',
    floor: 'Ground Floor',
    avgWaitMinutes: 10
  });

  const orthoDept = await Department.create({
    hospitalId: sunrise._id,
    name: 'Orthopedics',
    code: 'ORTH',
    description: 'Bone, joint, sports injury, and physiotherapy consultations.',
    floor: '1st Floor, Wing B',
    avgWaitMinutes: 15
  });

  const pedDept = await Department.create({
    hospitalId: sunrise._id,
    name: 'Pediatrics',
    code: 'PED',
    description: 'Child healthcare, immunization, and pediatric wellness.',
    floor: '1st Floor, Wing A',
    avgWaitMinutes: 12
  });

  const neuroDept = await Department.create({
    hospitalId: apollo._id,
    name: 'Neurology',
    code: 'NEUR',
    description: 'Brain, spine, and nerve disorder specialist consultations.',
    floor: '3rd Floor',
    avgWaitMinutes: 20
  });

  const dermDept = await Department.create({
    hospitalId: apollo._id,
    name: 'Dermatology',
    code: 'DERM',
    description: 'Skin, hair, and clinical dermatology treatments.',
    floor: '2nd Floor',
    avgWaitMinutes: 12
  });

  // Staff Accounts
  await User.create({
    name: 'Nurse Meera Iyer',
    email: 'staff@sunrise.com',
    password: 'Password@123',
    role: 'staff',
    phone: '+91 98765 01239',
    hospitalId: sunrise._id,
    departmentId: cardDept._id
  });

  await User.create({
    name: 'Coordinator Arjun Das',
    email: 'staff@apollocare.com',
    password: 'Password@123',
    role: 'staff',
    phone: '+91 98765 09990',
    hospitalId: apollo._id,
    departmentId: neuroDept._id
  });

  // 5. Doctors
  const drAarav = await Doctor.create({
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    name: 'Dr. Aarav Kulkarni',
    email: 'aarav.k@sunrise.com',
    specialization: 'Interventional Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology)',
    experienceYears: 14,
    consultationFee: 800,
    avgConsultationMinutes: 15,
    roomNumber: 'Room 204',
    isAvailable: true
  });

  const drSneha = await Doctor.create({
    hospitalId: sunrise._id,
    departmentId: genDept._id,
    name: 'Dr. Sneha Kapoor',
    email: 'sneha.k@sunrise.com',
    specialization: 'Senior General Physician',
    qualification: 'MBBS, MD (Internal Medicine)',
    experienceYears: 9,
    consultationFee: 500,
    avgConsultationMinutes: 10,
    roomNumber: 'Room 102',
    isAvailable: true
  });

  const drRohan = await Doctor.create({
    hospitalId: sunrise._id,
    departmentId: orthoDept._id,
    name: 'Dr. Rohan Deshmukh',
    email: 'rohan.d@sunrise.com',
    specialization: 'Orthopedic Surgeon',
    qualification: 'MBBS, MS (Ortho)',
    experienceYears: 11,
    consultationFee: 700,
    avgConsultationMinutes: 15,
    roomNumber: 'Room 114',
    isAvailable: true
  });

  await Doctor.create({
    hospitalId: sunrise._id,
    departmentId: pedDept._id,
    name: 'Dr. Kavita Menon',
    email: 'kavita.m@sunrise.com',
    specialization: 'Consultant Pediatrician',
    qualification: 'MBBS, DCH, MD (Pediatrics)',
    experienceYears: 10,
    consultationFee: 600,
    avgConsultationMinutes: 12,
    roomNumber: 'Room 108',
    isAvailable: true
  });

  const drSiddharth = await Doctor.create({
    hospitalId: apollo._id,
    departmentId: neuroDept._id,
    name: 'Dr. Siddharth Rao',
    email: 'siddharth.r@apollocare.com',
    specialization: 'Senior Neurologist',
    qualification: 'MBBS, DM (Neurology)',
    experienceYears: 16,
    consultationFee: 1000,
    avgConsultationMinutes: 20,
    roomNumber: 'Room 305',
    isAvailable: true
  });

  await Doctor.create({
    hospitalId: apollo._id,
    departmentId: dermDept._id,
    name: 'Dr. Nisha Gupta',
    email: 'nisha.g@apollocare.com',
    specialization: 'Consultant Dermatologist',
    qualification: 'MBBS, MD (DVL)',
    experienceYears: 8,
    consultationFee: 650,
    avgConsultationMinutes: 12,
    roomNumber: 'Room 210',
    isAvailable: true
  });

  // 6. Services
  const cardService = await Service.create({
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    name: 'Cardiac Consultation & ECG',
    description: 'Comprehensive heart consultation with 12-lead ECG.',
    fee: 1200,
    durationMinutes: 20
  });

  await Service.create({
    hospitalId: sunrise._id,
    departmentId: genDept._id,
    name: 'Executive Preventive Checkup',
    description: 'Complete physical consultation and blood panel review.',
    fee: 1500,
    durationMinutes: 30
  });

  await Service.create({
    hospitalId: apollo._id,
    departmentId: neuroDept._id,
    name: 'Neurological Evaluation',
    description: 'Specialist neurological consultation and nerve assessment.',
    fee: 1400,
    durationMinutes: 25
  });

  // 7. Patients
  const patient1 = await User.create({
    name: 'Rahul Verma',
    email: 'patient@smartq.com',
    password: 'Password@123',
    role: 'patient',
    phone: '+91 99001 12233',
    gender: 'Male',
    bloodGroup: 'O+',
    dateOfBirth: '1994-06-14',
    address: 'Madhapur, Hyderabad',
    emergencyContact: '+91 99001 12200'
  });

  const patient2 = await User.create({
    name: 'Ananya Sharma',
    email: 'ananya@smartq.com',
    password: 'Password@123',
    role: 'patient',
    phone: '+91 99002 23344',
    gender: 'Female',
    bloodGroup: 'A+',
    dateOfBirth: '1996-11-22',
    address: 'Gachibowli, Hyderabad'
  });

  // 8. Live Queue Tokens & Appointments for Today
  await QueueToken.create({
    tokenNumber: 1,
    tokenCode: 'CARD-001',
    patientName: 'Suresh Babu',
    patientPhone: '+91 98111 22001',
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    doctorId: drAarav._id,
    queueDate: today,
    status: 'completed',
    calledAt: new Date(Date.now() - 35 * 60000),
    completedAt: new Date(Date.now() - 20 * 60000)
  });

  await QueueToken.create({
    tokenNumber: 2,
    tokenCode: 'CARD-002',
    patientId: patient2._id,
    patientName: patient2.name,
    patientPhone: patient2.phone,
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    doctorId: drAarav._id,
    queueDate: today,
    status: 'serving',
    checkedInViaQR: true,
    calledAt: new Date(Date.now() - 8 * 60000)
  });

  const appt1 = await Appointment.create({
    patientId: patient1._id,
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    doctorId: drAarav._id,
    serviceId: cardService._id,
    appointmentDate: today,
    timeSlot: '11:00 AM',
    reason: 'Routine cardiac follow-up',
    status: 'in_queue',
    checkInCode: 'SQ-CARD-9042',
    checkedInAt: new Date()
  });

  const token3 = await QueueToken.create({
    tokenNumber: 3,
    tokenCode: 'CARD-003',
    patientId: patient1._id,
    patientName: patient1.name,
    patientPhone: patient1.phone,
    hospitalId: sunrise._id,
    departmentId: cardDept._id,
    doctorId: drAarav._id,
    appointmentId: appt1._id,
    queueDate: today,
    status: 'waiting',
    checkedInViaQR: true
  });

  appt1.tokenId = token3._id;
  await appt1.save();

  await Appointment.create({
    patientId: patient1._id,
    hospitalId: sunrise._id,
    departmentId: orthoDept._id,
    doctorId: drRohan._id,
    appointmentDate: today,
    timeSlot: '03:30 PM',
    reason: 'Knee joint pain consultation',
    status: 'scheduled',
    checkInCode: 'SQ-ORTH-7721'
  });

  await Appointment.create({
    patientId: patient1._id,
    hospitalId: apollo._id,
    departmentId: neuroDept._id,
    doctorId: drSiddharth._id,
    appointmentDate: '2026-12-01',
    timeSlot: '10:00 AM',
    reason: 'Migraine evaluation',
    status: 'completed',
    checkInCode: 'SQ-NEUR-5510'
  });

  await QueueToken.create({
    tokenNumber: 1,
    tokenCode: 'GEN-001',
    patientName: 'Mahesh Reddy',
    patientPhone: '+91 98222 11009',
    hospitalId: sunrise._id,
    departmentId: genDept._id,
    doctorId: drSneha._id,
    queueDate: today,
    status: 'serving',
    calledAt: new Date(Date.now() - 4 * 60000)
  });

  await Notification.create({
    userId: patient1._id,
    title: 'You are next in line!',
    message: 'Token CARD-003 (Cardiology): Please stay near Room 204. Token CARD-002 is currently being served.',
    type: 'queue_approaching',
    metadata: { tokenCode: 'CARD-003', hospitalId: String(sunrise._id), departmentId: String(cardDept._id) }
  });

  await ActivityLog.create([
    {
      actorId: superAdmin._id,
      actorName: superAdmin.name,
      actorRole: 'super_admin',
      action: 'HOSPITAL_APPROVED',
      entityType: 'Hospital',
      entityId: String(sunrise._id),
      details: 'Approved Sunrise Medical Center (Hyderabad)'
    },
    {
      actorId: superAdmin._id,
      actorName: superAdmin.name,
      actorRole: 'super_admin',
      action: 'HOSPITAL_APPROVED',
      entityType: 'Hospital',
      entityId: String(apollo._id),
      details: 'Approved Apollo Care Institute (Bengaluru)'
    },
    {
      actorId: cityCareAdmin._id,
      actorName: cityCareAdmin.name,
      actorRole: 'hospital_admin',
      action: 'HOSPITAL_REGISTERED',
      entityType: 'Hospital',
      entityId: String(cityCare._id),
      details: 'City Care Hospital submitted registration for approval'
    }
  ]);

  console.log('SmartQ seed completed successfully.');
};
