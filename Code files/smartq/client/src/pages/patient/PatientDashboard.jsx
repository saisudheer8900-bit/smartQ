import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import QRCodeTicket from '../../components/QRCodeTicket';
import {
  Clock,
  CalendarCheck,
  Building2,
  QrCode,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Stethoscope
} from 'lucide-react';

const PatientDashboard = () => {
  const { user } = useAuth();
  const { socket, unreadCount, addToast } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [activeTokens, setActiveTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCodeInput, setQrCodeInput] = useState('');
  const [checkingIn, setCheckingIn] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [apptRes, tokenRes] = await Promise.all([
        api.get('/appointments/my'),
        api.get('/queues/my')
      ]);
      setAppointments(apptRes.data.data || []);
      setActiveTokens(tokenRes.data.data || []);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Subscribe to real-time queue updates for patient's active tokens
  useEffect(() => {
    if (!socket || activeTokens.length === 0) return;

    activeTokens.forEach((t) => {
      if (t.hospitalId?._id && t.departmentId?._id) {
        socket.emit('join_queue', {
          hospitalId: t.hospitalId._id,
          departmentId: t.departmentId._id
        });
      }
    });

    const handleQueueUpdate = () => {
      loadData();
    };

    socket.on('queue_updated', handleQueueUpdate);
    return () => {
      socket.off('queue_updated', handleQueueUpdate);
    };
  }, [socket, activeTokens.length, loadData]);

  const handleQuickQRCheckIn = async (e) => {
    e.preventDefault();
    if (!qrCodeInput.trim()) return;
    setCheckingIn(true);
    try {
      const res = await api.post('/appointments/qr-checkin', {
        checkInCode: qrCodeInput.trim()
      });
      addToast('QR Check-In Successful', res.data.message, 'success');
      setQrModalOpen(false);
      setQrCodeInput('');
      loadData();
    } catch (err) {
      addToast(
        'Check-In Failed',
        err.response?.data?.message || 'Invalid QR check-in code',
        'danger'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const liveTokens = activeTokens.filter((t) => ['waiting', 'serving'].includes(t.status));
  const upcomingAppts = appointments.filter((a) =>
    ['scheduled', 'checked_in', 'in_queue', 'serving'].includes(a.status)
  );
  const completedCount = appointments.filter((a) => a.status === 'completed').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Welcome back, {user?.name?.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track your live hospital queue position, digital tokens, and appointments.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Button variant="outline" size="md" onClick={() => setQrModalOpen(true)}>
              <QrCode size={16} className="text-teal-600" />
              QR Check-In
            </Button>
            <Link to="/patient/hospitals">
              <Button variant="primary" size="md">
                <Building2 size={16} />
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Active Queue Tokens"
            value={liveTokens.length}
            subtitle="Live waiting / serving today"
            icon={Clock}
            accent="teal"
          />
          <StatCard
            title="Upcoming Visits"
            value={upcomingAppts.length}
            subtitle="Scheduled & checked-in"
            icon={CalendarCheck}
            accent="navy"
          />
          <StatCard
            title="Completed Visits"
            value={completedCount}
            subtitle="Consultation history"
            icon={CheckCircle2}
            accent="emerald"
          />
          <StatCard
            title="Unread Alerts"
            value={unreadCount}
            subtitle="Queue & turn reminders"
            icon={Stethoscope}
            accent="sky"
          />
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading your live queue & appointments..." />
          </div>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* Live Queue Spotlight */}
            <div className="lg:col-span-7 space-y-4">
              <Card
                title="Live Queue Tracker"
                subtitle="Updates automatically via real-time Socket.IO connection"
                action={
                  <Link
                    to="/patient/queue"
                    className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
                  >
                    Full Tracker <ArrowRight size={13} />
                  </Link>
                }
              >
                {liveTokens.length > 0 ? (
                  <div className="space-y-4">
                    {liveTokens.map((token) => (
                      <div
                        key={token._id}
                        className="rounded-xl border border-slate-200 p-4 bg-slate-50/70 space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-teal-700">
                              {token.hospitalId?.name}
                            </p>
                            <h4 className="text-base font-bold text-navy-900 mt-0.5">
                              {token.departmentId?.name}
                              {token.doctorId?.name ? ` · ${token.doctorId.name}` : ''}
                            </h4>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {token.departmentId?.floor || 'Main Building'}
                              {token.doctorId?.roomNumber ? ` · ${token.doctorId.roomNumber}` : ''}
                            </p>
                          </div>
                          <Badge variant={token.status === 'serving' ? 'success' : 'primary'}>
                            {token.status === 'serving' ? 'Now Serving You!' : 'In Live Queue'}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          <div className="bg-navy-900 text-white rounded-xl p-3">
                            <p className="text-[10px] uppercase tracking-wider text-teal-300 font-semibold">
                              Your Token
                            </p>
                            <p className="text-xl font-extrabold mt-0.5">{token.tokenCode}</p>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Now Serving
                            </p>
                            <p className="text-lg font-extrabold text-navy-900 mt-0.5">
                              {token.currentServingCode}
                            </p>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Queue Position
                            </p>
                            <p className="text-lg font-extrabold text-teal-600 mt-0.5">
                              {token.status === 'serving'
                                ? 'Your Turn'
                                : `#${token.queuePosition || 1}`}
                            </p>
                          </div>
                          <div className="bg-white rounded-xl p-3 border border-slate-200">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                              Est. Wait
                            </p>
                            <p className="text-lg font-extrabold text-navy-900 mt-0.5">
                              {token.status === 'serving'
                                ? '0 min'
                                : `~${token.estimatedWaitMinutes ?? 10}m`}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Clock size={32} className="mx-auto text-slate-300 mb-3" />
                    <p className="text-sm font-bold text-navy-900">No active queue tokens right now</p>
                    <p className="text-xs text-slate-500 mt-1 mb-4">
                      Find a hospital to join a live department queue or check in with your appointment QR code.
                    </p>
                    <Link to="/patient/hospitals">
                      <Button size="sm">Find a Hospital</Button>
                    </Link>
                  </div>
                )}
              </Card>
            </div>

            {/* Upcoming Appointments */}
            <div className="lg:col-span-5">
              <Card
                title="Upcoming Appointments"
                subtitle="Your scheduled hospital visits"
                action={
                  <Link
                    to="/patient/appointments"
                    className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
                  >
                    View All <ArrowRight size={13} />
                  </Link>
                }
              >
                {upcomingAppts.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingAppts.slice(0, 4).map((appt) => (
                      <div
                        key={appt._id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-white flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-bold text-navy-900">
                              {appt.doctorId?.name}
                            </p>
                            <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                              <MapPin size={11} className="text-teal-600" />
                              {appt.hospitalId?.name} · {appt.departmentId?.name}
                            </p>
                          </div>
                          <Badge
                            variant={
                              appt.status === 'in_queue' || appt.status === 'serving'
                                ? 'success'
                                : 'info'
                            }
                          >
                            {appt.status.replace('_', ' ')}
                          </Badge>
                        </div>

                        <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100">
                          <span className="font-medium text-slate-600">
                            {appt.appointmentDate} · {appt.timeSlot}
                          </span>
                          <span className="font-mono font-bold text-navy-700 bg-slate-100 px-2 py-0.5 rounded">
                            {appt.checkInCode}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-xs text-slate-500">
                    No upcoming appointments scheduled.
                  </div>
                )}
              </Card>
            </div>
          </div>
        )}
      </div>

      {/* Quick QR Check-In Modal */}
      <Modal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        title="QR Appointment Check-In"
        subtitle="Enter your appointment check-in code (or scan at hospital kiosk) to enter today's live queue."
      >
        <form onSubmit={handleQuickQRCheckIn} className="space-y-4">
          <Input
            label="Check-In Code"
            value={qrCodeInput}
            onChange={(e) => setQrCodeInput(e.target.value)}
            placeholder="e.g. SQ-ORTH-7721"
            required
          />

          {upcomingAppts.filter((a) => a.status === 'scheduled').length > 0 && (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Your Scheduled Passes (click to use)
              </p>
              <div className="flex flex-wrap gap-2">
                {upcomingAppts
                  .filter((a) => a.status === 'scheduled')
                  .map((a) => (
                    <button
                      key={a._id}
                      type="button"
                      onClick={() => setQrCodeInput(a.checkInCode)}
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-teal-500 text-xs font-mono font-bold text-navy-900"
                    >
                      {a.checkInCode} ({a.departmentId?.name})
                    </button>
                  ))}
              </div>
              {qrCodeInput && <QRCodeTicket code={qrCodeInput} size={120} />}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setQrModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={checkingIn}>
              {checkingIn ? 'Checking In...' : 'Confirm QR Check-In'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default PatientDashboard;
