import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Building2,
  CalendarCheck,
  Clock,
  QrCode,
  Users,
  Stethoscope,
  BarChart3,
  Settings,
  ShieldCheck,
  Activity,
  User,
  ClipboardList
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const roleNavConfig = {
  patient: [
    { name: 'Dashboard', path: '/patient/dashboard', icon: LayoutDashboard },
    { name: 'Find Hospitals', path: '/patient/hospitals', icon: Building2 },
    { name: 'My Appointments', path: '/patient/appointments', icon: CalendarCheck },
    { name: 'Live Queue & QR', path: '/patient/queue', icon: Clock },
    { name: 'My Profile', path: '/profile', icon: User },
  ],
  staff: [
    { name: 'Queue Desk', path: '/staff/dashboard', icon: Clock },
    { name: 'Appointments', path: '/staff/appointments', icon: CalendarCheck },
    { name: 'QR Check-In', path: '/staff/checkin', icon: QrCode },
    { name: 'My Profile', path: '/profile', icon: User },
  ],
  hospital_admin: [
    { name: 'Overview', path: '/hospital-admin/dashboard', icon: LayoutDashboard },
    { name: 'Departments & Services', path: '/hospital-admin/departments', icon: ClipboardList },
    { name: 'Doctors & Staff', path: '/hospital-admin/team', icon: Stethoscope },
    { name: 'Appointments & Queues', path: '/hospital-admin/operations', icon: Clock },
    { name: 'Daily Reports', path: '/hospital-admin/reports', icon: BarChart3 },
    { name: 'Hospital Profile', path: '/hospital-admin/settings', icon: Settings },
    { name: 'My Account', path: '/profile', icon: User },
  ],
  super_admin: [
    { name: 'Platform Overview', path: '/super-admin/dashboard', icon: LayoutDashboard },
    { name: 'Hospitals', path: '/super-admin/hospitals', icon: Building2 },
    { name: 'Users Directory', path: '/super-admin/users', icon: Users },
    { name: 'Activity Monitor', path: '/super-admin/activity', icon: Activity },
    { name: 'My Account', path: '/profile', icon: User },
  ],
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const links = roleNavConfig[user?.role] || [];

  return (
    <aside
      className={`fixed md:sticky top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-white border-r border-slate-200 transition-transform duration-200 z-30 md:translate-x-0 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="p-4 flex flex-col h-full justify-between overflow-y-auto">
        <div className="space-y-6">
          {user?.hospitalId?.name && (
            <div className="bg-navy-50 border border-navy-100 rounded-xl p-3">
              <p className="text-[10px] font-bold uppercase tracking-wider text-navy-600">
                Active Facility
              </p>
              <p className="text-xs font-bold text-navy-900 mt-0.5 truncate">
                {user.hospitalId.name}
              </p>
              <span
                className={`inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                  user.hospitalId.status === 'approved'
                    ? 'bg-emerald-100 text-emerald-700'
                    : user.hospitalId.status === 'pending'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {user.hospitalId.status?.toUpperCase()}
              </span>
            </div>
          )}

          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 block mb-2.5">
              Navigation
            </span>
            <nav className="space-y-1">
              {links.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.path}
                    to={link.path}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                        isActive
                          ? 'bg-teal-50 text-teal-700 font-semibold border border-teal-100'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-navy-900'
                      }`
                    }
                  >
                    <Icon size={18} />
                    <span>{link.name}</span>
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 px-2">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <ShieldCheck size={15} className="text-teal-600 shrink-0" />
            <div>
              <p className="font-semibold text-navy-900">SmartQ Platform</p>
              <p className="text-[11px] text-slate-400">Real-Time Queue Engine</p>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
