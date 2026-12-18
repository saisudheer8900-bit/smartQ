import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../services/api';
import Input from '../components/Input';
import Button from '../components/Button';
import Card from '../components/Card';
import { Activity, ArrowLeft, ShieldCheck } from 'lucide-react';

const demoAccounts = [
  { role: 'Patient', email: 'patient@smartq.com', password: 'Password@123' },
  { role: 'Hospital Staff', email: 'staff@sunrise.com', password: 'Password@123' },
  { role: 'Hospital Admin', email: 'admin@sunrise.com', password: 'Password@123' },
  { role: 'Super Admin', email: 'superadmin@smartq.com', password: 'Password@123' }
];

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setError('Please enter both email and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(formData.email, formData.password);
    setIsSubmitting(false);

    if (result.success) {
      navigate(getRoleHomePath(result.user.role));
    } else {
      setError(result.message || 'Invalid email or password.');
    }
  };

  const fillDemo = (acc) => {
    setFormData({ email: acc.email, password: acc.password });
    setError('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4">
      <div className="w-full max-w-md mx-auto">
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-sm">
              <Activity size={20} className="text-teal-400" />
            </div>
            <span className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Smart<span className="text-teal-600">Q</span>
            </span>
          </Link>
          <h1 className="text-2xl font-extrabold text-navy-900">Sign in to your portal</h1>
          <p className="text-sm text-slate-500 mt-1">
            Access Patient, Hospital Staff, Hospital Admin, or Super Admin dashboards
          </p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="name@hospital.com"
              required
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              required
            />

            <Button type="submit" className="w-full py-2.5" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-900 mb-2.5">
              <ShieldCheck size={14} className="text-teal-600" />
              <span>Quick Demo Accounts (click to fill)</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {demoAccounts.map((acc) => (
                <button
                  key={acc.role}
                  type="button"
                  onClick={() => fillDemo(acc)}
                  className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-teal-400 hover:bg-teal-50/40 transition-colors"
                >
                  <p className="text-xs font-bold text-navy-900">{acc.role}</p>
                  <p className="text-[11px] text-slate-500 truncate">{acc.email}</p>
                </button>
              ))}
            </div>
          </div>
        </Card>

        <div className="flex items-center justify-between text-xs text-slate-500 mt-5 px-1">
          <Link to="/" className="inline-flex items-center gap-1 hover:text-navy-900 font-medium">
            <ArrowLeft size={13} /> Back to Home
          </Link>
          <span>
            New here?{' '}
            <Link to="/register" className="font-bold text-teal-600 hover:underline">
              Create account
            </Link>
          </span>
        </div>
      </div>
    </div>
  );
};

export default Login;
