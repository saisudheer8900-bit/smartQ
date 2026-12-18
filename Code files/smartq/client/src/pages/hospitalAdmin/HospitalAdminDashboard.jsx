import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Table from '../../components/Table';
import Loader from '../../components/Loader';
import { BarTrendChart, HorizontalMetricList } from '../../components/SimpleChart';
import {
  Building2,
  Stethoscope,
  CalendarCheck,
  CheckCircle2,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

const HospitalAdminDashboard = () => {
  const { socket } = useSocket();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadDashboard = useCallback(async () => {
    try {
      const res = await api.get('/hospitals/admin/dashboard');
      setData(res.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useEffect(() => {
    if (!socket || !data?.hospital?._id) return;
    socket.emit('join_hospital', data.hospital._id);
    const onQueueUpdate = () => loadDashboard();
    socket.on('hospital_queue_updated', onQueueUpdate);
    return () => {
      socket.emit('leave_hospital', data.hospital._id);
      socket.off('hospital_queue_updated', onQueueUpdate);
    };
  }, [socket, data?.hospital?._id, loadDashboard]);

  if (loading) {
    return (
      <DashboardLayout>
        <div className="py-16">
          <Loader size="lg" text="Loading hospital overview..." />
        </div>
      </DashboardLayout>
    );
  }

  const { hospital, stats, dailyStats = [], departmentBreakdown = [], recentAppointments = [] } =
    data || {};

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {hospital?.status === 'pending' && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle size={20} className="text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-amber-900">
                Hospital Registration Pending Super Admin Approval
              </h4>
              <p className="text-xs text-amber-800 mt-0.5">
                You can configure departments, doctors, and services now. Your hospital will appear in public patient search once approved.
              </p>
            </div>
          </div>
        )}

        {hospital?.status === 'rejected' && (
          <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle size={20} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-rose-900">Hospital Application Rejected</h4>
              <p className="text-xs text-rose-800 mt-0.5">
                {hospital.rejectionReason || 'Please contact platform support for details.'}
              </p>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              {hospital?.name || 'Hospital Dashboard'}
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {hospital?.city} · Operational overview of departments, doctors, appointments, and live queues.
            </p>
          </div>
          <Link
            to="/hospital-admin/reports"
            className="text-xs font-bold text-teal-600 hover:underline flex items-center gap-1"
          >
            View Daily Reports <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Departments"
            value={stats?.totalDepartments || 0}
            subtitle={`${stats?.totalServices || 0} active services`}
            icon={Building2}
            accent="navy"
          />
          <StatCard
            title="Doctors & Staff"
            value={(stats?.totalDoctors || 0) + (stats?.totalStaff || 0)}
            subtitle={`${stats?.totalDoctors || 0} doctors · ${stats?.totalStaff || 0} staff`}
            icon={Stethoscope}
            accent="teal"
          />
          <StatCard
            title="Today's Appointments"
            value={stats?.todayAppointments || 0}
            subtitle={`${stats?.waitingTokens || 0} currently waiting`}
            icon={CalendarCheck}
            accent="sky"
          />
          <StatCard
            title="Tokens Completed Today"
            value={stats?.completedTokens || 0}
            subtitle={`${stats?.servingTokens || 0} actively serving`}
            icon={CheckCircle2}
            accent="emerald"
          />
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7">
            <Card
              title="7-Day Appointments vs Patients Served"
              subtitle="Daily hospital outpatient throughput"
            >
              <BarTrendChart
                data={dailyStats}
                primaryKey="appointments"
                secondaryKey="served"
                primaryLabel="Appointments"
                secondaryLabel="Tokens Served"
              />
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card
              title="Department Queue Load Today"
              subtitle="Waiting and completed tokens by department"
            >
              {departmentBreakdown.length > 0 ? (
                <HorizontalMetricList
                  items={departmentBreakdown.map((d) => ({
                    label: `${d.name} (${d.code})`,
                    value: d.waiting + d.serving + d.completed,
                    meta: `${d.waiting} waiting · ${d.completed} done`,
                    color: d.queuePaused ? 'bg-amber-500' : 'bg-teal-600'
                  }))}
                />
              ) : (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Add departments to track queue distribution.
                </p>
              )}
            </Card>
          </div>
        </div>

        <Card title="Recent Appointments" subtitle="Latest patient bookings at your facility" noPadding>
          <Table
            className="border-0 rounded-none"
            headers={['Patient', 'Department', 'Doctor', 'Date & Slot', 'Status']}
            data={recentAppointments}
            emptyMessage="No appointments recorded yet."
            renderRow={(a) => (
              <tr key={a._id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3.5 text-sm font-bold text-navy-900">
                  {a.patientId?.name}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600">{a.departmentId?.name}</td>
                <td className="px-5 py-3.5 text-xs font-medium text-navy-900">
                  {a.doctorId?.name}
                </td>
                <td className="px-5 py-3.5 text-xs text-slate-600 whitespace-nowrap">
                  {a.appointmentDate} · {a.timeSlot}
                </td>
                <td className="px-5 py-3.5">
                  <Badge
                    variant={
                      a.status === 'completed' || a.status === 'serving'
                        ? 'success'
                        : a.status === 'cancelled'
                        ? 'danger'
                        : 'primary'
                    }
                  >
                    {a.status.replace('_', ' ')}
                  </Badge>
                </td>
              </tr>
            )}
          />
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default HospitalAdminDashboard;
