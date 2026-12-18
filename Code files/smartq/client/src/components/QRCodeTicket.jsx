import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Copy, Check } from 'lucide-react';

const QRCodeTicket = ({ code, label = 'SmartQ Check-In Pass', size = 160 }) => {
  const [dataUrl, setDataUrl] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!code) return;
    QRCode.toDataURL(code, {
      width: size,
      margin: 1,
      color: {
        dark: '#0b192c',
        light: '#ffffff',
      },
    })
      .then((url) => setDataUrl(url))
      .catch(() => setDataUrl(''));
  }, [code, size]);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-col items-center bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-navy-700 mb-2">
        <QrCode size={14} className="text-teal-600" />
        <span>{label}</span>
      </div>

      {dataUrl ? (
        <img
          src={dataUrl}
          alt={`QR Code ${code}`}
          className="rounded-lg border border-slate-200 bg-white p-1.5 shadow-xs"
          width={size}
          height={size}
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="rounded-lg border border-slate-200 bg-white flex items-center justify-center text-xs text-slate-400"
        >
          Generating QR...
        </div>
      )}

      <div className="mt-3 flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-1.5">
        <span className="font-mono text-xs font-bold text-navy-900 tracking-wider">{code}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-slate-400 hover:text-teal-600 transition-colors"
          title="Copy check-in code"
        >
          {copied ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
        </button>
      </div>
    </div>
  );
};

export default QRCodeTicket;
