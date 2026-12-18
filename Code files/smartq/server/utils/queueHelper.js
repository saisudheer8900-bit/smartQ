import QueueToken from '../models/QueueToken.js';
import Department from '../models/Department.js';
import Notification from '../models/Notification.js';
import { getIO } from './socket.js';

export const getTodayDateString = () => {
  return new Date().toISOString().split('T')[0];
};

export const createPatientNotification = async ({
  userId,
  title,
  message,
  type = 'queue_approaching',
  metadata = {}
}) => {
  if (!userId) return null;
  const notification = await Notification.create({
    userId,
    title,
    message,
    type,
    metadata
  });

  const io = getIO();
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
  return notification;
};

export const getDepartmentQueueSnapshot = async (
  hospitalId,
  departmentId,
  queueDate = getTodayDateString()
) => {
  const department = await Department.findById(departmentId).lean();
  const avgWait = department?.avgWaitMinutes || 15;

  const tokens = await QueueToken.find({
    hospitalId,
    departmentId,
    queueDate
  })
    .populate('doctorId', 'name specialization roomNumber avgConsultationMinutes')
    .populate('patientId', 'name email phone')
    .sort({ tokenNumber: 1 })
    .lean();

  const serving = tokens.find((t) => t.status === 'serving') || null;
  const waiting = tokens
    .filter((t) => t.status === 'waiting')
    .sort((a, b) => {
      if (a.priority === 'urgent' && b.priority !== 'urgent') return -1;
      if (a.priority !== 'urgent' && b.priority === 'urgent') return 1;
      return a.tokenNumber - b.tokenNumber;
    })
    .map((token, idx) => ({
      ...token,
      queuePosition: idx + 1,
      estimatedWaitMinutes: (idx + (serving ? 1 : 0)) * avgWait
    }));

  const skipped = tokens.filter((t) => t.status === 'skipped');
  const completed = tokens.filter((t) => t.status === 'completed');

  return {
    hospitalId: String(hospitalId),
    departmentId: String(departmentId),
    departmentName: department?.name || '',
    departmentCode: department?.code || 'GEN',
    queuePaused: Boolean(department?.queuePaused),
    avgWaitMinutes: avgWait,
    queueDate,
    currentToken: serving,
    waiting,
    skipped,
    completedCount: completed.length,
    waitingCount: waiting.length,
    totalTokens: tokens.length
  };
};

export const broadcastQueueUpdate = async (
  hospitalId,
  departmentId,
  queueDate = getTodayDateString()
) => {
  const snapshot = await getDepartmentQueueSnapshot(hospitalId, departmentId, queueDate);
  const io = getIO();

  if (io) {
    io.to(`queue:${hospitalId}:${departmentId}`).emit('queue_updated', snapshot);
    io.to(`hospital:${hospitalId}`).emit('hospital_queue_updated', snapshot);
  }

  return snapshot;
};

export const notifyApproachingPatients = async (snapshot) => {
  // Notify top 2 waiting patients when their turn is approaching
  const nextTwo = snapshot.waiting.slice(0, 2);
  for (const token of nextTwo) {
    if (!token.patientId?._id) continue;
    const position = token.queuePosition;
    const title = position === 1 ? 'You are next in line!' : 'Your turn is approaching';
    const message =
      position === 1
        ? `Token ${token.tokenCode} (${snapshot.departmentName}): Please proceed near the consultation room. You are next.`
        : `Token ${token.tokenCode} (${snapshot.departmentName}): ${position - 1} patient(s) ahead of you (~${token.estimatedWaitMinutes} mins).`;

    await createPatientNotification({
      userId: token.patientId._id,
      title,
      message,
      type: 'queue_approaching',
      metadata: {
        tokenCode: token.tokenCode,
        departmentId: snapshot.departmentId,
        hospitalId: snapshot.hospitalId,
        queuePosition: position
      }
    });
  }
};

export const generateNextTokenForDepartment = async ({
  hospitalId,
  departmentId,
  queueDate = getTodayDateString()
}) => {
  const department = await Department.findById(departmentId);
  if (!department) {
    throw new Error('Department not found');
  }

  const lastToken = await QueueToken.findOne({
    hospitalId,
    departmentId,
    queueDate
  }).sort({ tokenNumber: -1 });

  const nextNumber = lastToken ? lastToken.tokenNumber + 1 : 1;
  const prefix = (department.code || department.name.slice(0, 3)).toUpperCase();
  const tokenCode = `${prefix}-${String(nextNumber).padStart(3, '0')}`;

  return { tokenNumber: nextNumber, tokenCode, department };
};
