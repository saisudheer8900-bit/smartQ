import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { getRoleHomePath, formatAssetUrl } from '../services/api';
import {
  LogOut,
  User as UserIcon,
  Menu,
  Bell,
  Activity,
  CheckCheck,
  Wifi
} from 'lucide-react';
import Button from './Button';

const roleLabelMap = {
  patient: 'Patient Portal',
  staff: 'Hospital Staff',
  hospital_admin: 'Hospital Admin',
  super_admin: 'Super Admin'
};

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { connected, notifications, unreadCount, markAllRead } = useSocket();
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-40 px-4 sm:px-6 h-16 flex items-center justify-between">
      <div className="flex items-center gap-3">
        {user && (
          <button
            onClick={onToggleSidebar}
            className="md:hidden text-slate-500 hover:text-navy-900 p-1.5 rounded-lg hover:bg-slate-100 transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu size={20} />
          </button>
        )}

        <Link
          to={user ? getRoleHomePath(user.role) : '/'}
          className="flex items-center gap-2.5"
        >
          <div className="w-9 h-9 rounded-xl bg-navy-900 text-white flex items-center justify-center shadow-xs">
            <Activity size={19} className="text-teal-400" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold text-navy-900 tracking-tight">
              Smart<span className="text-teal-600">Q</span>
            </span>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider hidden sm:block">
              Healthcare Queue SaaS
            </span>
          </div>
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        {user ? (
          <>
            <div
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600"
              title={connected ? 'Real-time Socket.IO connected' : 'Connecting real-time updates...'}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  connected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              />
              <Wifi size={12} className={connected ? 'text-teal-600' : 'text-slate-400'} />
              <span>{connected ? 'Live' : 'Syncing'}</span>
            </div>

            {/* Notifications Bell */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100 transition-colors"
                aria-label="Notifications"
              >
                <Bell size={19} />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-teal-600 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl border border-slate-200 shadow-xl overflow-hidden z-50">
                  <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
                    <div>
                      <h4 className="text-sm font-bold text-navy-900">Notifications</h4>
                      <p className="text-[11px] text-slate-500">Real-time queue & appointment updates</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-xs font-semibold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                      >
                        <CheckCheck size={14} />
                        Mark read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                    {notifications.length > 0 ? (
                      notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`px-4 py-3 transition-colors ${
                            !n.isRead ? 'bg-teal-50/40' : 'bg-white'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs font-bold text-navy-900">{n.title}</p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-teal-500 shrink-0 mt-1" />
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">{n.message}</p>
                          <p className="text-[10px] text-slate-400 mt-1.5">
                            {new Date(n.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="p-6 text-center text-xs text-slate-500">
                        No notifications yet. Live queue alerts will appear here.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/profile"
              className="flex items-center gap-2.5 pl-2 border-l border-slate-200 hover:opacity-85 transition-opacity"
            >
              {user.avatar ? (
                <img
                  src={formatAssetUrl(user.avatar)}
                  alt={user.name}
                  className="h-8 w-8 rounded-full object-cover border border-slate-200"
                />
              ) : (
                <div className="h-8 w-8 rounded-full bg-navy-800 text-white flex items-center justify-center text-xs font-bold">
                  {user.name?.[0]?.toUpperCase() || <UserIcon size={15} />}
                </div>
              )}
              <div className="hidden md:flex flex-col leading-tight">
                <span className="text-xs font-bold text-navy-900">{user.name}</span>
                <span className="text-[11px] font-medium text-teal-600">
                  {roleLabelMap[user.role] || user.role}
                </span>
              </div>
            </Link>

            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-slate-600"
            >
              <LogOut size={14} />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </>
        ) : (
          <div className="flex items-center gap-2.5">
            <Link to="/login">
              <Button variant="outline" size="sm">Sign In</Button>
            </Link>
            <Link to="/register">
              <Button variant="primary" size="sm">Get Started</Button>
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
