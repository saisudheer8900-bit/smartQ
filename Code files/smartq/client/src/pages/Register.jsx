import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../services/api';
import Input from '../components/Input';
import Select from '../components/Select';
import Textarea from '../components/Textarea';
import Button from '../components/Button';
import Card from '../components/Card';
import { Activity, User, Building2, ArrowLeft } from 'lucide-react';

const Register = () => {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get('tab') === 'hospital' ? 'hospital' : 'patient');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [patientForm, setPatientForm] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    bloodGroup: '',
    password: '',
    confirmPassword: ''
  });

  const [hospitalForm, setHospitalForm] = useState({
    hospitalName: '',
    hospitalEmail: '',
    phone: '',
    address: '',
    city: '',
    state: '',
    type: 'Multi-Specialty Hospital',
    registrationNumber: '',
    operatingHours: '08:00 AM - 09:00 PM',
    description: '',
    adminName: '',
    adminEmail: '',
    password: '',
    confirmPassword: ''
  });
  const [logoFile, setLogoFile] = useState(null);

  const { register, registerHospital } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('tab') === 'hospital') {
      setTab('hospital');
    }
  }, [searchParams]);

  const handlePatientSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (patientForm.password !== patientForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (patientForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setIsSubmitting(true);
    const result = await register({
      name: patientForm.name,
      email: patientForm.email,
      phone: patientForm.phone,
      gender: patientForm.gender,
      bloodGroup: patientForm.bloodGroup,
      password: patientForm.password
    });
    setIsSubmitting(false);

    if (result.success) {
      navigate(getRoleHomePath(result.user.role));
    } else {
      setError(result.message);
    }
  };

  const handleHospitalSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (hospitalForm.password !== hospitalForm.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (hospitalForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    const fd = new FormData();
    Object.entries(hospitalForm).forEach(([k, v]) => {
      if (k !== 'confirmPassword') fd.append(k, v);
    });
    if (logoFile) fd.append('logo', logoFile);

    setIsSubmitting(true);
    const result = await registerHospital(fd);
    setIsSubmitting(false);

    if (result.success) {
      navigate('/hospital-admin/dashboard');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 flex flex-col justify-center">
      <div className={`w-full mx-auto ${tab === 'hospital' ? 'max-w-2xl' : 'max-w-md'}`}>
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
              <Activity size={20} className="text-teal-400" />
            </div>
            <span className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Smart<span className="text-teal-600">Q</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-navy-900">Create your SmartQ account</h1>
          <p className="text-sm text-slate-500 mt-1">
            Register as a patient or onboard your hospital facility
          </p>
        </div>

        {/* Account Type Switcher */}
        <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-xl border border-slate-200 mb-5">
          <button
            type="button"
            onClick={() => {
              setTab('patient');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-colors ${
              tab === 'patient'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <User size={15} /> Patient Account
          </button>
          <button
            type="button"
            onClick={() => {
              setTab('hospital');
              setError('');
            }}
            className={`flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-bold transition-colors ${
              tab === 'hospital'
                ? 'bg-navy-900 text-white'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Building2 size={15} /> Hospital Registration
          </button>
        </div>

        <Card>
          {error && (
            <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {tab === 'patient' ? (
            <form onSubmit={handlePatientSubmit} className="space-y-4">
              <Input
                label="Full Name"
                value={patientForm.name}
                onChange={(e) => setPatientForm({ ...patientForm, name: e.target.value })}
                placeholder="Rahul Verma"
                required
              />
              <Input
                label="Email Address"
                type="email"
                value={patientForm.email}
                onChange={(e) => setPatientForm({ ...patientForm, email: e.target.value })}
                placeholder="rahul@example.com"
                required
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Phone"
                  value={patientForm.phone}
                  onChange={(e) => setPatientForm({ ...patientForm, phone: e.target.value })}
                  placeholder="+91 98765..."
                />
                <Select
                  label="Gender"
                  value={patientForm.gender}
                  onChange={(e) => setPatientForm({ ...patientForm, gender: e.target.value })}
                  options={[
                    { value: 'Male', label: 'Male' },
                    { value: 'Female', label: 'Female' },
                    { value: 'Other', label: 'Other' }
                  ]}
                  placeholder="Gender"
                />
                <Input
                  label="Blood Group"
                  value={patientForm.bloodGroup}
                  onChange={(e) => setPatientForm({ ...patientForm, bloodGroup: e.target.value })}
                  placeholder="O+"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                  label="Password"
                  type="password"
                  value={patientForm.password}
                  onChange={(e) => setPatientForm({ ...patientForm, password: e.target.value })}
                  placeholder="Min 6 chars"
                  required
                />
                <Input
                  label="Confirm Password"
                  type="password"
                  value={patientForm.confirmPassword}
                  onChange={(e) =>
                    setPatientForm({ ...patientForm, confirmPassword: e.target.value })
                  }
                  placeholder="Repeat password"
                  required
                />
              </div>
              <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
                {isSubmitting ? 'Creating Account...' : 'Register as Patient'}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleHospitalSubmit} className="space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input
                  label="Hospital Name"
                  value={hospitalForm.hospitalName}
                  onChange={(e) =>
                    setHospitalForm({ ...hospitalForm, hospitalName: e.target.value })
                  }
                  placeholder="City Care Hospital"
                  required
                />
                <Input
                  label="Official Hospital Email"
                  type="email"
                  value={hospitalForm.hospitalEmail}
                  onChange={(e) =>
                    setHospitalForm({ ...hospitalForm, hospitalEmail: e.target.value })
                  }
                  placeholder="contact@citycare.com"
                  required
                />
                <Input
                  label="Phone Number"
                  value={hospitalForm.phone}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  required
                />
                <Select
                  label="Facility Type"
                  value={hospitalForm.type}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, type: e.target.value })}
                  options={[
                    { value: 'Multi-Specialty Hospital', label: 'Multi-Specialty Hospital' },
                    { value: 'Super-Specialty Hospital', label: 'Super-Specialty Hospital' },
                    { value: 'General Hospital', label: 'General Hospital' },
                    { value: 'Specialty Clinic', label: 'Specialty Clinic' }
                  ]}
                />
                <Input
                  label="Street Address"
                  value={hospitalForm.address}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, address: e.target.value })}
                  placeholder="105 Main Road"
                  required
                />
                <Input
                  label="City"
                  value={hospitalForm.city}
                  onChange={(e) => setHospitalForm({ ...hospitalForm, city: e.target.value })}
                  placeholder="Hyderabad"
                  required
                />
                <Input
                  label="Registration / License No."
                  value={hospitalForm.registrationNumber}
                  onChange={(e) =>
                    setHospitalForm({ ...hospitalForm, registrationNumber: e.target.value })
                  }
                  placeholder="REG-TG-2026-102"
                />
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Hospital Logo (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-teal-700 hover:file:bg-teal-100"
                  />
                </div>
              </div>

              <Textarea
                label="Facility Overview"
                rows={2}
                value={hospitalForm.description}
                onChange={(e) =>
                  setHospitalForm({ ...hospitalForm, description: e.target.value })
                }
                placeholder="Brief overview of departments and outpatient facilities..."
              />

              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-navy-700 mb-3">
                  Primary Hospital Administrator Account
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Input
                    label="Admin Full Name"
                    value={hospitalForm.adminName}
                    onChange={(e) =>
                      setHospitalForm({ ...hospitalForm, adminName: e.target.value })
                    }
                    placeholder="Dr. Rahul Sharma"
                    required
                  />
                  <Input
                    label="Admin Login Email"
                    type="email"
                    value={hospitalForm.adminEmail}
                    onChange={(e) =>
                      setHospitalForm({ ...hospitalForm, adminEmail: e.target.value })
                    }
                    placeholder="admin@citycare.com"
                    required
                  />
                  <Input
                    label="Password"
                    type="password"
                    value={hospitalForm.password}
                    onChange={(e) =>
                      setHospitalForm({ ...hospitalForm, password: e.target.value })
                    }
                    placeholder="Min 6 characters"
                    required
                  />
                  <Input
                    label="Confirm Password"
                    type="password"
                    value={hospitalForm.confirmPassword}
                    onChange={(e) =>
                      setHospitalForm({ ...hospitalForm, confirmPassword: e.target.value })
                    }
                    placeholder="Confirm password"
                    required
                  />
                </div>
              </div>

              <Button type="submit" variant="navy" className="w-full py-2.5" disabled={isSubmitting}>
                {isSubmitting ? 'Submitting Application...' : 'Submit Hospital Registration'}
              </Button>
            </form>
          )}
        </Card>

        <div className="flex items-center justify-between text-xs text-slate-500 mt-5 px-1">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-navy-900 font-medium">
            <ArrowLeft size={13} /> Back to Home
          </Link>
          <span>
            Already registered?{' '}
            <Link to="/login" className="font-bold text-teal-600 hover:underline">
              Sign in
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Register;
