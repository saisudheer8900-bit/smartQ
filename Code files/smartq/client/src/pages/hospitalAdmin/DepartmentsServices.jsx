import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Button from '../../components/Button';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Modal from '../../components/Modal';
import Badge from '../../components/Badge';
import Table from '../../components/Table';
import ConfirmDialog from '../../components/ConfirmDialog';
import Loader from '../../components/Loader';
import { Plus, Trash2, Edit3 } from 'lucide-react';

const DepartmentsServices = () => {
  const { addToast } = useSocket();
  const [departments, setDepartments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deptModal, setDeptModal] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [deptForm, setDeptForm] = useState({
    name: '',
    code: '',
    floor: 'Ground Floor',
    avgWaitMinutes: 15,
    description: ''
  });

  const [serviceModal, setServiceModal] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState({
    name: '',
    departmentId: '',
    fee: 500,
    durationMinutes: 20,
    description: ''
  });

  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadAll = useCallback(async () => {
    try {
      const [dRes, sRes] = await Promise.all([
        api.get('/hospitals/admin/departments'),
        api.get('/hospitals/admin/services')
      ]);
      setDepartments(dRes.data.data || []);
      setServices(sRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleSaveDept = async (e) => {
    e.preventDefault();
    try {
      if (editingDept) {
        await api.put(`/hospitals/admin/departments/${editingDept._id}`, deptForm);
        addToast('Updated', 'Department updated successfully', 'success');
      } else {
        await api.post('/hospitals/admin/departments', deptForm);
        addToast('Added', 'Department created successfully', 'success');
      }
      setDeptModal(false);
      setEditingDept(null);
      loadAll();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to save department', 'danger');
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    try {
      if (editingService) {
        await api.put(`/hospitals/admin/services/${editingService._id}`, serviceForm);
        addToast('Updated', 'Service updated successfully', 'success');
      } else {
        await api.post('/hospitals/admin/services', serviceForm);
        addToast('Added', 'Service created successfully', 'success');
      }
      setServiceModal(false);
      setEditingService(null);
      loadAll();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to save service', 'danger');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === 'dept') {
        await api.delete(`/hospitals/admin/departments/${deleteTarget.id}`);
      } else {
        await api.delete(`/hospitals/admin/services/${deleteTarget.id}`);
      }
      addToast('Deleted', 'Record removed successfully', 'info');
      setDeleteTarget(null);
      loadAll();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Delete failed', 'danger');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Departments & Clinical Services
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Configure hospital departments, queue token prefixes, and medical services.
            </p>
          </div>
          <div className="flex gap-2.5">
            <Button
              variant="outline"
              onClick={() => {
                setEditingService(null);
                setServiceForm({
                  name: '',
                  departmentId: departments[0]?._id || '',
                  fee: 500,
                  durationMinutes: 20,
                  description: ''
                });
                setServiceModal(true);
              }}
            >
              <Plus size={15} /> Add Service
            </Button>
            <Button
              onClick={() => {
                setEditingDept(null);
                setDeptForm({
                  name: '',
                  code: '',
                  floor: 'Ground Floor',
                  avgWaitMinutes: 15,
                  description: ''
                });
                setDeptModal(true);
              }}
            >
              <Plus size={15} /> Add Department
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading departments & services..." />
          </div>
        ) : (
          <div className="space-y-6">
            <Card title="Hospital Departments" subtitle="Queue prefixes and consultation timings" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Department', 'Code', 'Location / Floor', 'Avg Wait', 'Status', 'Actions']}
                data={departments}
                emptyMessage="No departments added yet."
                renderRow={(d) => (
                  <tr key={d._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-navy-900">{d.name}</p>
                      <p className="text-xs text-slate-500 line-clamp-1">{d.description}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant="navy">{d.code}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{d.floor}</td>
                    <td className="px-5 py-3.5 text-xs font-semibold text-teal-700">
                      {d.avgWaitMinutes} mins
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge variant={d.queuePaused ? 'warning' : 'success'}>
                        {d.queuePaused ? 'Queue Paused' : 'Active'}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setEditingDept(d);
                            setDeptForm({
                              name: d.name,
                              code: d.code,
                              floor: d.floor,
                              avgWaitMinutes: d.avgWaitMinutes,
                              description: d.description
                            });
                            setDeptModal(true);
                          }}
                        >
                          <Edit3 size={13} /> Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => setDeleteTarget({ type: 'dept', id: d._id })}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                )}
              />
            </Card>

            <Card title="Clinical & Diagnostic Services" subtitle="Bookable services and pricing" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Service Name', 'Department', 'Duration', 'Fee', 'Actions']}
                data={services}
                emptyMessage="No services configured yet."
                renderRow={(s) => (
                  <tr key={s._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="text-sm font-bold text-navy-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.description}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      {s.departmentId?.name || 'General'}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">{s.durationMinutes} mins</td>
                    <td className="px-5 py-3.5 text-xs font-bold text-navy-900">₹{s.fee}</td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="outline"
                          onClick={() => {
                            setEditingService(s);
                            setServiceForm({
                              name: s.name,
                              departmentId: s.departmentId?._id || '',
                              fee: s.fee,
                              durationMinutes: s.durationMinutes,
                              description: s.description
                            });
                            setServiceModal(true);
                          }}
                        >
                          <Edit3 size={13} /> Edit
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => setDeleteTarget({ type: 'service', id: s._id })}
                        >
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

      {/* Department Modal */}
      <Modal
        isOpen={deptModal}
        onClose={() => setDeptModal(false)}
        title={editingDept ? 'Edit Department' : 'Add New Department'}
        size="md"
      >
        <form onSubmit={handleSaveDept} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Department Name"
              value={deptForm.name}
              onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })}
              placeholder="Cardiology"
              required
            />
            <Input
              label="Token Prefix Code"
              value={deptForm.code}
              onChange={(e) => setDeptForm({ ...deptForm, code: e.target.value.toUpperCase() })}
              placeholder="CARD"
            />
            <Input
              label="Floor / Wing"
              value={deptForm.floor}
              onChange={(e) => setDeptForm({ ...deptForm, floor: e.target.value })}
              placeholder="2nd Floor, Wing A"
            />
            <Input
              label="Avg Wait / Patient (mins)"
              type="number"
              min="5"
              value={deptForm.avgWaitMinutes}
              onChange={(e) => setDeptForm({ ...deptForm, avgWaitMinutes: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            value={deptForm.description}
            onChange={(e) => setDeptForm({ ...deptForm, description: e.target.value })}
            placeholder="Department scope and outpatient facilities..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setDeptModal(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingDept ? 'Save Changes' : 'Create Department'}</Button>
          </div>
        </form>
      </Modal>

      {/* Service Modal */}
      <Modal
        isOpen={serviceModal}
        onClose={() => setServiceModal(false)}
        title={editingService ? 'Edit Service' : 'Add Clinical Service'}
        size="md"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <Input
            label="Service Name"
            value={serviceForm.name}
            onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
            placeholder="Cardiac ECG & Screening"
            required
          />
          <Select
            label="Department"
            value={serviceForm.departmentId}
            onChange={(e) => setServiceForm({ ...serviceForm, departmentId: e.target.value })}
            options={departments.map((d) => ({ value: d._id, label: d.name }))}
            placeholder="General Hospital Service"
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Fee (₹)"
              type="number"
              min="0"
              value={serviceForm.fee}
              onChange={(e) => setServiceForm({ ...serviceForm, fee: e.target.value })}
            />
            <Input
              label="Duration (mins)"
              type="number"
              min="5"
              value={serviceForm.durationMinutes}
              onChange={(e) => setServiceForm({ ...serviceForm, durationMinutes: e.target.value })}
            />
          </div>
          <Textarea
            label="Description"
            value={serviceForm.description}
            onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
            placeholder="Service details..."
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setServiceModal(false)}>
              Cancel
            </Button>
            <Button type="submit">{editingService ? 'Save Changes' : 'Add Service'}</Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Confirm Removal"
        message="Are you sure you want to remove this record?"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </DashboardLayout>
  );
};

export default DepartmentsServices;
