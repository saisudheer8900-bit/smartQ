import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const StaffAppointments = () => {
  const { addToast } = useSocket();
  const [appointments, setAppointments] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    departmentId: '',
    status: '',
    date: ''
  });

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [apptRes, deptRes] = await Promise.all([
        api.get('/appointments/hospital', { params: filters }),
        api.get('/hospitals/admin/departments')
      ]);
      setAppointments(apptRes.data.data || []);
      setDepartments(deptRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    const t = setTimeout(loadData, 200);
    return () => clearTimeout(t);
  }, [loadData]);

  const handleStatusChange = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}/status`, { status });
      addToast('Updated', `Appointment marked as ${status.replace('_', ' ')}`, 'success');
      loadData();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Failed to update status', 'danger');
    }
  };

  const handleCheckIn = async (checkInCode) => {
    try {
      const res = await api.post('/appointments/qr-checkin', { checkInCode });
      addToast('Checked In', res.data.message, 'success');
      loadData();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Check-in failed', 'danger');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Hospital Appointments
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review scheduled visits, check in arriving patients, and update consultation statuses.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <SearchBar
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
            placeholder="Search patient, doctor, QR code..."
          />
          <Select
            value={filters.departmentId}
            onChange={(e) => setFilters({ ...filters, departmentId: e.target.value })}
            options={departments.map((d) => ({ value: d._id, label: d.name }))}
            placeholder="All Departments"
          />
          <Select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            options={[
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'in_queue', label: 'In Queue' },
              { value: 'serving', label: 'Serving' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'no_show', label: 'No Show' }
            ]}
            placeholder="All Statuses"
          />
          <Input
            type="date"
            value={filters.date}
            onChange={(e) => setFilters({ ...filters, date: e.target.value })}
          />
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading appointments..." />
          </div>
        ) : (
          <Table
            headers={['Patient', 'Department & Doctor', 'Date & Slot', 'QR / Token', 'Status', 'Actions']}
            data={appointments}
            emptyMessage="No appointments match the selected filters."
            renderRow={(a) => (
              <tr key={a._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="text-sm font-bold text-navy-900">{a.patientId?.name}</p>
                  <p className="text-xs text-slate-500">{a.patientId?.phone || a.patientId?.email}</p>
                </td>
                <td className="px-5 py-3.5">
                  <p className="text-xs font-semibold text-teal-700">{a.departmentId?.name}</p>
                  <p className="text-xs text-slate-600">{a.doctorId?.name}</p>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                  <p className="font-semibold text-navy-900">{a.appointmentDate}</p>
                  <p className="text-slate-500">{a.timeSlot}</p>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  {a.tokenId ? (
                    <Badge variant="primary">{a.tokenId.tokenCode}</Badge>
                  ) : (
                    <span className="font-mono text-xs font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                      {a.checkInCode}
                    </span>
                  )}
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <Badge
                    variant={
                      a.status === 'completed' || a.status === 'serving'
                        ? 'success'
                        : a.status === 'cancelled'
                        ? 'danger'
                        : a.status === 'no_show'
                        ? 'warning'
                        : 'info'
                    }
                  >
                    {a.status.replace('_', ' ')}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 whitespace-nowrap">
                  <div className="flex items-center gap-1.5">
                    {a.status === 'scheduled' && (
                      <>
                        <Button
                          size="xs"
                          variant="primary"
                          onClick={() => handleCheckIn(a.checkInCode)}
                        >
                          Check In
                        </Button>
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => handleStatusChange(a._id, 'no_show')}
                        >
                          No Show
                        </Button>
                      </>
                    )}
                    {['checked_in', 'in_queue', 'serving'].includes(a.status) && (
                      <Button
                        size="xs"
                        variant="success"
                        onClick={() => handleStatusChange(a._id, 'completed')}
                      >
                        Complete
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffAppointments;
