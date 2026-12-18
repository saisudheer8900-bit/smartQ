import ActivityLog from '../models/ActivityLog.js';
import { getIO } from './socket.js';

export const logActivity = async ({
  actor = null,
  action,
  entityType = '',
  entityId = '',
  details = ''
}) => {
  try {
    const entry = await ActivityLog.create({
      actorId: actor?._id || null,
      actorName: actor?.name || 'System',
      actorRole: actor?.role || 'system',
      action,
      entityType,
      entityId: entityId ? String(entityId) : '',
      details
    });

    const io = getIO();
    if (io) {
      io.to('super_admin').emit('platform_activity', entry);
    }

    return entry;
  } catch (err) {
    console.error('Activity log failed:', err.message);
    return null;
  }
};
