import crypto from 'crypto';
import Appointment from '../models/Appointment.js';
import QueueToken from '../models/QueueToken.js';
import Department from '../models/Department.js';
import Doctor from '../models/Doctor.js';
import {
  getTodayDateString,
  generateNextTokenForDepartment,
  broadcastQueueUpdate,
  createPatientNotification,
  getDepartmentQueueSnapshot
} from '../utils/queueHelper.js';
import { logActivity } from '../utils/activityLogger.js';

const buildCheckInCode = (deptCode = 'SQ') => {
  const rand = crypto.randomBytes(2).toString('hex').toUpperCase();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `SQ-${deptCode.slice(0, 4).toUpperCase()}-${rand}${num}`;
};

// PATIENT: Book Appointment
export const bookAppointment = async (req, res, next) => {
  try {
    const {
      hospitalId,
      departmentId,
      doctorId,
      serviceId,
      appointmentDate,
      timeSlot,
      reason,
      joinQueueNow
    } = req.body;

    if (!hospitalId || !departmentId || !doctorId || !appointmentDate || !timeSlot) {
      res.status(400);
      throw new Error('Hospital, department, doctor, date, and time slot are required');
    }

    const [dept, doctor] = await Promise.all([
      Department.findOne({ _id: departmentId, hospitalId }),
      Doctor.findOne({ _id: doctorId, hospitalId })
    ]);

    if (!dept || !doctor) {
      res.status(404);
      throw new Error('Selected department or doctor not found in this hospital');
    }

    const checkInCode = buildCheckInCode(dept.code);

    const appointment = await Appointment.create({
      patientId: req.user._id,
      hospitalId,
      departmentId,
      doctorId,
      serviceId: serviceId || null,
      appointmentDate,
      timeSlot,
      reason: reason || '',
      status: 'scheduled',
      checkInCode
    });

    const today = getTodayDateString();
    let createdToken = null;

    if (joinQueueNow && appointmentDate === today && !dept.queuePaused) {
      const { tokenNumber, tokenCode } = await generateNextTokenForDepartment({
        hospitalId,
        departmentId,
        queueDate: today
      });

      createdToken = await QueueToken.create({
        tokenNumber,
        tokenCode,
        patientId: req.user._id,
        patientName: req.user.name,
        patientPhone: req.user.phone || '',
        hospitalId,
        departmentId,
        doctorId,
        appointmentId: appointment._id,
        queueDate: today,
        status: 'waiting'
      });

      appointment.status = 'in_queue';
      appointment.tokenId = createdToken._id;
      await appointment.save();

      await broadcastQueueUpdate(hospitalId, departmentId, today);
    }

    await createPatientNotification({
      userId: req.user._id,
      title: 'Appointment Confirmed',
      message: createdToken
        ? `Booked with ${doctor.name} (${appointmentDate} at ${timeSlot}). Digital Token: ${createdToken.tokenCode}.`
        : `Booked with ${doctor.name} on ${appointmentDate} at ${timeSlot}. Check-in code: ${checkInCode}.`,
      type: 'appointment',
      metadata: { appointmentId: appointment._id, checkInCode }
    });

    await logActivity({
      actor: req.user,
      action: 'APPOINTMENT_BOOKED',
      entityType: 'Appointment',
      entityId: appointment._id,
      details: `${req.user.name} booked ${doctor.name} for ${appointmentDate} ${timeSlot}`
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('hospitalId', 'name address city phone')
      .populate('departmentId', 'name code floor avgWaitMinutes')
      .populate('doctorId', 'name specialization roomNumber consultationFee')
      .populate('serviceId', 'name fee')
      .populate('tokenId');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// PATIENT: Appointment history & active bookings
export const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user._id })
      .populate('hospitalId', 'name address city phone')
      .populate('departmentId', 'name code floor avgWaitMinutes')
      .populate('doctorId', 'name specialization roomNumber consultationFee')
      .populate('serviceId', 'name fee')
      .populate('tokenId')
      .sort({ appointmentDate: -1, createdAt: -1 })
      .lean();

    // Enrich active in_queue tokens with live queue position
    const enriched = await Promise.all(
      appointments.map(async (appt) => {
        if (appt.tokenId && appt.tokenId.status === 'waiting') {
          const snapshot = await getDepartmentQueueSnapshot(
            appt.hospitalId._id,
            appt.departmentId._id,
            appt.tokenId.queueDate
          );
          const match = snapshot.waiting.find(
            (w) => String(w._id) === String(appt.tokenId._id)
          );
          return {
            ...appt,
            liveQueue: {
              currentTokenCode: snapshot.currentToken?.tokenCode || 'None',
              queuePosition: match?.queuePosition || 1,
              estimatedWaitMinutes: match?.estimatedWaitMinutes || 0
            }
          };
        }
        return appt;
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

// PATIENT / STAFF / ADMIN: Cancel appointment
export const cancelAppointment = async (req, res, next) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }

    const isOwner = String(appointment.patientId) === String(req.user._id);
    const isHospitalMember =
      ['staff', 'hospital_admin'].includes(req.user.role) &&
      String(appointment.hospitalId) === String(req.user.hospitalId?._id || req.user.hospitalId);

    if (!isOwner && !isHospitalMember && req.user.role !== 'super_admin') {
      res.status(403);
      throw new Error('Not authorized to cancel this appointment');
    }

    if (['completed', 'cancelled'].includes(appointment.status)) {
      res.status(400);
      throw new Error(`Appointment is already ${appointment.status}`);
    }

    appointment.status = 'cancelled';
    await appointment.save();

    if (appointment.tokenId) {
      const token = await QueueToken.findById(appointment.tokenId);
      if (token && ['waiting', 'skipped'].includes(token.status)) {
        token.status = 'cancelled';
        await token.save();
        await broadcastQueueUpdate(token.hospitalId, token.departmentId, token.queueDate);
      }
    }

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};

// PATIENT: Reschedule appointment
export const rescheduleAppointment = async (req, res, next) => {
  try {
    const { appointmentDate, timeSlot } = req.body;
    if (!appointmentDate || !timeSlot) {
      res.status(400);
      throw new Error('New date and time slot are required');
    }

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patientId: req.user._id
    });

    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }

    if (!['scheduled', 'checked_in'].includes(appointment.status)) {
      res.status(400);
      throw new Error('Only scheduled appointments can be rescheduled');
    }

    appointment.appointmentDate = appointmentDate;
    appointment.timeSlot = timeSlot;
    appointment.status = 'scheduled';
    await appointment.save();

    await createPatientNotification({
      userId: req.user._id,
      title: 'Appointment Rescheduled',
      message: `Your appointment has been rescheduled to ${appointmentDate} at ${timeSlot}.`,
      type: 'appointment',
      metadata: { appointmentId: appointment._id }
    });

    const populated = await Appointment.findById(appointment._id)
      .populate('hospitalId', 'name address city')
      .populate('departmentId', 'name code')
      .populate('doctorId', 'name specialization roomNumber');

    res.json({
      success: true,
      message: 'Appointment rescheduled successfully',
      data: populated
    });
  } catch (error) {
    next(error);
  }
};

// PATIENT OR STAFF: QR-based Check-In using checkInCode
export const qrCheckIn = async (req, res, next) => {
  try {
    const { checkInCode } = req.body;
    if (!checkInCode) {
      res.status(400);
      throw new Error('Check-in QR code is required');
    }

    const appointment = await Appointment.findOne({
      checkInCode: checkInCode.trim().toUpperCase()
    })
      .populate('patientId', 'name phone')
      .populate('departmentId', 'name code queuePaused')
      .populate('doctorId', 'name roomNumber');

    if (!appointment) {
      res.status(404);
      throw new Error('Invalid QR check-in code. Appointment not found.');
    }

    if (appointment.status === 'cancelled' || appointment.status === 'completed') {
      res.status(400);
      throw new Error(`Cannot check in: appointment is ${appointment.status}`);
    }

    // If staff is scanning, ensure same hospital
    if (['staff', 'hospital_admin'].includes(req.user.role)) {
      const myHosp = String(req.user.hospitalId?._id || req.user.hospitalId);
      if (String(appointment.hospitalId) !== myHosp) {
        res.status(403);
        throw new Error('This QR ticket belongs to a different hospital');
      }
    } else if (req.user.role === 'patient') {
      if (String(appointment.patientId._id) !== String(req.user._id)) {
        res.status(403);
        throw new Error('Not authorized to check in for this appointment');
      }
    }

    if (appointment.tokenId) {
      const existingToken = await QueueToken.findById(appointment.tokenId);
      if (existingToken && existingToken.status !== 'cancelled') {
        return res.json({
          success: true,
          message: `Already checked in. Token: ${existingToken.tokenCode}`,
          data: { appointment, token: existingToken }
        });
      }
    }

    const queueDate = getTodayDateString();
    const { tokenNumber, tokenCode } = await generateNextTokenForDepartment({
      hospitalId: appointment.hospitalId,
      departmentId: appointment.departmentId._id,
      queueDate
    });

    const token = await QueueToken.create({
      tokenNumber,
      tokenCode,
      patientId: appointment.patientId._id,
      patientName: appointment.patientId.name,
      patientPhone: appointment.patientId.phone || '',
      hospitalId: appointment.hospitalId,
      departmentId: appointment.departmentId._id,
      doctorId: appointment.doctorId._id,
      appointmentId: appointment._id,
      queueDate,
      status: 'waiting',
      checkedInViaQR: true
    });

    appointment.status = 'in_queue';
    appointment.checkedInAt = new Date();
    appointment.tokenId = token._id;
    await appointment.save();

    const snapshot = await broadcastQueueUpdate(
      appointment.hospitalId,
      appointment.departmentId._id,
      queueDate
    );

    await createPatientNotification({
      userId: appointment.patientId._id,
      title: 'QR Check-In Successful',
      message: `Checked in for ${appointment.departmentId.name}. Your digital token is ${tokenCode}.`,
      type: 'queue_approaching',
      metadata: { tokenCode, appointmentId: appointment._id }
    });

    res.json({
      success: true,
      message: `QR Check-In complete! Digital token ${tokenCode} issued.`,
      data: {
        appointment,
        token,
        snapshot
      }
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: View hospital appointments
export const getHospitalAppointments = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { date, departmentId, status, search } = req.query;

    const filter = { hospitalId };
    if (date) filter.appointmentDate = date;
    if (departmentId) filter.departmentId = departmentId;
    if (status) filter.status = status;

    let appointments = await Appointment.find(filter)
      .populate('patientId', 'name email phone gender')
      .populate('departmentId', 'name code')
      .populate('doctorId', 'name specialization roomNumber')
      .populate('tokenId', 'tokenCode status tokenNumber')
      .sort({ appointmentDate: -1, createdAt: -1 })
      .lean();

    if (search) {
      const q = search.toLowerCase();
      appointments = appointments.filter(
        (a) =>
          a.patientId?.name?.toLowerCase().includes(q) ||
          a.checkInCode?.toLowerCase().includes(q) ||
          a.doctorId?.name?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      data: appointments
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: Update appointment status
export const updateAppointmentStatus = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { status } = req.body;

    const appointment = await Appointment.findOne({ _id: req.params.id, hospitalId });
    if (!appointment) {
      res.status(404);
      throw new Error('Appointment not found');
    }

    appointment.status = status;
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment status updated',
      data: appointment
    });
  } catch (error) {
    next(error);
  }
};
