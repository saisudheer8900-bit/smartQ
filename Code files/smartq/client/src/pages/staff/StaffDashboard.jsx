import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Table from '../../components/Table';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Loader from '../../components/Loader';
import {
  Play,
  CheckCircle2,
  SkipForward,
  RotateCcw,
  UserPlus,
  PauseCircle,
  PlayCircle,
  Users,
  Clock
} from 'lucide-react';

const StaffDashboard = () => {
  const { user } = useAuth();
  const { socket, addToast } = useSocket();
  const [queues, setQueues] = useState([]);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);

  const [walkInOpen, setWalkInOpen] = useState(false);
  const [walkInForm, setWalkInForm] = useState({
    patientName: '',
    patientPhone: '',
    doctorId: '',
    priority: 'normal'
  });

  const loadQueues = useCallback(async () => {
    try {
      const [qRes, dRes] = await Promise.all([
        api.get('/queues/hospital'),
        api.get('/hospitals/admin/doctors')
      ]);
      const list = qRes.data.data || [];
      setQueues(list);
      setDoctors(dRes.data.data || []);

      if (!selectedDeptId && list.length > 0) {
        const preferred = list.find(
          (q) => q.departmentId === String(user?.departmentId || '')
        );
        setSelectedDeptId(preferred ? preferred.departmentId : list[0].departmentId);
      }
    } catch {
      // handled
    } finally {
      setLoading(false);
    }
  }, [selectedDeptId, user?.departmentId]);

  useEffect(() => {
    loadQueues();
  }, [loadQueues]);

  useEffect(() => {
    const hospitalId = user?.hospitalId?._id || user?.hospitalId;
    if (!socket || !hospitalId) return;

    socket.emit('join_hospital', hospitalId);
    const handleHospitalUpdate = (snapshot) => {
      setQueues((prev) =>
        prev.map((q) => (q.departmentId === snapshot.departmentId ? snapshot : q))
      );
    };

    socket.on('hospital_queue_updated', handleHospitalUpdate);
    return () => {
      socket.emit('leave_hospital', hospitalId);
      socket.off('hospital_queue_updated', handleHospitalUpdate);
    };
  }, [socket, user?.hospitalId]);

  const activeQueue = queues.find((q) => q.departmentId === selectedDeptId) || queues[0] || null;

  const handleCallNext = async () => {
    if (!activeQueue) return;
    setActionBusy(true);
    try {
      const res = await api.post('/queues/call-next', {
        departmentId: activeQueue.departmentId
      });
      addToast('Queue Advanced', res.data.message, 'success');
    } catch (err) {
      addToast('Action Failed', err.response?.data?.message || 'Error calling next patient', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleTokenAction = async (tokenId, action) => {
    setActionBusy(true);
    try {
      const res = await api.patch(`/queues/tokens/${tokenId}/status`, { action });
      addToast('Token Updated', res.data.message, 'success');
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to update token', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const handleTogglePause = async () => {
    if (!activeQueue) return;
    try {
      const res = await api.patch(`/queues/departments/${activeQueue.departmentId}/pause`);
      addToast('Queue Status', res.data.message, 'info');
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to toggle pause', 'danger');
    }
  };

  const handleWalkInSubmit = async (e) => {
    e.preventDefault();
    if (!activeQueue) return;
    setActionBusy(true);
    try {
      const res = await api.post('/queues/walk-in', {
        ...walkInForm,
        departmentId: activeQueue.departmentId
      });
      addToast('Walk-In Added', res.data.message, 'success');
      setWalkInOpen(false);
      setWalkInForm({ patientName: '', patientPhone: '', doctorId: '', priority: 'normal' });
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to issue walk-in token', 'danger');
    } finally {
      setActionBusy(false);
    }
  };

  const deptDoctors = doctors.filter(
    (d) => String(d.departmentId?._id || d.departmentId) === activeQueue?.departmentId
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Staff Queue Desk
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Call next patients, manage serving status, skip or recall tokens in real time.
            </p>
          </div>
          {activeQueue && (
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" onClick={handleTogglePause}>
                {activeQueue.queuePaused ? (
                  <>
                    <PlayCircle size={16} className="text-emerald-600" /> Resume Queue
                  </>
                ) : (
                  <>
                    <PauseCircle size={16} className="text-amber-600" /> Pause Queue
                  </>
                )}
              </Button>
              <Button variant="navy" onClick={() => setWalkInOpen(true)}>
                <UserPlus size={16} /> Walk-In Token
              </Button>
              <Button variant="primary" onClick={handleCallNext} disabled={actionBusy}>
                <Play size={16} /> Call Next Patient
              </Button>
            </div>
          )}
        </div>

        {/* Department Tabs */}
        {queues.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {queues.map((q) => (
              <button
                key={q.departmentId}
                onClick={() => setSelectedDeptId(q.departmentId)}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all flex items-center gap-2 ${
                  activeQueue?.departmentId === q.departmentId
                    ? 'bg-navy-900 text-white border-navy-900 shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span>{q.departmentName}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeQueue?.departmentId === q.departmentId
                      ? 'bg-teal-500 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {q.waitingCount}
                </span>
              </button>
            ))}
          </div>
        )}

        {loading ? (
          <div className="py-12">
            <Loader text="Loading hospital queues..." />
          </div>
        ) : !activeQueue ? (
          <Card>
            <p className="text-sm text-slate-500 text-center py-8">
              No active departments found for your hospital. Ask your Hospital Admin to create departments.
            </p>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Now Serving"
                value={activeQueue.currentToken?.tokenCode || 'Idle'}
                subtitle={activeQueue.currentToken?.patientName || 'Ready to call next'}
                icon={Play}
                accent="teal"
              />
              <StatCard
                title="Waiting in Queue"
                value={activeQueue.waitingCount}
                subtitle={`Est. wait ~${activeQueue.waitingCount * activeQueue.avgWaitMinutes}m total`}
                icon={Users}
                accent="navy"
              />
              <StatCard
                title="Skipped Tokens"
                value={activeQueue.skipped.length}
                subtitle="Available for recall"
                icon={SkipForward}
                accent="amber"
              />
              <StatCard
                title="Completed Today"
                value={activeQueue.completedCount}
                subtitle={activeQueue.queuePaused ? 'Intake paused' : 'Queue active'}
                icon={CheckCircle2}
                accent="emerald"
              />
            </div>

            {/* Now Serving Spotlight */}
            <div className="bg-navy-900 text-white rounded-2xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                    Currently Serving · {activeQueue.departmentName}
                  </span>
                  {activeQueue.queuePaused && <Badge variant="warning">Paused</Badge>}
                </div>
                {activeQueue.currentToken ? (
                  <>
                    <div className="flex items-baseline gap-4 mt-2">
                      <span className="text-4xl font-extrabold tracking-tight">
                        {activeQueue.currentToken.tokenCode}
                      </span>
                      <span className="text-lg font-semibold text-slate-200">
                        {activeQueue.currentToken.patientName}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1">
                      {activeQueue.currentToken.doctorId?.name || 'Department Desk'} ·{' '}
                      {activeQueue.currentToken.checkedInViaQR ? 'QR Checked-In' : 'Digital Token'}
                    </p>
                  </>
                ) : (
                  <p className="text-lg font-semibold text-slate-300 mt-2">
                    No patient currently in consultation. Click &ldquo;Call Next Patient&rdquo; to begin.
                  </p>
                )}
              </div>

              {activeQueue.currentToken && (
                <div className="flex flex-wrap gap-2.5">
                  <Button
                    variant="success"
                    disabled={actionBusy}
                    onClick={() => handleTokenAction(activeQueue.currentToken._id, 'completed')}
                  >
                    <CheckCircle2 size={15} /> Mark Completed
                  </Button>
                  <Button
                    variant="warning"
                    disabled={actionBusy}
                    onClick={() => handleTokenAction(activeQueue.currentToken._id, 'skipped')}
                  >
                    <SkipForward size={15} /> Skip Patient
                  </Button>
                </div>
              )}
            </div>

            {/* Waiting & Skipped Queues */}
            <div className="grid lg:grid-cols-12 gap-6">
              <div className="lg:col-span-8">
                <Card
                  title="Waiting Queue"
                  subtitle="Ordered by priority and token number"
                  noPadding
                >
                  <Table
                    className="border-0 rounded-none"
                    headers={['Token', 'Patient', 'Doctor / Priority', 'Est. Wait', 'Actions']}
                    data={activeQueue.waiting}
                    emptyMessage="No patients waiting in this department."
                    renderRow={(token) => (
                      <tr key={token._id} className="hover:bg-slate-50/70">
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <span className="font-mono font-extrabold text-sm text-navy-900">
                            {token.tokenCode}
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-sm font-semibold text-navy-900">{token.patientName}</p>
                          <p className="text-xs text-slate-500">
                            {token.patientPhone || (token.checkedInViaQR ? 'QR Check-In' : 'Walk-in / App')}
                          </p>
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-slate-700">
                              {token.doctorId?.name || 'Any Available'}
                            </span>
                            {token.priority === 'urgent' && <Badge variant="danger">Urgent</Badge>}
                          </div>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap text-xs font-semibold text-teal-700">
                          <span className="inline-flex items-center gap-1">
                            <Clock size={12} /> #{token.queuePosition} (~{token.estimatedWaitMinutes}m)
                          </span>
                        </td>
                        <td className="px-5 py-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <Button
                              size="xs"
                              variant="primary"
                              disabled={actionBusy}
                              onClick={() => handleTokenAction(token._id, 'serving')}
                            >
                              Serve
                            </Button>
                            <Button
                              size="xs"
                              variant="outline"
                              disabled={actionBusy}
                              onClick={() => handleTokenAction(token._id, 'skipped')}
                            >
                              Skip
                            </Button>
                          </div>
                        </td>
                      </tr>
                    )}
                  />
                </Card>
              </div>

              <div className="lg:col-span-4">
                <Card title="Skipped Tokens" subtitle="Recall patient back into queue">
                  {activeQueue.skipped.length > 0 ? (
                    <div className="space-y-2.5">
                      {activeQueue.skipped.map((t) => (
                        <div
                          key={t._id}
                          className="p-3 rounded-xl border border-amber-200 bg-amber-50/50 flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-xs font-extrabold text-navy-900 font-mono">
                              {t.tokenCode}
                            </p>
                            <p className="text-xs font-medium text-slate-700">{t.patientName}</p>
                          </div>
                          <Button
                            size="xs"
                            variant="navy"
                            disabled={actionBusy}
                            onClick={() => handleTokenAction(t._id, 'recall')}
                          >
                            <RotateCcw size={12} /> Recall
                          </Button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 text-center py-6">
                      No skipped tokens right now.
                    </p>
                  )}
                </Card>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Walk-In Modal */}
      <Modal
        isOpen={walkInOpen}
        onClose={() => setWalkInOpen(false)}
        title={`Issue Walk-In Token · ${activeQueue?.departmentName || ''}`}
        size="sm"
      >
        <form onSubmit={handleWalkInSubmit} className="space-y-4">
          <Input
            label="Patient Full Name"
            value={walkInForm.patientName}
            onChange={(e) => setWalkInForm({ ...walkInForm, patientName: e.target.value })}
            placeholder="Enter patient name"
            required
          />
          <Input
            label="Phone Number"
            value={walkInForm.patientPhone}
            onChange={(e) => setWalkInForm({ ...walkInForm, patientPhone: e.target.value })}
            placeholder="+91 98..."
          />
          <Select
            label="Assign Doctor (Optional)"
            value={walkInForm.doctorId}
            onChange={(e) => setWalkInForm({ ...walkInForm, doctorId: e.target.value })}
            options={deptDoctors.map((d) => ({ value: d._id, label: d.name }))}
            placeholder="Any available doctor"
          />
          <Select
            label="Priority"
            value={walkInForm.priority}
            onChange={(e) => setWalkInForm({ ...walkInForm, priority: e.target.value })}
            options={[
              { value: 'normal', label: 'Normal' },
              { value: 'urgent', label: 'Urgent / Priority' }
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setWalkInOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={actionBusy}>
              Issue Token
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default StaffDashboard;
