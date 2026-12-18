import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Modal from '../../components/Modal';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Loader from '../../components/Loader';
import { Plus, Trash2, Power } from 'lucide-react';

const DoctorsStaffManagement = () => {
  const { addToast } = useSocket();
  const [doctors, setDoctors] = useState([]);
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [doctorModal, setDoctorModal] = useState(false);
  const [docForm, setDocForm] = useState({
    name: '',
    departmentId: '',
    specialization: '',
    qualification: 'MBBS, MD',
    experienceYears: 5,
    consultationFee: 500,
    roomNumber: 'Room 101',
    startTime: '09:00',
    endTime: '17:00'
  });

  const [staffModal, setStaffModal] = useState(false);
  const [staffForm, setStaffForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    departmentId: ''
  });

  const loadAll = useCallback(async () => {
    try {
      const [docRes, staffRes, deptRes] = await Promise.all([
        api.get('/hospitals/admin/doctors'),
        api.get('/hospitals/admin/staff'),
        api.get('/hospitals/admin/departments')
      ]);
      setDoctors(docRes.data.data || []);
      setStaff(staffRes.data.data || []);
      setDepartments(deptRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleAddDoctor = async (e) => {
    e.preventDefault();
    try {
      await api.post('/hospitals/admin/doctors', docForm);
      addToast('Doctor Added', `${docForm.name} added to roster`, 'success');
      setDoctorModal(false);
      loadAll();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to add doctor', 'danger');
    }
  };

  const toggleDoctorAvailability = async (doc) => {
    try {
      await api.put(`/hospitals/admin/doctors/${doc._id}`, { isAvailable: !doc.isAvailable });
      loadAll();
    } catch {
      // silent
    }
  };

  const removeDoctor = async (id) => {
    try {
      await api.delete(`/hospitals/admin/doctors/${id}`);
      addToast('Removed', 'Doctor removed from hospital', 'info');
      loadAll();
    } catch {
      // silent
    }
  };

  const handleAddStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/hospitals/admin/staff', staffForm);
      addToast('Staff Created', `Account created for ${staffForm.name}`, 'success');
      setStaffModal(false);
      setStaffForm({ name: '', email: '', password: '', phone: '', departmentId: '' });
      loadAll();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to create staff', 'danger');
    }
  };

  const toggleStaff = async (id) => {
    try {
      await api.patch(`/hospitals/admin/staff/${id}/toggle`);
      loadAll();
    } catch {
      // silent
    }
  };

  const removeStaff = async (id) => {
    try {
      await api.delete(`/hospitals/admin/staff/${id}`);
      addToast('Removed', 'Staff member removed', 'info');
      loadAll();
    } catch {
      // silent
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Doctors & Hospital Staff
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage specialist doctor schedules and reception queue staff accounts.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                setStaffForm({
                  name: '',
                  email: '',
                  password: '',
                  phone: '',
                  departmentId: departments[0]?._id || ''
                });
                setStaffModal(true);
              }}
            >
              <Plus size={15} /> Add Staff Login
            </Button>
            <Button
              onClick={() => {
                setDocForm({
                  name: '',
                  departmentId: departments[0]?._id || '',
                  specialization: '',
                  qualification: 'MBBS, MD',
                  experienceYears: 5,
                  consultationFee: 500,
                  roomNumber: 'Room 101',
                  startTime: '09:00',
                  endTime: '17:00'
                });
                setDoctorModal(true);
              }}
            >
              <Plus size={15} /> Add Doctor
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading team directory..." />
          </div>
        ) : (
          <div className="space-y-6">
            <Card title="Doctors Roster" subtitle="Consultation rooms, fees, and availability" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Doctor', 'Department', 'Room & Hours', 'Fee', 'Status', 'Actions']}
                data={doctors}
                emptyMessage="No doctors added yet."
                renderRow={(doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-navy-900">{doc.name}</p>
                      <p className="text-xs text-slate-500">
                        {doc.specialization} · {doc.qualification}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-teal-700">
                      {doc.departmentId?.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {doc.roomNumber} · {doc.startTime} - {doc.endTime}
                    </td>
                    <td className="px-5 py-3.5 text-xs font-bold text-navy-900">
                      ₹{doc.consultationFee}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={doc.isAvailable ? 'success' : 'warning'}>
                        {doc.isAvailable ? 'Available' : 'Unavailable'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => toggleDoctorAvailability(doc)}
                        >
                          <Power size={13} /> {doc.isAvailable ? 'Set Off' : 'Set On'}
                        </Button>
                        <Button size="xs" variant="danger" onClick={() => removeDoctor(doc._id)}>
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            </Card>

            <Card title="Hospital Queue Staff" subtitle="Staff members authorized to manage queues & check-in" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Name', 'Email', 'Assigned Department', 'Account Status', 'Actions']}
                data={staff}
                emptyMessage="No staff accounts created yet."
                renderRow={(s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-navy-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{s.email}</td>
                    <td className="px-5 py-3.5 text-xs text-teal-700 font-semibold">
                      {s.departmentId?.name || 'All Departments'}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={s.isActive ? 'success' : 'danger'}>
                        {s.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button size="xs" variant="outline" onClick={() => toggleStaff(s._id)}>
                          {s.isActive ? 'Suspend' : 'Activate'}
                        </Button>
                        <Button size="xs" variant="danger" onClick={() => removeStaff(s._id)}>
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            </Card>
          </div>
        )}
      </div>

      {/* Add Doctor Modal */}
      <Modal
        isOpen={doctorModal}
        onClose={() => setDoctorModal(false)}
        title="Add Specialist Doctor"
        size="md"
      >
        <form onSubmit={handleAddDoctor} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <Input
              label="Doctor Full Name"
              value={docForm.name}
              onChange={(e) => setDocForm({ ...docForm, name: e.target.value })}
              placeholder="Dr. Anjali Rao"
              required
            />
            <Select
              label="Department"
              value={docForm.departmentId}
              onChange={(e) => setDocForm({ ...docForm, departmentId: e.target.value })}
              options={departments.map((d) => ({ value: d._id, label: d.name }))}
              required
            />
            <Input
              label="Specialization"
              value={docForm.specialization}
              onChange={(e) => setDocForm({ ...docForm, specialization: e.target.value })}
              placeholder="Senior Cardiologist"
              required
            />
            <Input
              label="Qualification"
              value={docForm.qualification}
              onChange={(e) => setDocForm({ ...docForm, qualification: e.target.value })}
              placeholder="MBBS, MD"
            />
            <Input
              label="Consultation Fee (₹)"
              type="number"
              value={docForm.consultationFee}
              onChange={(e) => setDocForm({ ...docForm, consultationFee: e.target.value })}
            />
            <Input
              label="Room Number"
              value={docForm.roomNumber}
              onChange={(e) => setDocForm({ ...docForm, roomNumber: e.target.value })}
              placeholder="Room 204"
            />
            <Input
              label="Start Time"
              type="time"
              value={docForm.startTime}
              onChange={(e) => setDocForm({ ...docForm, startTime: e.target.value })}
            />
            <Input
              label="End Time"
              type="time"
              value={docForm.endTime}
              onChange={(e) => setDocForm({ ...docForm, endTime: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDoctorModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Doctor</Button>
          </div>
        </form>
      </Modal>

      {/* Add Staff Modal */}
      <Modal
        isOpen={staffModal}
        onClose={() => setStaffModal(false)}
        title="Create Staff Account"
        size="sm"
      >
        <form onSubmit={handleAddStaff} className="space-y-4">
          <Input
            label="Full Name"
            value={staffForm.name}
            onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
            placeholder="Nurse Priya"
            required
          />
          <Input
            label="Email Address"
            type="email"
            value={staffForm.email}
            onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
            placeholder="staff@hospital.com"
            required
          />
          <Input
            label="Initial Password"
            type="password"
            value={staffForm.password}
            onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
            placeholder="Min 6 characters"
            required
          />
          <Input
            label="Phone"
            value={staffForm.phone}
            onChange={(e) => setStaffForm({ ...staffForm, phone: e.target.value })}
            placeholder="+91 98..."
          />
          <Select
            label="Primary Department"
            value={staffForm.departmentId}
            onChange={(e) => setStaffForm({ ...staffForm, departmentId: e.target.value })}
            options={departments.map((d) => ({ value: d._id, label: d.name }))}
            placeholder="All Departments"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setStaffModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Staff</Button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
};

export default DoctorsStaffManagement;
