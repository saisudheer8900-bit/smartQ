import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useSocket } from '../../context/SocketContext';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Button from '../../components/Button';
import Loader from '../../components/Loader';
import { Clock, RefreshCw, Users, Building2, CheckCircle2 } from 'lucide-react';

const LiveQueueTracker = () => {
  const { socket } = useSocket();
  const [tokens, setTokens] = useState([]);
  const [selectedSnapshot, setSelectedSnapshot] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadTokens = useCallback(async () => {
    try {
      const res = await api.get('/queues/my');
      const list = res.data.data || [];
      setTokens(list);

      const firstActive = list.find((t) => ['waiting', 'serving'].includes(t.status)) || list[0];
      if (firstActive?.hospitalId?._id && firstActive?.departmentId?._id) {
        const snapRes = await api.get(
          `/queues/${firstActive.hospitalId._id}/${firstActive.departmentId._id}`
        );
        setSelectedSnapshot(snapRes.data.data);
      }
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTokens();
  }, [loadTokens]);

  useEffect(() => {
    if (!socket || tokens.length === 0) return;

    tokens.forEach((t) => {
      if (t.hospitalId?._id && t.departmentId?._id) {
        socket.emit('join_queue', {
          hospitalId: t.hospitalId._id,
          departmentId: t.departmentId._id
        });
      }
    });

    const handleQueueUpdate = (snapshot) => {
      setSelectedSnapshot((prev) =>
        prev &&
        prev.hospitalId === snapshot.hospitalId &&
        prev.departmentId === snapshot.departmentId
          ? snapshot
          : prev
      );
      loadTokens();
    };

    socket.on('queue_updated', handleQueueUpdate);
    return () => {
      socket.off('queue_updated', handleQueueUpdate);
    };
  }, [socket, tokens.length, loadTokens]);

  const inspectQueueBoard = async (token) => {
    try {
      const res = await api.get(`/queues/${token.hospitalId._id}/${token.departmentId._id}`);
      setSelectedSnapshot(res.data.data);
    } catch {
      // silent
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-navy-900 tracking-tight">
              Live Queue Tracker
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Real-time digital tokens, queue position, and estimated consultation wait time.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={loadTokens}>
            <RefreshCw size={14} /> Refresh
          </Button>
        </div>

        {loading ? (
          <div className="py-12">
            <Loader text="Syncing real-time queue..." />
          </div>
        ) : tokens.length === 0 ? (
          <Card>
            <div className="text-center py-10">
              <Clock size={36} className="mx-auto text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-navy-900">No Queue Tokens Today</h3>
              <p className="text-xs text-slate-500 mt-1 mb-5">
                Join a department queue from any approved hospital to get a live digital token.
              </p>
              <Link to="/patient/hospitals">
                <Button>
                  <Building2 size={15} /> Find Hospitals
                </Button>
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid lg:grid-cols-12 gap-6">
            {/* My Digital Tokens */}
            <div className="lg:col-span-6 space-y-4">
              {tokens.map((t) => (
                <div
                  key={t._id}
                  onClick={() => inspectQueueBoard(t)}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-card hover:border-teal-400 cursor-pointer transition-all space-y-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-teal-700">{t.hospitalId?.name}</p>
                      <h3 className="text-lg font-bold text-navy-900">{t.departmentId?.name}</h3>
                      <p className="text-xs text-slate-500">
                        {t.doctorId?.name || 'General Department Queue'}
                      </p>
                    </div>
                    <Badge
                      variant={
                        t.status === 'serving'
                          ? 'success'
                          : t.status === 'waiting'
                          ? 'primary'
                          : t.status === 'completed'
                          ? 'secondary'
                          : 'warning'
                      }
                    >
                      {t.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-navy-900 text-white rounded-xl p-3.5 text-center">
                      <p className="text-[10px] text-teal-300 uppercase font-semibold">
                        Your Token
                      </p>
                      <p className="text-xl font-extrabold mt-0.5">{t.tokenCode}</p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-200">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">
                        Current Token
                      </p>
                      <p className="text-lg font-extrabold text-navy-900 mt-0.5">
                        {t.currentServingCode}
                      </p>
                    </div>
                    <div className="bg-slate-50 rounded-xl p-3.5 text-center border border-slate-200">
                      <p className="text-[10px] text-slate-500 uppercase font-semibold">
                        Est. Wait
                      </p>
                      <p className="text-lg font-extrabold text-teal-600 mt-0.5">
                        {t.status === 'serving'
                          ? 'Now'
                          : t.status === 'waiting'
                          ? `~${t.estimatedWaitMinutes}m`
                          : '--'}
                      </p>
                    </div>
                  </div>

                  {t.status === 'waiting' && (
                    <div className="bg-teal-50 border border-teal-200 rounded-xl px-4 py-2.5 flex items-center justify-between text-xs">
                      <span className="font-semibold text-teal-900">
                        Position #{t.queuePosition} in queue
                      </span>
                      <span className="text-teal-700 font-medium">
                        {t.waitingAhead} patient(s) ahead
                      </span>
                    </div>
                  )}

                  {t.status === 'serving' && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 flex items-center gap-2 text-xs font-bold text-emerald-800">
                      <CheckCircle2 size={16} className="text-emerald-600" />
                      It is your turn! Please proceed to{' '}
                      {t.doctorId?.roomNumber || 'the consultation room'}.
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Live Department Board */}
            <div className="lg:col-span-6">
              {selectedSnapshot && (
                <Card
                  title={`Live Board · ${selectedSnapshot.departmentName}`}
                  subtitle={`Queue Date: ${selectedSnapshot.queueDate} · Avg ${selectedSnapshot.avgWaitMinutes} min/patient`}
                  action={
                    <Badge variant={selectedSnapshot.queuePaused ? 'warning' : 'success'}>
                      {selectedSnapshot.queuePaused ? 'Paused' : 'Live Sync'}
                    </Badge>
                  }
                >
                  <div className="space-y-5">
                    <div className="bg-navy-900 text-white rounded-xl p-4 flex items-center justify-between">
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-teal-300 font-semibold">
                          Currently Serving
                        </p>
                        <p className="text-3xl font-extrabold mt-0.5">
                          {selectedSnapshot.currentToken?.tokenCode || 'None'}
                        </p>
                      </div>
                      <div className="text-right text-xs text-slate-300">
                        <p>{selectedSnapshot.waitingCount} Waiting</p>
                        <p>{selectedSnapshot.completedCount} Completed Today</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
                        <Users size={13} /> Upcoming Queue Line
                      </h4>
                      {selectedSnapshot.waiting.length > 0 ? (
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                          {selectedSnapshot.waiting.map((w) => (
                            <div
                              key={w._id}
                              className="px-4 py-2.5 flex items-center justify-between bg-white text-xs"
                            >
                              <div className="flex items-center gap-3">
                                <span className="font-mono font-bold text-navy-900 bg-slate-100 px-2 py-0.5 rounded">
                                  {w.tokenCode}
                                </span>
                                <span className="font-medium text-slate-700">
                                  Position #{w.queuePosition}
                                </span>
                              </div>
                              <span className="font-semibold text-teal-700">
                                ~{w.estimatedWaitMinutes} mins
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-500 py-4 text-center bg-slate-50 rounded-xl">
                          No patients waiting ahead.
                        </p>
                      )}
                    </div>
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default LiveQueueTracker;
