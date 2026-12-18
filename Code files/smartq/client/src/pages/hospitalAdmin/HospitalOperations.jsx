import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Table from '../../components/Table';
import Loader from '../../components/Loader';
import { Play, PauseCircle, PlayCircle, XCircle } from 'lucide-react';

const HospitalOperations = () => {
  const { user } = useAuth();
  const { socket, addToast } = useSocket();
  const [queues, setQueues] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [qRes, aRes] = await Promise.all([
        api.get('/queues/hospital'),
        api.get('/appointments/hospital')
      ]);
      setQueues(qRes.data.data || []);
      setAppointments(aRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const hospitalId = user?.hospitalId?._id || user?.hospitalId;
    if (!socket || !hospitalId) return;
    socket.emit('join_hospital', hospitalId);
    const onUpdate = (snapshot) => {
      setQueues((prev) =>
        prev.map((q) => (q.departmentId === snapshot.departmentId ? snapshot : q))
      );
    };
    socket.on('hospital_queue_updated', onUpdate);
    return () => {
      socket.emit('leave_hospital', hospitalId);
      socket.off('hospital_queue_updated', onUpdate);
    };
  }, [socket, user?.hospitalId]);

  const handleCallNext = async (departmentId) => {
    try {
      const res = await api.post('/queues/call-next', { departmentId });
      addToast('Queue Advanced', res.data.message, 'success');
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to advance queue', 'danger');
    }
  };

  const handleTogglePause = async (departmentId) => {
    try {
      const res = await api.patch(`/queues/departments/${departmentId}/pause`);
      addToast('Queue Updated', res.data.message, 'info');
    } catch {
      // silent
    }
  };

  const handleCancelAppointment = async (id) => {
    try {
      await api.patch(`/appointments/${id}/cancel`);
      addToast('Cancelled', 'Appointment cancelled', 'info');
      loadData();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to cancel', 'danger');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Live Queue Monitor & Appointments
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Real-time oversight across all hospital department queues and patient appointments.
          </p>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading live operations..." />
          </div>
        ) : (
          <>
            <div className="grid md:grid-cols-2 gap-5">
              {queues.map((q) => (
                <Card
                  key={q.departmentId}
                  title={`${q.departmentName} (${q.departmentCode})`}
                  subtitle={`Avg ${q.avgWaitMinutes} mins/patient`}
                  action={
                    <Badge variant={q.queuePaused ? 'warning' : 'success'}>
                      {q.queuePaused ? 'Paused' : 'Live'}
                    </Badge>
                  }
                >
                  <div className="grid grid-cols-3 gap-3 mb-4 text-center">
                    <div className="bg-navy-900 text-white rounded-xl p-3">
                      <p className="text-[10px] uppercase text-teal-300 font-semibold">Serving</p>
                      <p className="text-lg font-extrabold mt-0.5">
                        {q.currentToken?.tokenCode || 'Idle'}
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <p className="text-[10px] uppercase text-slate-500 font-semibold">Waiting</p>
                      <p className="text-lg font-extrabold text-teal-600 mt-0.5">
                        {q.waitingCount}
                      </p>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-3">
                      <p className="text-[10px] uppercase text-slate-500 font-semibold">Completed</p>
                      <p className="text-lg font-extrabold text-navy-900 mt-0.5">
                        {q.completedCount}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="primary"
                      className="flex-1"
                      onClick={() => handleCallNext(q.departmentId)}
                    >
                      <Play size={14} /> Call Next
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleTogglePause(q.departmentId)}
                    >
                      {q.queuePaused ? <PlayCircle size={14} /> : <PauseCircle size={14} />}
                      {q.queuePaused ? 'Resume' : 'Pause'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            <Card title="All Hospital Appointments" subtitle="Manage bookings across all departments" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Patient', 'Department & Doctor', 'Date & Slot', 'Status', 'Action']}
                data={appointments}
                emptyMessage="No appointments found."
                renderRow={(a) => (
                  <tr key={a._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 text-sm font-bold text-navy-900">
                      {a.patientId?.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <p className="font-semibold text-teal-700">{a.departmentId?.name}</p>
                      <p className="text-slate-500">{a.doctorId?.name}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                      {a.appointmentDate} · {a.timeSlot}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          a.status === 'completed' || a.status === 'serving'
                            ? 'success'
                            : a.status === 'cancelled'
                            ? 'danger'
                            : 'info'
                        }
                      >
                        {a.status.replace('_', ' ')}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      {['scheduled', 'checked_in', 'in_queue'].includes(a.status) && (
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleCancelAppointment(a._id)}
                        >
                          <XCircle size={13} /> Cancel
                        </Button>
                      )}
                    </td>
                  </tr>
                )}
              />
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HospitalOperations;
