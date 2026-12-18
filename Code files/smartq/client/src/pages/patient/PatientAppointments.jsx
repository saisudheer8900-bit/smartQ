import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import ConfirmDialog from '../../components/ConfirmDialog';
import QRCodeTicket from '../../components/QRCodeTicket';
import Loader from '../../components/Loader';
import { QrCode, CalendarClock, XCircle, Building2 } from 'lucide-react';

const statusBadgeVariant = {
  scheduled: 'info',
  checked_in: 'primary',
  in_queue: 'primary',
  serving: 'success',
  completed: 'emerald',
  cancelled: 'danger',
  no_show: 'warning'
};

const timeSlots = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM'
];

const PatientAppointments = () => {
  const { addToast } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');

  const [qrTicketModal, setQrTicketModal] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({ appointmentDate: '', timeSlot: '' });
  const [cancelTarget, setCancelTarget] = useState(null);
  const [checkingIn, setCheckingIn] = useState(false);

  const loadAppointments = useCallback(async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  const handleSelfQRCheckIn = async (checkInCode) => {
    setCheckingIn(true);
    try {
      const res = await api.post('/appointments/qr-checkin', { checkInCode });
      addToast('Checked In', res.data.message, 'success');
      setQrTicketModal(null);
      loadAppointments();
    } catch (err) {
      addToast(
        'Check-In Failed',
        err.response?.data?.message || 'Unable to check in',
        'danger'
      );
    } finally {
      setCheckingIn(false);
    }
  };

  const handleRescheduleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await api.patch(`/appointments/${rescheduleTarget._id}/reschedule`, rescheduleForm);
      addToast('Rescheduled', res.data.message, 'success');
      setRescheduleTarget(null);
      loadAppointments();
    } catch (err) {
      addToast(
        'Error',
        err.response?.data?.message || 'Unable to reschedule appointment',
        'danger'
      );
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelTarget) return;
    try {
      const res = await api.patch(`/appointments/${cancelTarget._id}/cancel`);
      addToast('Cancelled', res.data.message, 'info');
      setCancelTarget(null);
      loadAppointments();
    } catch (err) {
      addToast(
        'Error',
        err.response?.data?.message || 'Unable to cancel appointment',
        'danger'
      );
    }
  };

  const filtered =
    statusFilter === 'all'
      ? appointments
      : appointments.filter((a) => a.status === statusFilter);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              My Appointments
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              View history, access QR check-in passes, reschedule, or cancel bookings.
            </p>
          </div>
          <Link to="/patient/hospitals">
            <Button>
              <Building2 size={16} /> New Appointment
            </Button>
          </Link>
        </div>

        <div className="flex flex-wrap gap-2">
          {['all', 'scheduled', 'in_queue', 'serving', 'completed', 'cancelled'].map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-navy-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {s.replace('_', ' ')}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading appointments..." />
          </div>
        ) : (
          <Table
            headers={['Hospital & Department', 'Doctor', 'Date & Slot', 'Token / QR', 'Status', 'Actions']}
            data={filtered}
            emptyMessage="No appointments found for this filter."
            renderRow={(appt) => (
              <tr key={appt._id} className="hover:bg-slate-50/70 transition-colors">
                <td className="px-5 py-4">
                  <p className="text-sm font-bold text-navy-900">{appt.hospitalId?.name}</p>
                  <p className="text-xs text-slate-500">{appt.departmentId?.name}</p>
                </td>
                <td className="px-5 py-4">
                  <p className="text-sm font-semibold text-slate-800">{appt.doctorId?.name}</p>
                  <p className="text-xs text-slate-500">{appt.doctorId?.roomNumber}</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <p className="text-sm font-medium text-navy-900">{appt.appointmentDate}</p>
                  <p className="text-xs text-slate-500">{appt.timeSlot}</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  {appt.tokenId ? (
                    <Badge variant="primary">{appt.tokenId.tokenCode}</Badge>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-1 rounded">
                      {appt.checkInCode}
                    </span>
                  )}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge variant={statusBadgeVariant[appt.status] === 'emerald' ? 'success' : statusBadgeVariant[appt.status] || 'info'}>
                    {appt.status.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {!['cancelled', 'completed'].includes(appt.status) && (
                      <Button
                        size="xs"
                        variant="outline"
                        onClick={() => setQrTicketModal(appt)}
                      >
                        <QrCode size={13} className="text-teal-600" />
                        QR Pass
                      </Button>
                    )}
                    {appt.status === 'scheduled' && (
                      <Button
                        size="xs"
                        variant="secondary"
                        onClick={() => {
                          setRescheduleTarget(appt);
                          setRescheduleForm({
                            appointmentDate: appt.appointmentDate,
                            timeSlot: appt.timeSlot
                          });
                        }}
                      >
                        <CalendarClock size={13} />
                        Reschedule
                      </Button>
                    )}
                    {['scheduled', 'checked_in', 'in_queue'].includes(appt.status) && (
                      <Button
                        size="xs"
                        variant="danger"
                        onClick={() => setCancelTarget(appt)}
                      >
                        <XCircle size={13} />
                        Cancel
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </div>

      {/* QR Pass & Check-In Modal */}
      <Modal
        isOpen={Boolean(qrTicketModal)}
        onClose={() => setQrTicketModal(null)}
        title="Digital Appointment QR Pass"
        subtitle={
          qrTicketModal
            ? `${qrTicketModal.hospitalId?.name} · ${qrTicketModal.departmentId?.name}`
            : ''
        }
        size="sm"
      >
        {qrTicketModal && (
          <div className="space-y-4 text-center">
            <QRCodeTicket code={qrTicketModal.checkInCode} size={180} />
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-bold text-navy-900">{qrTicketModal.doctorId?.name}</p>
              <p>
                {qrTicketModal.appointmentDate} at {qrTicketModal.timeSlot}
              </p>
            </div>
            {qrTicketModal.status === 'scheduled' && (
              <Button
                className="w-full"
                disabled={checkingIn}
                onClick={() => handleSelfQRCheckIn(qrTicketModal.checkInCode)}
              >
                {checkingIn ? 'Checking In...' : 'Check In Now & Join Live Queue'}
              </Button>
            )}
          </div>
        )}
      </Modal>

      {/* Reschedule Modal */}
      <Modal
        isOpen={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Appointment"
        size="sm"
      >
        <form onSubmit={handleRescheduleSubmit} className="space-y-4">
          <Input
            label="New Date"
            type="date"
            min={new Date().toISOString().split('T')[0]}
            value={rescheduleForm.appointmentDate}
            onChange={(e) =>
              setRescheduleForm({ ...rescheduleForm, appointmentDate: e.target.value })
            }
            required
          />
          <Select
            label="New Time Slot"
            value={rescheduleForm.timeSlot}
            onChange={(e) => setRescheduleForm({ ...rescheduleForm, timeSlot: e.target.value })}
            options={timeSlots.map((s) => ({ value: s, label: s }))}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Save New Slot</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        title="Cancel Appointment?"
        message="This will cancel your scheduled appointment and release any active queue token."
        confirmText="Yes, Cancel Appointment"
        onConfirm={handleCancelConfirm}
        onCancel={() => setCancelTarget(null)}
      />
    </DashboardLayout>
  );
};

export default PatientAppointments;
