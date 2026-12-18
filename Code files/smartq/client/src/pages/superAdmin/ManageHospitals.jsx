import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Modal from '../../components/Modal';
import Textarea from '../../components/Textarea';
import Loader from '../../components/Loader';
import { CheckCircle2, XCircle } from 'lucide-react';

const ManageHospitals = () => {
  const { addToast } = useSocket();
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [rejectModal, setRejectModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  const loadHospitals = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/super-admin/hospitals', {
        params: { search, status: statusFilter }
      });
      setHospitals(res.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const t = setTimeout(loadHospitals, 200);
    return () => clearTimeout(t);
  }, [loadHospitals]);

  const updateStatus = async (id, status, reason = '') => {
    try {
      const res = await api.patch(`/super-admin/hospitals/${id}/status`, {
        status,
        rejectionReason: reason
      });
      addToast('Updated', res.data.message, 'success');
      setRejectModal(null);
      setRejectionReason('');
      loadHospitals();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to update hospital', 'danger');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Manage Registered Hospitals
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Review onboarding applications, approve verified hospitals, or manage statuses.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search hospital name, city, or email..."
            className="flex-1"
          />
          <div className="flex flex-wrap gap-2">
            {['', 'pending', 'approved', 'rejected'].map((s) => (
              <button
                key={s || 'all'}
                onClick={() => setStatusFilter(s)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors ${
                  statusFilter === s
                    ? 'bg-navy-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {s || 'All'}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading hospitals..." />
          </div>
        ) : (
          <Table
            headers={['Hospital', 'Admin Contact', 'Metrics', 'Status', 'Actions']}
            data={hospitals}
            emptyMessage="No hospitals found."
            renderRow={(h) => (
              <tr key={h._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-4">
                  <p className="text-sm font-bold text-navy-900">{h.name}</p>
                  <p className="text-xs text-slate-500">
                    {h.city} · {h.type}
                  </p>
                  {h.registrationNumber && (
                    <p className="text-[11px] font-mono text-slate-400 mt-0.5">
                      {h.registrationNumber}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4">
                  <p className="text-xs font-semibold text-navy-900">{h.adminId?.name || 'Admin'}</p>
                  <p className="text-xs text-slate-500">{h.email}</p>
                  <p className="text-xs text-slate-400">{h.phone}</p>
                </td>
                <td className="px-5 py-4 text-xs text-slate-600 whitespace-nowrap">
                  <p>{h.departmentsCount} Departments</p>
                  <p>{h.doctorsCount} Doctors · {h.appointmentsCount} Visits</p>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge
                    variant={
                      h.status === 'approved'
                        ? 'success'
                        : h.status === 'pending'
                        ? 'warning'
                        : 'danger'
                    }
                  >
                    {h.status.toUpperCase()}
                  </Badge>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <div className="flex gap-2">
                    {h.status !== 'approved' && (
                      <Button
                        size="xs"
                        variant="success"
                        onClick={() => updateStatus(h._id, 'approved')}
                      >
                        <CheckCircle2 size={13} /> Approve
                      </Button>
                    )}
                    {h.status !== 'rejected' && (
                      <Button
                        size="xs"
                        variant="danger"
                        onClick={() => {
                          setRejectModal(h);
                          setRejectionReason('');
                        }}
                      >
                        <XCircle size={13} /> Reject
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            )}
          />
        )}
      </div>

      <Modal
        isOpen={Boolean(rejectModal)}
        onClose={() => setRejectModal(null)}
        title={`Reject Hospital · ${rejectModal?.name || ''}`}
        size="sm"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateStatus(rejectModal._id, 'rejected', rejectionReason);
          }}
          className="space-y-4"
        >
          <Textarea
            label="Rejection Reason"
            value={rejectionReason}
            onChange={(e) => setRejectionReason(e.target.value)}
            placeholder="Specify missing documentation or compliance issue..."
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setRejectModal(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Confirm Reject
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default ManageHospitals;
