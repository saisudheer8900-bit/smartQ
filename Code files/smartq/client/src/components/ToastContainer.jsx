import React from 'react';
import { Bell, CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useSocket } from '../context/SocketContext';

const ToastContainer = () => {
  const { toasts, dismissToast } = useSocket();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.variant === 'success';
        const isDanger = toast.variant === 'danger';
        return (
          <div
            key={toast.id}
            className="pointer-events-auto bg-white border border-slate-200 shadow-xl rounded-xl p-4 flex items-start gap-3 transition-all"
          >
            <div
              className={`p-1.5 rounded-lg shrink-0 ${
                isSuccess
                  ? 'bg-emerald-50 text-emerald-600'
                  : isDanger
                  ? 'bg-rose-50 text-rose-600'
                  : 'bg-teal-50 text-teal-600'
              }`}
            >
              {isSuccess ? (
                <CheckCircle2 size={18} />
              ) : isDanger ? (
                <AlertCircle size={18} />
              ) : (
                <Bell size={18} />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-navy-900">{toast.title}</p>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{toast.message}</p>
            </div>
            <button
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default ToastContainer;
