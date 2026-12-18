import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { BarTrendChart, HorizontalMetricList } from '../../components/SimpleChart';
import {
  Building2,
  Clock,
  Users,
  CalendarCheck,
  ArrowRight,
  CheckCircle2,
  XCircle
} from 'lucide-react';

const SuperAdminDashboard = () => {
  const { socket, addToast } = useSocket();
  const [overview, setOverview] = useState(null);
  const [pendingHospitals, setPendingHospitals] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [ovRes, hospRes] = await Promise.all([
        api.get('/super-admin/overview'),
        api.get('/super-admin/hospitals', { params: { status: 'pending' } })
      ]);
      setOverview(ovRes.data.data);
      setPendingHospitals(hospRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!socket) return;
    const onActivity = () => loadData();
    socket.on('platform_activity', onActivity);
    return () => {
      socket.off('platform_activity', onActivity);
    };
  }, [socket, loadData]);

  const handleQuickDecision = async (hospitalId, status) => {
    try {
      await api.patch(`/super-admin/hospitals/${hospitalId}/status`, { status });
      addToast('Updated', `Hospital ${status} successfully`, 'success');
      loadData();
    } catch (err) {
      addToast('Error', err.response?.data?.message || 'Action failed', 'danger');
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-16">
          <Loader size="lg" text="Loading platform analytics..." />
        </div>
      </DashboardLayout>
    );
  }

  const s = overview?.stats || {};
  const weeklyTrend = overview?.weeklyTrend || [];
  const recentLogs = overview?.recentLogs || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Platform Overview
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Monitor registered hospitals, platform users, daily queue volume, and governance activity.
            </p>
          </div>
          <Link to="/super-admin/hospitals">
            <Button variant="primary">
              Manage Hospitals <ArrowRight size={15} />
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Hospitals"
            value={s.totalHospitals || 0}
            subtitle={`${s.approvedHospitals || 0} approved · ${s.rejectedHospitals || 0} rejected`}
            icon={Building2}
            accent="navy"
          />
          <StatCard
            title="Pending Approvals"
            value={s.pendingHospitals || 0}
            subtitle="Awaiting platform review"
            icon={Clock}
            accent="amber"
          />
          <StatCard
            title="Total Users"
            value={s.totalUsers || 0}
            subtitle={`${s.totalPatients || 0} patients · ${s.totalStaff || 0} staff/admins`}
            icon={Users}
            accent="teal"
          />
          <StatCard
            title="Platform Appointments"
            value={s.totalAppointments || 0}
            subtitle={`${s.todayTokens || 0} queue tokens today`}
            icon={CalendarCheck}
            accent="emerald"
          />
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <Card
              title="7-Day Platform Activity"
              subtitle="Appointments scheduled vs digital tokens issued across all hospitals"
            >
              <BarTrendChart
                data={weeklyTrend}
                primaryKey="appointments"
                secondaryKey="tokens"
                primaryLabel="Appointments"
                secondaryLabel="Queue Tokens"
              />
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card
              title="Platform Distribution"
              subtitle="Hospital approvals & user breakdown"
            >
              <HorizontalMetricList
                items={[
                  {
                    label: 'Approved Hospitals',
                    value: s.approvedHospitals || 0,
                    color: 'bg-emerald-500'
                  },
                  {
                    label: 'Pending Hospital Reviews',
                    value: s.pendingHospitals || 0,
                    color: 'bg-amber-500'
                  },
                  {
                    label: 'Rejected Applications',
                    value: s.rejectedHospitals || 0,
                    color: 'bg-rose-500'
                  },
                  {
                    label: 'Registered Patients',
                    value: s.totalPatients || 0,
                    color: 'bg-teal-600'
                  }
                ]}
              />
            </Card>
          </div>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <Card
              title="Pending Hospital Registrations"
              subtitle="Approve or reject onboarding applications"
              action={
                <Link
                  to="/super-admin/hospitals"
                  className="text-xs font-bold text-teal-600 hover:underline"
                >
                  View All
                </Link>
              }
            >
              {pendingHospitals.length > 0 ? (
                <div className="space-y-3">
                  {pendingHospitals.map((h) => (
                    <div
                      key={h._id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <h4 className="text-sm font-bold text-navy-900">{h.name}</h4>
                        <p className="text-xs text-slate-500">
                          {h.city} · Admin: {h.adminId?.name || h.email}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5">{h.registrationNumber}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="xs"
                          variant="success"
                          onClick={() => handleQuickDecision(h._id, 'approved')}
                        >
                          <CheckCircle2 size={13} /> Approve
                        </Button>
                        <Button
                          size="xs"
                          variant="danger"
                          onClick={() => handleQuickDecision(h._id, 'rejected')}
                        >
                          <XCircle size={13} /> Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500 text-center py-6">
                  All hospital applications have been reviewed.
                </p>
              )}
            </Card>
          </div>

          <div className="lg:col-span-6">
            <Card
              title="Recent Platform Activity"
              subtitle="Live audit stream across SmartQ"
              action={
                <Link
                  to="/super-admin/activity"
                  className="text-xs font-bold text-teal-600 hover:underline"
                >
                  Full Log
                </Link>
              }
            >
              <div className="space-y-3">
                {recentLogs.slice(0, 6).map((log) => (
                  <div
                    key={log._id}
                    className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 last:border-0 last:pb-0"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="navy">{log.action}</Badge>
                        <span className="text-xs font-semibold text-navy-900">
                          {log.actorName}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{log.details}</p>
                    </div>
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default SuperAdminDashboard;
