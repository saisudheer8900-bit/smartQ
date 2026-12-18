import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import api, { formatAssetUrl } from '../services/api';
import DashboardLayout from '../layouts/DashboardLayout';
import Card from '../components/Card';
import Input from '../components/Input';
import Select from '../components/Select';
import Button from '../components/Button';
import Badge from '../components/Badge';
import { Upload, Save } from 'lucide-react';

const Profile = () => {
  const { user, refreshProfile } = useAuth();
  const { addToast } = useSocket();
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || '',
    bloodGroup: user?.bloodGroup || '',
    address: user?.address || '',
    emergencyContact: user?.emergencyContact || '',
    password: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'password' && !v) return;
        fd.append(k, v);
      });
      if (avatarFile) {
        fd.append('avatar', avatarFile);
      }
      await api.put('/auth/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      await refreshProfile();
      setForm((prev) => ({ ...prev, password: '' }));
      setAvatarFile(null);
      addToast('Profile Updated', 'Your personal details have been saved.', 'success');
    } catch (err) {
      addToast(
        'Update Failed',
        err.response?.data?.message || 'Unable to update profile',
        'danger'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">My Profile</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage your personal contact information and health profile.
          </p>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              {user?.avatar ? (
                <img
                  src={formatAssetUrl(user.avatar)}
                  alt={user.name}
                  className="h-16 w-16 rounded-2xl object-cover border border-slate-200"
                />
              ) : (
                <div className="h-16 w-16 rounded-2xl bg-navy-900 text-white flex items-center justify-center text-xl font-bold">
                  {user?.name?.[0]?.toUpperCase() || 'U'}
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-navy-900">{user?.name}</h3>
                <p className="text-xs text-slate-500">{user?.email}</p>
                <div className="mt-1.5">
                  <Badge variant="primary">{user?.role?.replace('_', ' ').toUpperCase()}</Badge>
                </div>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              <Upload size={14} className="text-teal-600" />
              <span>{avatarFile ? avatarFile.name : 'Upload Photo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <form onSubmit={handleSubmit} className="pt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
              />
              <Input
                label="Date of Birth"
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
              />
              <Select
                label="Gender"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value })}
                options={[
                  { value: 'Male', label: 'Male' },
                  { value: 'Female', label: 'Female' },
                  { value: 'Other', label: 'Other' }
                ]}
              />
              <Input
                label="Blood Group"
                value={form.bloodGroup}
                onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                placeholder="O+, A+, B-..."
              />
              <Input
                label="Emergency Contact"
                value={form.emergencyContact}
                onChange={(e) => setForm({ ...form, emergencyContact: e.target.value })}
                placeholder="+91 99000 11223"
              />
            </div>

            <Input
              label="Address"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Residential address"
            />

            <Input
              label="New Password (leave blank to keep current)"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />

            <div className="pt-2 flex justify-end">
              <Button type="submit" disabled={saving}>
                <Save size={15} />
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Profile;
