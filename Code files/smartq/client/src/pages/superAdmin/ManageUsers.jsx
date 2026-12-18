import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import SearchBar from '../../components/SearchBar';
import Select from '../../components/Select';
import Table from '../../components/Table';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';

const ManageUsers = () => {
  const { addToast } = useSocket();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [loading, setLoading] = useState(true);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/super-admin/users', { params: { search, role } });
      setUsers(res.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [search, role]);

  useEffect(() => {
    const t = setTimeout(loadUsers, 200);
    return () => clearTimeout(t);
  }, [loadUsers]);

  const handleToggleUser = async (id) => {
    try {
      const res = await api.patch(`/super-admin/users/${id}/toggle`);
      addToast('User Updated', res.data.message, 'info');
      loadUsers();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to update user', 'danger');
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Platform Users Directory
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Inspect patients, hospital staff, hospital admins, and manage account access.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by user name or email..."
            className="flex-1"
          />
          <Select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            options={[
              { value: 'patient', label: 'Patients' },
              { value: 'staff', label: 'Hospital Staff' },
              { value: 'hospital_admin', label: 'Hospital Admins' },
              { value: 'super_admin', label: 'Super Admins' }
            ]}
            placeholder="All Roles"
            className="sm:w-52"
          />
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Loading users..." />
          </div>
        ) : (
          <Table
            headers={['User', 'Role', 'Hospital', 'Status', 'Action']}
            data={users}
            emptyMessage="No users match your filter."
            renderRow={(u) => (
              <tr key={u._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5">
                  <p className="text-sm font-bold text-navy-900">{u.name}</p>
                  <p className="text-xs text-slate-500">{u.email}</p>
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={u.role === 'super_admin' ? 'navy' : 'primary'}>
                    {u.role.replace('_', ' ').toUpperCase()}
                  </Badge>
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">
                  {u.hospitalId?.name || '—'}
                </td>
                <td className="px-5 py-3.5">
                  <Badge variant={u.isActive ? 'success' : 'danger'}>
                    {u.isActive ? 'Active' : 'Deactivated'}
                  </Badge>
                </td>
                <td className="px-5 py-3.5">
                  {u.role !== 'super_admin' && (
                    <Button
                      size="xs"
                      variant={u.isActive ? 'outline' : 'primary'}
                      onClick={() => handleToggleUser(u._id)}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                  )}
                </td>
              </tr>
            )}
          />
        )}
      </div>
    </DashboardLayout>
  );
};

export default ManageUsers;
