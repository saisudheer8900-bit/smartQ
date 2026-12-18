import React, { useEffect, useState, useCallback } from 'react';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import { QrCode, CheckCircle2 } from 'lucide-react';

const StaffQRCheckIn = () => {
  const { addToast } = useSocket();
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [todayScheduled, setTodayScheduled] = useState([]);

  const loadTodayScheduled = useCallback(async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const res = await api.get('/appointments/hospital', {
        params: { date: today, status: 'scheduled' }
      });
      setTodayScheduled(res.data.data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    loadTodayScheduled();
  }, [loadTodayScheduled]);

  const submitCheckIn = async (checkInCode) => {
    if (!checkInCode.trim()) return;
    setSubmitting(true);
    try {
      const res = await api.post('/appointments/qr-checkin', {
        checkInCode: checkInCode.trim()
      });
      setLastResult(res.data.data);
      addToast('QR Check-In Successful', res.data.message, 'success');
      setCode('');
      loadTodayScheduled();
    } catch (err) {
      addToast(
        'Check-In Failed',
        err.response?.data?.message || 'Invalid QR check-in code',
        'danger'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
            Reception QR Check-In
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Scan or enter a patient&apos;s appointment QR pass code to issue a live queue token.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card title="Scan / Enter QR Code" subtitle="Instant verification and token issuance">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitCheckIn(code);
              }}
              className="space-y-4"
            >
              <Input
                label="Appointment Check-In Code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="e.g. SQ-ORTH-7721"
                required
              />
              <Button type="submit" className="w-full" disabled={submitting}>
                <QrCode size={16} />
                {submitting ? 'Verifying...' : 'Verify & Issue Live Token'}
              </Button>
            </form>

            {lastResult?.token && (
              <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-sm">
                  <CheckCircle2 size={17} className="text-emerald-600" />
                  Token Issued: {lastResult.token.tokenCode}
                </div>
                <p className="text-xs text-emerald-900">
                  Patient: <strong>{lastResult.token.patientName}</strong>
                </p>
                <p className="text-xs text-emerald-700">
                  Added to live department queue successfully.
                </p>
              </div>
            )}
          </Card>

          <Card
            title="Today's Awaiting Check-In"
            subtitle="Quick 1-click reception check-in for today's scheduled visits"
          >
            {todayScheduled.length > 0 ? (
              <div className="space-y-2.5">
                {todayScheduled.map((appt) => (
                  <div
                    key={appt._id}
                    className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-bold text-navy-900">{appt.patientId?.name}</p>
                      <p className="text-[11px] text-slate-500">
                        {appt.departmentId?.name} · {appt.timeSlot}
                      </p>
                      <Badge variant="secondary" className="mt-1 font-mono">
                        {appt.checkInCode}
                      </Badge>
                    </div>
                    <Button
                      size="xs"
                      disabled={submitting}
                      onClick={() => submitCheckIn(appt.checkInCode)}
                    >
                      Check In
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-8 text-center">
                No pending scheduled appointments left for today.
              </p>
            )}
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StaffQRCheckIn;
