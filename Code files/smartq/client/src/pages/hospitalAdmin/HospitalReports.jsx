import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import DashboardLayout from '../../layouts/DashboardLayout';
import StatCard from '../../components/StatCard';
import Card from '../../components/Card';
import Table from '../../components/Table';
import Input from '../../components/Input';
import Loader from '../../components/Loader';
import { BarTrendChart } from '../../components/SimpleChart';
import { CalendarCheck, Ticket, CheckCircle2, Clock } from 'lucide-react';

const HospitalReports = () => {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/hospitals/admin/reports', { params: { date } });
      setReport(res.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const s = report?.summary || {};
  const byDept = report?.byDepartment || [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Daily Reports & Statistics
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Analyze daily appointment volumes, token completion rates, and average wait times.
            </p>
          </div>
          <div className="w-48">
            <Input
              label="Report Date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Generating daily statistics..." />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard
                title="Total Appointments"
                value={s.totalAppointments || 0}
                subtitle={`${s.cancelledAppointments || 0} cancelled`}
                icon={CalendarCheck}
                accent="navy"
              />
              <StatCard
                title="Queue Tokens Issued"
                value={s.totalTokens || 0}
                subtitle={`${s.qrCheckIns || 0} via QR check-in`}
                icon={Ticket}
                accent="teal"
              />
              <StatCard
                title="Completed Consultations"
                value={s.completedTokens || 0}
                subtitle={`${s.skippedTokens || 0} skipped`}
                icon={CheckCircle2}
                accent="emerald"
              />
              <StatCard
                title="Average Wait Time"
                value={`${s.avgWaitMinutes || 12}m`}
                subtitle="From check-in to call"
                icon={Clock}
                accent="sky"
              />
            </div>

            {byDept.length > 0 && (
              <Card
                title="Department Throughput Comparison"
                subtitle={`Appointments vs Completed Tokens on ${report?.date}`}
              >
                <BarTrendChart
                  data={byDept}
                  primaryKey="appointments"
                  secondaryKey="completed"
                  primaryLabel="Appointments"
                  secondaryLabel="Completed Tokens"
                  labelKey="department"
                />
              </Card>
            )}

            <Card title="Department Breakdown" noPadding>
              <Table
                className="border-0 rounded-none"
                headers={['Department', 'Code', 'Appointments', 'Total Tokens', 'Completed', 'Waiting', 'Skipped']}
                data={byDept}
                emptyMessage="No department statistics for this date."
                renderRow={(row) => (
                  <tr key={row.code} className="hover:bg-slate-50/70 text-xs">
                    <td className="px-5 py-3.5 font-bold text-navy-900">{row.department}</td>
                    <td className="px-5 py-3.5 font-mono text-slate-600">{row.code}</td>
                    <td className="px-5 py-3.5 font-semibold">{row.appointments}</td>
                    <td className="px-5 py-3.5 font-semibold">{row.totalTokens}</td>
                    <td className="px-5 py-3.5 font-bold text-emerald-700">{row.completed}</td>
                    <td className="px-5 py-3.5 font-semibold text-teal-700">{row.waiting}</td>
                    <td className="px-5 py-3.5 font-semibold text-amber-700">{row.skipped}</td>
                  </tr>
                )}
              />
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default HospitalReports;
