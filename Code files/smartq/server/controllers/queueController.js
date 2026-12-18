import QueueToken from '../models/QueueToken.js';
import Department from '../models/Department.js';
import Appointment from '../models/Appointment.js';
import {
  getTodayDateString,
  getDepartmentQueueSnapshot,
  broadcastQueueUpdate,
  notifyApproachingPatients,
  createPatientNotification,
  generateNextTokenForDepartment
} from '../utils/queueHelper.js';

// PUBLIC / AUTH: Get live queue for a hospital department
export const getLiveQueue = async (req, res, next) => {
  try {
    const { hospitalId, departmentId } = req.params;
    const queueDate = req.query.date || getTodayDateString();
    const snapshot = await getDepartmentQueueSnapshot(hospitalId, departmentId, queueDate);

    res.json({
      success: true,
      data: snapshot
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: Get all department queues in hospital
export const getHospitalQueuesOverview = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const queueDate = req.query.date || getTodayDateString();

    const departments = await Department.find({ hospitalId, isActive: true })
      .sort({ name: 1 })
      .lean();

    const snapshots = await Promise.all(
      departments.map((dept) => getDepartmentQueueSnapshot(hospitalId, dept._id, queueDate))
    );

    res.json({
      success: true,
      data: snapshots
    });
  } catch (error) {
    next(error);
  }
};

// PATIENT: Join live queue & receive digital token
export const joinLiveQueue = async (req, res, next) => {
  try {
    const { hospitalId, departmentId, doctorId, appointmentId } = req.body;
    const queueDate = getTodayDateString();

    if (!hospitalId || !departmentId) {
      res.status(400);
      throw new Error('Hospital and department are required');
    }

    const department = await Department.findOne({ _id: departmentId, hospitalId });
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    if (department.queuePaused) {
      res.status(400);
      throw new Error(`Queue for ${department.name} is currently paused by hospital staff`);
    }

    // Prevent duplicate active waiting/serving token for same patient in same dept today
    const existing = await QueueToken.findOne({
      patientId: req.user._id,
      hospitalId,
      departmentId,
      queueDate,
      status: { $in: ['waiting', 'serving'] }
    });

    if (existing) {
      const snapshot = await getDepartmentQueueSnapshot(hospitalId, departmentId, queueDate);
      return res.json({
        success: true,
        message: `You already have an active token (${existing.tokenCode}) in this queue`,
        data: { token: existing, snapshot }
      });
    }

    const { tokenNumber, tokenCode } = await generateNextTokenForDepartment({
      hospitalId,
      departmentId,
      queueDate
    });

    const token = await QueueToken.create({
      tokenNumber,
      tokenCode,
      patientId: req.user._id,
      patientName: req.user.name,
      patientPhone: req.user.phone || '',
      hospitalId,
      departmentId,
      doctorId: doctorId || null,
      appointmentId: appointmentId || null,
      queueDate,
      status: 'waiting'
    });

    if (appointmentId) {
      await Appointment.findByIdAndUpdate(appointmentId, {
        status: 'in_queue',
        tokenId: token._id
      });
    }

    const snapshot = await broadcastQueueUpdate(hospitalId, departmentId, queueDate);

    await createPatientNotification({
      userId: req.user._id,
      title: 'Digital Token Generated',
      message: `Token ${tokenCode} issued for ${department.name}. Current serving: ${snapshot.currentToken?.tokenCode || 'Starting soon'}.`,
      type: 'queue_approaching',
      metadata: { tokenCode, hospitalId, departmentId }
    });

    res.status(201).json({
      success: true,
      message: `Digital token ${tokenCode} generated`,
      data: { token, snapshot }
    });
  } catch (error) {
    next(error);
  }
};

// PATIENT: Get my active tokens today with live position & ETA
export const getMyActiveTokens = async (req, res, next) => {
  try {
    const today = getTodayDateString();
    const myTokens = await QueueToken.find({
      patientId: req.user._id,
      queueDate: today
    })
      .populate('hospitalId', 'name address city')
      .populate('departmentId', 'name code floor avgWaitMinutes')
      .populate('doctorId', 'name specialization roomNumber')
      .sort({ createdAt: -1 })
      .lean();

    const enriched = await Promise.all(
      myTokens.map(async (t) => {
        const snapshot = await getDepartmentQueueSnapshot(
          t.hospitalId._id,
          t.departmentId._id,
          today
        );
        const match = snapshot.waiting.find((w) => String(w._id) === String(t._id));
        return {
          ...t,
          currentServingCode: snapshot.currentToken?.tokenCode || 'None',
          queuePosition: t.status === 'serving' ? 0 : match?.queuePosition || null,
          estimatedWaitMinutes: t.status === 'serving' ? 0 : match?.estimatedWaitMinutes ?? null,
          waitingAhead: t.status === 'waiting' && match ? match.queuePosition - 1 : 0,
          queuePaused: snapshot.queuePaused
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

// STAFF / HOSPITAL ADMIN: Issue walk-in token at desk
export const addWalkInToken = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { patientName, patientPhone, departmentId, doctorId, priority = 'normal' } = req.body;

    if (!patientName || !departmentId) {
      res.status(400);
      throw new Error('Patient name and department are required');
    }

    const queueDate = getTodayDateString();
    const { tokenNumber, tokenCode } = await generateNextTokenForDepartment({
      hospitalId,
      departmentId,
      queueDate
    });

    const token = await QueueToken.create({
      tokenNumber,
      tokenCode,
      patientName: patientName.trim(),
      patientPhone: patientPhone || '',
      hospitalId,
      departmentId,
      doctorId: doctorId || null,
      queueDate,
      status: 'waiting',
      priority: priority === 'urgent' ? 'urgent' : 'normal'
    });

    const snapshot = await broadcastQueueUpdate(hospitalId, departmentId, queueDate);

    res.status(201).json({
      success: true,
      message: `Walk-in token ${tokenCode} issued`,
      data: { token, snapshot }
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: Call Next Patient
export const callNextPatient = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { departmentId } = req.body;
    const queueDate = getTodayDateString();

    if (!departmentId) {
      res.status(400);
      throw new Error('Department ID is required');
    }

    // Complete currently serving token in this department
    const currentServing = await QueueToken.findOne({
      hospitalId,
      departmentId,
      queueDate,
      status: 'serving'
    });

    if (currentServing) {
      currentServing.status = 'completed';
      currentServing.completedAt = new Date();
      await currentServing.save();
      if (currentServing.appointmentId) {
        await Appointment.findByIdAndUpdate(currentServing.appointmentId, {
          status: 'completed'
        });
      }
    }

    // Pick next waiting token (urgent first, then lowest tokenNumber)
    const waitingTokens = await QueueToken.find({
      hospitalId,
      departmentId,
      queueDate,
      status: 'waiting'
    }).sort({ tokenNumber: 1 });

    waitingTokens.sort((a, b) => {
      if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
      if (a.priority !== 'urgent' && b.priority === 'urgent') return 1;
      return a.tokenNumber - b.tokenNumber;
    });

    const nextToken = waitingTokens[0] || null;

    if (nextToken) {
      nextToken.status = 'serving';
      nextToken.calledAt = new Date();
      await nextToken.save();

      if (nextToken.appointmentId) {
        await Appointment.findByIdAndUpdate(nextToken.appointmentId, {
          status: 'serving'
        });
      }

      if (nextToken.patientId) {
        await createPatientNotification({
          userId: nextToken.patientId,
          title: 'It is Your Turn Now!',
          message: `Token ${nextToken.tokenCode} is now being called. Please proceed to the consultation room.`,
          type: 'queue_turn',
          metadata: { tokenCode: nextToken.tokenCode, hospitalId, departmentId }
        });
      }
    }

    const snapshot = await broadcastQueueUpdate(hospitalId, departmentId, queueDate);
    await notifyApproachingPatients(snapshot);

    res.json({
      success: true,
      message: nextToken
        ? `Now serving ${nextToken.tokenCode} (${nextToken.patientName})`
        : 'Queue cleared. No waiting patients remaining.',
      data: snapshot
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: Update token status (serving, completed, skipped, recall, cancelled)
export const updateTokenStatus = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { action } = req.body; // 'serving' | 'completed' | 'skipped' | 'recall' | 'cancelled'
    const token = await QueueToken.findOne({ _id: req.params.id, hospitalId });

    if (!token) {
      res.status(404);
      throw new Error('Queue token not found');
    }

    if (action === 'serving') {
      // Complete any currently serving in same department
      await QueueToken.updateMany(
        {
          hospitalId,
          departmentId: token.departmentId,
          queueDate: token.queueDate,
          status: 'serving',
          _id: { $ne: token._id }
        },
        { $set: { status: 'completed', completedAt: new Date() } }
      );
      token.status = 'serving';
      token.calledAt = new Date();
      if (token.appointmentId) {
        await Appointment.findByIdAndUpdate(token.appointmentId, { status: 'serving' });
      }
      if (token.patientId) {
        await createPatientNotification({
          userId: token.patientId,
          title: 'Your Token is Called',
          message: `Token ${token.tokenCode} is now serving. Please enter the consultation room.`,
          type: 'queue_turn',
          metadata: { tokenCode: token.tokenCode }
        });
      }
    } else if (action === 'completed') {
      token.status = 'completed';
      token.completedAt = new Date();
      if (token.appointmentId) {
        await Appointment.findByIdAndUpdate(token.appointmentId, { status: 'completed' });
      }
    } else if (action === 'skipped') {
      token.status = 'skipped';
      token.skippedAt = new Date();
      if (token.patientId) {
        await createPatientNotification({
          userId: token.patientId,
          title: 'Token Skipped',
          message: `Token ${token.tokenCode} was marked skipped as you were unavailable. Contact desk to recall.`,
          type: 'queue_approaching',
          metadata: { tokenCode: token.tokenCode }
        });
      }
    } else if (action === 'recall') {
      token.status = 'waiting';
      token.recallCount += 1;
      if (token.patientId) {
        await createPatientNotification({
          userId: token.patientId,
          title: 'Token Recalled to Queue',
          message: `Token ${token.tokenCode} has been recalled to the active queue.`,
          type: 'queue_approaching',
          metadata: { tokenCode: token.tokenCode }
        });
      }
    } else if (action === 'cancelled') {
      token.status = 'cancelled';
      if (token.appointmentId) {
        await Appointment.findByIdAndUpdate(token.appointmentId, { status: 'cancelled' });
      }
    } else {
      res.status(400);
      throw new Error('Invalid queue action');
    }

    await token.save();

    const snapshot = await broadcastQueueUpdate(
      hospitalId,
      token.departmentId,
      token.queueDate
    );

    if (['serving', 'completed', 'skipped'].includes(action)) {
      await notifyApproachingPatients(snapshot);
    }

    res.json({
      success: true,
      message: `Token ${token.tokenCode} updated (${action})`,
      data: snapshot
    });
  } catch (error) {
    next(error);
  }
};

// STAFF / HOSPITAL ADMIN: Pause or Resume queue
export const toggleDepartmentQueuePause = async (req, res, next) => {
  try {
    const hospitalId = req.user.hospitalId?._id || req.user.hospitalId;
    const { departmentId } = req.params;
    const department = await Department.findOne({ _id: departmentId, hospitalId });
    if (!department) {
      res.status(404);
      throw new Error('Department not found');
    }

    department.queuePaused = !department.queuePaused;
    await department.save();

    const snapshot = await broadcastQueueUpdate(hospitalId, departmentId, getTodayDateString());
    res.json({
      success: true,
      message: `Queue ${department.queuePaused ? 'paused' : 'resumed'} for ${department.name}`,
      data: snapshot
    });
  } catch (error) {
    next(error);
  }
};
