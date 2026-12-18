import React, { useEffect, useState } from 'react';
import api, { formatAssetUrl } from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Textarea from '../../components/Textarea';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { Building2, Upload, Save } from 'lucide-react';

const HospitalSettings = () => {
  const { addToast } = useSocket();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoFile, setLogoFile] = useState(null);
  const [currentLogo, setCurrentLogo] = useState('');

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    type: 'Multi-Specialty Hospital',
    operatingHours: '08:00 AM - 09:00 PM',
    avgConsultationMinutes: 15,
    description: '',
    isOpen: true
  });

  useEffect(() => {
    api
      .get('/hospitals/admin/dashboard')
      .then((res) => {
        const h = res.data.data?.hospital;
        if (h) {
          setForm({
            name: h.name || '',
            phone: h.phone || '',
            address: h.address || '',
            city: h.city || '',
            state: h.state || '',
            type: h.type || 'Multi-Specialty Hospital',
            operatingHours: h.operatingHours || '08:00 AM - 09:00 PM',
            avgConsultationMinutes: h.avgConsultationMinutes || 15,
            description: h.description || '',
            isOpen: h.isOpen !== false
          });
          setCurrentLogo(h.logo || '');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (logoFile) fd.append('logo', logoFile);

      const res = await api.put('/hospitals/admin/profile', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setCurrentLogo(res.data.data.logo || currentLogo);
      setLogoFile(null);
      addToast('Hospital Profile Updated', 'Hospital settings saved successfully.', 'success');
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Unable to update hospital profile', 'danger');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-12">
          <Loader text="Loading hospital profile..." />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Hospital Profile & Settings
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Update public hospital details, operating hours, consultation timing, and facility logo.
          </p>
        </div>

        <Card>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              {currentLogo ? (
                <img
                  src={formatAssetUrl(currentLogo)}
                  alt={form.name}
                  className="w-16 h-16 rounded-2xl object-cover border border-slate-200"
                />
              ) : (
                <div className="w-16 h-16 rounded-2xl bg-navy-900 text-white flex items-center justify-center">
                  <Building2 size={26} className="text-teal-400" />
                </div>
              )}
              <div>
                <h3 className="text-lg font-bold text-navy-900">{form.name}</h3>
                <p className="text-xs text-slate-500">{form.city} · {form.type}</p>
              </div>
            </div>

            <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
              <Upload size={14} className="text-teal-600" />
              <span>{logoFile ? logoFile.name : 'Upload Hospital Logo'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <form onSubmit={handleSubmit} className="pt-6 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input
                label="Hospital Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <Input
                label="Phone Number"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                required
              />
              <Input
                label="Street Address"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                required
              />
              <Input
                label="City"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                required
              />
              <Input
                label="State"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
              />
              <Select
                label="Facility Type"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                options={[
                  { value: 'Multi-Specialty Hospital', label: 'Multi-Specialty Hospital' },
                  { value: 'Super-Specialty Hospital', label: 'Super-Specialty Hospital' },
                  { value: 'General Hospital', label: 'General Hospital' },
                  { value: 'Specialty Clinic', label: 'Specialty Clinic' }
                ]}
              />
              <Input
                label="Operating Hours"
                value={form.operatingHours}
                onChange={(e) => setForm({ ...form, operatingHours: e.target.value })}
              />
              <Input
                label="Default Consultation (mins)"
                type="number"
                value={form.avgConsultationMinutes}
                onChange={(e) => setForm({ ...form, avgConsultationMinutes: e.target.value })}
              />
            </div>

            <Textarea
              label="Facility Description"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />

            <div className="flex justify-end pt-2">
              <Button type="submit" disabled={saving}>
                <Save size={15} />
                {saving ? 'Saving...' : 'Save Hospital Profile'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default HospitalSettings;
