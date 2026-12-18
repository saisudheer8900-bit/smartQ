import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';

const PlatformActivity = () => {
  const { socket } = useSocket();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadLogs = useCallback(async () => {
    try {
      const res = await api.get('/super-admin/activity');
      setLogs(res.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  useEffect(() => {
    if (!socket) return;
    const onActivity = (entry) => {
      setLogs((prev) => [entry, ...prev].slice(0, 60));
    };
    socket.on('platform_activity', onActivity);
    return () => {
      socket.off('platform_activity', onActivity);
    };
  }, [socket]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Platform Activity Monitor
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time audit trail of hospital approvals, registrations, appointments, and governance actions.
          </p>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading activity stream..." />
          </div>
        ) : (
          <Table
            headers={['Action', 'Actor', 'Role', 'Details', 'Timestamp']}
            data={logs}
            emptyMessage="No activity logs recorded yet."
            renderRow={(log) => (
              <tr key={log._id} className="hover:bg-slate-50/70 text-xs">
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge variant="navy">{log.action}</Badge>
                </td>
                <td className="px-5 py-3.5 font-semibold text-navy-900">{log.actorName}</td>
                <td className="px-5 py-3.5 text-slate-500 capitalize">
                  {log.actorRole?.replace('_', ' ')}
                </td>
                <td className="px-5 py-3.5 text-slate-700">{log.details}</td>
                <td className="px-5 py-3.5 text-slate-400 whitespace-nowrap">
                  {new Date(log.createdAt).toLocaleString()}
                </td>
              </tr>
            )}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default PlatformActivity;
