import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Clock,
  Stethoscope,
  CalendarPlus,
  Ticket
} from 'lucide-react';

const timeSlots = [
  '09:00 AM',
  '09:30 AM',
  '10:00 AM',
  '10:30 AM',
  '11:00 AM',
  '11:30 AM',
  '12:00 PM',
  '02:00 PM',
  '02:30 PM',
  '03:00 PM',
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM'
];

const HospitalBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, addToast } = useSocket();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('');

  // Booking Modal State
  const [bookingModal, setBookingModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [joiningQueueId, setJoiningQueueId] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const [bookingForm, setBookingForm] = useState({
    departmentId: '',
    doctorId: '',
    serviceId: '',
    appointmentDate: today,
    timeSlot: '10:30 AM',
    reason: '',
    joinQueueNow: true
  });

  const fetchDetails = useCallback(async () => {
    try {
      const res = await api.get(`/hospitals/${id}`);
      setData(res.data.data);
    } catch {
      addToast('Error', 'Unable to load hospital details', 'danger');
    } finally {
      setLoading(false);
    }
  }, [id, addToast]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  useEffect(() => {
    if (!socket || !id) return;
    socket.emit('join_hospital', id);
    const onHospitalQueueUpdate = () => {
      fetchDetails();
    };
    socket.on('hospital_queue_updated', onHospitalQueueUpdate);
    return () => {
      socket.emit('leave_hospital', id);
      socket.off('hospital_queue_updated', onHospitalQueueUpdate);
    };
  }, [socket, id, fetchDetails]);

  const openBookForDoctor = (doctor) => {
    setBookingForm({
      departmentId: doctor.departmentId?._id || doctor.departmentId,
      doctorId: doctor._id,
      serviceId: '',
      appointmentDate: today,
      timeSlot: '10:30 AM',
      reason: '',
      joinQueueNow: true
    });
    setBookingModal(true);
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post('/appointments', {
        hospitalId: id,
        ...bookingForm
      });
      addToast('Appointment Confirmed', res.data.message, 'success');
      setBookingModal(false);
      navigate('/patient/appointments');
    } catch (err) {
      addToast(
        'Booking Failed',
        err.response?.data?.message || 'Unable to book appointment',
        'danger'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleJoinQueue = async (deptId) => {
    setJoiningQueueId(deptId);
    try {
      const res = await api.post('/queues/join', {
        hospitalId: id,
        departmentId: deptId
      });
      addToast('Token Generated', res.data.message, 'success');
      navigate('/patient/queue');
    } catch (err) {
      addToast(
        'Queue Error',
        err.response?.data?.message || 'Unable to join queue',
        'danger'
      );
    } finally {
      setJoiningQueueId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-16">
          <Loader size="lg" text="Loading hospital departments & doctors..." />
        </div>
      </DashboardLayout>
    );
  }

  if (!data?.hospital) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-600">Hospital not found.</p>
          <Link to="/patient/hospitals" className="text-teal-600 font-bold text-sm mt-2 inline-block">
            Back to Hospitals
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  const { hospital, departments, doctors, services } = data;
  const visibleDoctors = selectedDeptFilter
    ? doctors.filter((d) => String(d.departmentId?._id || d.departmentId) === selectedDeptFilter)
    : doctors;

  const modalDoctors = bookingForm.departmentId
    ? doctors.filter(
        (d) => String(d.departmentId?._id || d.departmentId) === bookingForm.departmentId
      )
    : doctors;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <Link
          to="/patient/hospitals"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-navy-900"
        >
          <ArrowLeft size={14} /> Back to Hospital Directory
        </Link>

        {/* Hospital Header Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-extrabold text-navy-900">{hospital.name}</h1>
              <Badge variant="primary">{hospital.type}</Badge>
            </div>
            <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1.5">
              <MapPin size={14} className="text-teal-600" />
              {hospital.address}, {hospital.city}
            </p>
            <p className="text-xs text-slate-500 flex items-center gap-4 mt-1.5">
              <span className="flex items-center gap-1">
                <Phone size={13} /> {hospital.phone}
              </span>
              <span className="flex items-center gap-1">
                <Clock size={13} /> {hospital.operatingHours}
              </span>
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => {
              setBookingForm((prev) => ({
                ...prev,
                departmentId: departments[0]?._id || '',
                doctorId: doctors[0]?._id || ''
              }));
              setBookingModal(true);
            }}
          >
            <CalendarPlus size={16} /> Book Appointment
          </Button>
        </div>

        {/* Departments & Live Queue Status */}
        <Card
          title="Departments & Live Queues"
          subtitle="Join a department queue instantly or filter doctors below"
        >
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept) => (
              <div
                key={dept._id}
                className={`rounded-xl border p-4 transition-all ${
                  selectedDeptFilter === dept._id
                    ? 'border-teal-500 bg-teal-50/40'
                    : 'border-slate-200 bg-slate-50/50'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-200 px-2 py-0.5 rounded">
                      {dept.code}
                    </span>
                    <h4 className="text-sm font-bold text-navy-900 mt-1.5">{dept.name}</h4>
                    <p className="text-[11px] text-slate-500">{dept.floor}</p>
                  </div>
                  <Badge variant={dept.queuePaused ? 'warning' : 'success'}>
                    {dept.queuePaused ? 'Paused' : 'Active'}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 my-3 text-center">
                  <div className="bg-white rounded-lg p-2 border border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Serving</p>
                    <p className="text-xs font-extrabold text-navy-900 mt-0.5">
                      {dept.currentTokenCode}
                    </p>
                  </div>
                  <div className="bg-white rounded-lg p-2 border border-slate-200">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold">Waiting</p>
                    <p className="text-xs font-extrabold text-teal-600 mt-0.5">
                      {dept.waitingCount} (~{dept.estimatedWaitMinutes}m)
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    size="xs"
                    variant="outline"
                    className="flex-1"
                    onClick={() =>
                      setSelectedDeptFilter(selectedDeptFilter === dept._id ? '' : dept._id)
                    }
                  >
                    {selectedDeptFilter === dept._id ? 'Show All' : 'Doctors'}
                  </Button>
                  <Button
                    size="xs"
                    variant="navy"
                    className="flex-1"
                    disabled={dept.queuePaused || joiningQueueId === dept._id}
                    onClick={() => handleJoinQueue(dept._id)}
                  >
                    <Ticket size={13} />
                    {joiningQueueId === dept._id ? 'Issuing...' : 'Join Queue'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Doctors Directory */}
        <Card
          title="Specialist Doctors"
          subtitle="Select a doctor to schedule an appointment"
          action={
            selectedDeptFilter && (
              <Button size="xs" variant="outline" onClick={() => setSelectedDeptFilter('')}>
                Clear Filter
              </Button>
            )
          }
        >
          <div className="grid md:grid-cols-2 gap-4">
            {visibleDoctors.map((doc) => (
              <div
                key={doc._id}
                className="rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center shrink-0">
                    <Stethoscope size={20} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-navy-900">{doc.name}</h4>
                    <p className="text-xs font-medium text-teal-700">{doc.specialization}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {doc.qualification} · {doc.experienceYears} yrs exp · {doc.roomNumber}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {doc.departmentId?.name} · Fee: ₹{doc.consultationFee} · {doc.startTime} -{' '}
                      {doc.endTime}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  disabled={!doc.isAvailable}
                  onClick={() => openBookForDoctor(doc)}
                >
                  {doc.isAvailable ? 'Book Slot' : 'Unavailable'}
                </Button>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Book Appointment Modal */}
      <Modal
        isOpen={bookingModal}
        onClose={() => setBookingModal(false)}
        title={`Book Appointment · ${hospital.name}`}
        size="md"
      >
        <form onSubmit={handleBookSubmit} className="space-y-4">
          <Select
            label="Department"
            value={bookingForm.departmentId}
            onChange={(e) => {
              const deptId = e.target.value;
              const firstDoc = doctors.find(
                (d) => String(d.departmentId?._id || d.departmentId) === deptId
              );
              setBookingForm({
                ...bookingForm,
                departmentId: deptId,
                doctorId: firstDoc?._id || ''
              });
            }}
            options={departments.map((d) => ({ value: d._id, label: d.name }))}
            required
          />

          <Select
            label="Doctor"
            value={bookingForm.doctorId}
            onChange={(e) => setBookingForm({ ...bookingForm, doctorId: e.target.value })}
            options={modalDoctors.map((d) => ({
              value: d._id,
              label: `${d.name} (${d.specialization} · ₹${d.consultationFee})`
            }))}
            required
          />

          {services.length > 0 && (
            <Select
              label="Service (Optional)"
              value={bookingForm.serviceId}
              onChange={(e) => setBookingForm({ ...bookingForm, serviceId: e.target.value })}
              options={services.map((s) => ({
                value: s._id,
                label: `${s.name} (₹${s.fee})`
              }))}
              placeholder="Standard Consultation"
            />
          )}

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Appointment Date"
              type="date"
              min={today}
              value={bookingForm.appointmentDate}
              onChange={(e) =>
                setBookingForm({ ...bookingForm, appointmentDate: e.target.value })
              }
              required
            />
            <Select
              label="Time Slot"
              value={bookingForm.timeSlot}
              onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
              options={timeSlots.map((slot) => ({ value: slot, label: slot }))}
              required
            />
          </div>

          <Textarea
            label="Reason / Symptoms (Optional)"
            rows={2}
            value={bookingForm.reason}
            onChange={(e) => setBookingForm({ ...bookingForm, reason: e.target.value })}
            placeholder="Brief description of symptoms or follow-up reason..."
          />

          {bookingForm.appointmentDate === today && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-teal-50 border border-teal-200 cursor-pointer">
              <input
                type="checkbox"
                checked={bookingForm.joinQueueNow}
                onChange={(e) =>
                  setBookingForm({ ...bookingForm, joinQueueNow: e.target.checked })
                }
                className="rounded text-teal-600 focus:ring-teal-500"
              />
              <span className="text-xs font-semibold text-teal-900">
                Also generate my live digital queue token immediately for today
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setBookingModal(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Booking...' : 'Confirm Appointment'}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default HospitalBooking;
