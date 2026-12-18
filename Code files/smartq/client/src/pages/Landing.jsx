import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../services/api';
import Navbar from '../components/Navbar';
import Button from '../components/Button';
import Badge from '../components/Badge';
import {
  Activity,
  Building2,
  Clock,
  QrCode,
  CalendarCheck,
  ShieldCheck,
  Search,
  MapPin,
  ArrowRight,
  Users
} from 'lucide-react';

const Landing = () => {
  const { user } = useAuth();
  const [hospitals, setHospitals] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    api
      .get('/hospitals')
      .then((res) => setHospitals(res.data.data || []))
      .catch(() => {});
  }, []);

  const filteredHospitals = hospitals.filter(
    (h) =>
      h.name.toLowerCase().includes(search.toLowerCase()) ||
      h.city.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-teal-500" />
              Real-Time Hospital Queue & Appointment Platform
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-navy-900 tracking-tight leading-[1.12]">
              Eliminate Hospital Waiting Rooms with{' '}
              <span className="text-teal-600">Smart Digital Queues</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              SmartQ connects patients, reception staff, and hospital administrators in real time.
              Book appointments, generate digital tokens, check in via QR code, and arrive right when your turn approaches.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              {user ? (
                <Link to={getRoleHomePath(user.role)}>
                  <Button size="lg" variant="primary">
                    Open My Dashboard <ArrowRight size={17} />
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/register">
                    <Button size="lg" variant="primary">
                      Book Appointment / Join Queue <ArrowRight size={17} />
                    </Button>
                  </Link>
                  <Link to="/register?tab=hospital">
                    <Button size="lg" variant="outline">
                      Register Your Hospital
                    </Button>
                  </Link>
                </>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100 max-w-lg">
              <div>
                <p className="text-xl font-extrabold text-navy-900">Real-Time</p>
                <p className="text-xs text-slate-500">Socket.IO Live Sync</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-navy-900">QR Pass</p>
                <p className="text-xs text-slate-500">Instant Check-In</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-navy-900">4 Portals</p>
                <p className="text-xs text-slate-500">Role-Based Access</p>
              </div>
            </div>
          </div>

          {/* Live Queue Preview Widget */}
          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Live Queue Monitor
                  </p>
                  <h3 className="text-base font-bold text-navy-900 mt-0.5">
                    Sunrise Medical Center · Cardiology
                  </h3>
                </div>
                <Badge variant="success">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Live
                </Badge>
              </div>

              <div className="bg-navy-900 text-white rounded-xl p-5 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                    Now Serving
                  </p>
                  <p className="text-4xl font-extrabold tracking-tight mt-1">CARD-002</p>
                  <p className="text-xs text-slate-300 mt-1">Dr. Aarav Kulkarni · Room 204</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-300">Next Token</p>
                  <p className="text-lg font-bold text-teal-300">CARD-003</p>
                  <p className="text-[11px] text-slate-400 mt-1">Est. wait ~15 mins</p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="text-lg font-extrabold text-navy-900">1</p>
                  <p className="text-[11px] text-slate-500">Waiting Ahead</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="text-lg font-extrabold text-teal-600">15m</p>
                  <p className="text-[11px] text-slate-500">Avg Consultation</p>
                </div>
                <div className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                  <p className="text-lg font-extrabold text-emerald-600">QR</p>
                  <p className="text-[11px] text-slate-500">Express Check-In</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 w-full">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: CalendarCheck,
              title: 'Smart Appointments',
              desc: 'Search verified hospitals, select departments and doctors, and book time slots.'
            },
            {
              icon: Clock,
              title: 'Live Queue Tracking',
              desc: 'Track your digital token position and estimated waiting time in real time.'
            },
            {
              icon: QrCode,
              title: 'QR Code Check-In',
              desc: 'Scan or enter your appointment pass code at the desk for instant queue entry.'
            },
            {
              icon: ShieldCheck,
              title: 'Hospital Operations',
              desc: 'Dedicated dashboards for staff call-next workflows, hospital admins, and super admin.'
            }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-card"
              >
                <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center mb-3.5 border border-teal-100">
                  <Icon size={20} />
                </div>
                <h3 className="text-sm font-bold text-navy-900">{item.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Approved Hospitals Directory Preview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full flex-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-extrabold text-navy-900">Verified Partner Hospitals</h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Browse hospitals with active digital queues and book appointments online.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search hospital or city..."
              className="w-full bg-white border border-slate-300 rounded-lg pl-10 pr-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredHospitals.map((hospital) => (
            <div
              key={hospital._id}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-card hover:shadow-card-hover transition-shadow flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-navy-50 text-navy-700 flex items-center justify-center shrink-0">
                    <Building2 size={20} />
                  </div>
                  <Badge variant="primary">{hospital.type}</Badge>
                </div>

                <h3 className="text-base font-bold text-navy-900 mt-3.5">{hospital.name}</h3>
                <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                  <MapPin size={13} className="text-teal-600 shrink-0" />
                  {hospital.address}, {hospital.city}
                </p>

                <div className="flex flex-wrap gap-1.5 mt-4">
                  {(hospital.departments || []).slice(0, 4).map((d) => (
                    <span
                      key={d._id}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-[11px] font-medium"
                    >
                      {d.name}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-3 text-xs text-slate-500">
                  <span className="flex items-center gap-1">
                    <Users size={13} className="text-navy-600" />
                    {hospital.doctorCount} Doctors
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock size={13} className="text-teal-600" />
                    {hospital.waitingCount} Waiting
                  </span>
                </div>
                <Link
                  to={user ? `/patient/hospitals/${hospital._id}` : '/login'}
                  className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center gap-1"
                >
                  Book / Queue <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <footer className="bg-white border-t border-slate-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 font-semibold text-navy-900">
            <Activity size={15} className="text-teal-600" />
            <span>SmartQ Healthcare Queue & Appointment System</span>
          </div>
          <span>Real-Time Outpatient Operations Platform</span>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
