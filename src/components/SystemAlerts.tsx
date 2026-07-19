import React from 'react';
import { SystemLog } from '../types';
import { Bell, AlertTriangle, CheckCircle, Info, Calendar, Trash2 } from 'lucide-react';

interface SystemAlertsProps {
  logs: SystemLog[];
  clearLogs: () => void;
}

export default function SystemAlerts({ logs, clearLogs }: SystemAlertsProps) {
  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 h-full flex flex-col justify-between shadow-sm" id="system-alerts-container">
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2.5">
            <Bell className="text-emerald-600 animate-pulse" size={18} />
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-700 font-bold font-mono">Pusat Notifikasi & Aksi</span>
              <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Catatan Aktivitas IoT</h3>
            </div>
          </div>
          {logs.length > 0 && (
            <button 
              onClick={clearLogs}
              className="text-slate-400 hover:text-red-600 p-2 rounded-xl bg-slate-100 border border-slate-200 hover:bg-slate-200 transition-colors cursor-pointer"
              title="Hapus Semua Log"
              id="btn-clear-logs"
            >
              <Trash2 size={12} />
            </button>
          )}
        </div>

        {/* Real-time system logs console */}
        <div className="border border-slate-200 bg-slate-50/55 rounded-2xl p-4 h-[250px] overflow-y-auto font-mono text-[11px] leading-relaxed space-y-2 shadow-inner">
          {logs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-slate-400 gap-2">
              <CheckCircle size={24} className="text-emerald-500/30" />
              <span>Sistem normal. Belum ada aktivitas terdeteksi.</span>
            </div>
          ) : (
            logs.map((log) => {
              // Color-coding based on type
              let colorClass = 'text-slate-700';
              let badgeClass = 'bg-slate-100 text-slate-600 border border-slate-250';
              
              if (log.type === 'alert') {
                colorClass = 'text-rose-700 font-bold';
                badgeClass = 'bg-rose-50 text-rose-700 border border-rose-200 animate-pulse';
              } else if (log.type === 'warning') {
                colorClass = 'text-amber-700 font-semibold';
                badgeClass = 'bg-amber-50 text-amber-700 border border-amber-200';
              } else if (log.type === 'success') {
                colorClass = 'text-emerald-700';
                badgeClass = 'bg-emerald-50 text-emerald-700 border border-emerald-200';
              } else if (log.type === 'action') {
                colorClass = 'text-blue-700';
                badgeClass = 'bg-blue-50 text-blue-700 border border-blue-200';
              }

              return (
                <div key={log.id} className="border-b border-slate-200/50 pb-2 flex items-start gap-2.5 last:border-b-0">
                  <span className="text-slate-400 shrink-0 font-semibold">{log.timestamp.split('T')[1]?.substring(0, 8) || log.timestamp}</span>
                  <span className={`px-1.5 py-0.5 rounded font-bold uppercase text-[9px] shrink-0 ${badgeClass}`}>
                    {log.type === 'alert' ? 'ALARM' : log.type === 'warning' ? 'PERINGATAN' : log.type === 'success' ? 'SUKSES' : 'AKSI'}
                  </span>
                  <p className={`flex-1 ${colorClass}`}>{log.message}</p>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* IoT Status Summary */}
      <div className="mt-4 pt-3 border-t border-slate-150 flex justify-between items-center text-[10px] font-mono text-slate-400">
        <span className="flex items-center gap-1.5 font-semibold text-emerald-700">
          <div className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
          Hub Gateway IoT Aktif & Sinkron
        </span>
        <span>Polling: Tiap 1 Detik</span>
      </div>
    </div>
  );
}
