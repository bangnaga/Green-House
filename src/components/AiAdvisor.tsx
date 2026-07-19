import React, { useState } from 'react';
import { SensorData, AutomationThresholds, CropPreset, AdvisorResponse } from '../types';
import { Brain, Cpu, Sparkles, CheckCircle2, AlertCircle, Loader } from 'lucide-react';

interface AiAdvisorProps {
  sensors: SensorData;
  actuators: {
    irrigation: boolean;
    exhaustFan: boolean;
    growLights: boolean;
    ventilation: boolean;
  };
  thresholds: AutomationThresholds;
  selectedCrop: CropPreset;
}

export default function AiAdvisor({
  sensors,
  actuators,
  thresholds,
  selectedCrop
}: AiAdvisorProps) {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AdvisorResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAiAdvice = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/advisor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cropName: selectedCrop.name,
          sensors,
          actuators,
          thresholds,
          optimalRanges: {
            soilMoisture: selectedCrop.optimalSoilMoisture,
            temp: selectedCrop.optimalTemp,
            light: selectedCrop.optimalLight,
            humidity: selectedCrop.optimalHumidity
          }
        })
      });

      if (!res.ok) {
        throw new Error('Gagal menghubungi asisten agronomi AI.');
      }

      const data = await res.json();
      setResponse(data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Koneksi ke Gemini AI terganggu.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 h-full flex flex-col justify-between shadow-sm" id="ai-advisor-container">
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2.5">
            <Brain className="text-emerald-600 animate-pulse" size={18} />
            <div>
              <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-700 font-bold font-mono">Asisten AI Agronomis</span>
              <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Optimasi Tanaman Gemini</h3>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        {!response && !loading && (
          <div className="flex flex-col items-center justify-center py-6 text-center text-xs text-slate-600 border border-dashed border-emerald-200 rounded-2xl bg-emerald-50/20 p-5">
            <Sparkles size={24} className="text-emerald-500/40 mb-2 animate-bounce" />
            <p className="mb-4 leading-relaxed max-w-sm">
              Kirim kondisi sensor real-time ke Gemini AI untuk mendiagnosis kendala tumbuh kembang dan merekomendasikan solusi optimal untuk tanaman <b>{selectedCrop.nameId}</b>.
            </p>
            <button
              onClick={fetchAiAdvice}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-mono rounded-xl transition-all border border-emerald-500/20 shadow-sm font-bold cursor-pointer"
              id="btn-get-ai-advice"
            >
              Minta Rekomendasi Gemini
            </button>
          </div>
        )}

        {/* Loading state */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-8 text-center text-xs font-mono text-slate-500 border border-emerald-100 rounded-2xl bg-slate-50 p-4 space-y-4">
            <Loader className="text-emerald-600 animate-spin" size={24} />
            <div className="space-y-1">
              <p className="text-emerald-700 animate-pulse font-bold">Menganalisis Kondisi Rumah Kaca...</p>
              <p className="text-[10px] text-slate-400">Moisture: {sensors.soilMoisture}% | Suhu: {sensors.temperature}°C</p>
            </div>
          </div>
        )}

        {/* Error message */}
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-900 text-xs rounded-xl flex items-start gap-2 mb-4">
            <AlertCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Gagal Menghubungi AI</p>
              <p className="text-[10px] text-rose-500 mt-0.5">{error}</p>
              <button 
                onClick={fetchAiAdvice} 
                className="mt-2 px-2.5 py-1 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded font-mono text-[10px] font-bold cursor-pointer"
              >
                Coba Lagi
              </button>
            </div>
          </div>
        )}

        {/* AI response details */}
        {response && !loading && (
          <div className="space-y-4">
            {/* Analysis report */}
            <div className="p-4 bg-emerald-50/30 border border-emerald-100 rounded-2xl text-xs leading-relaxed">
              <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-[0.15em] font-bold block mb-1">Analisis Lingkungan</span>
              <p className="text-slate-700">{response.analysis}</p>
            </div>

            {/* Suggestions list */}
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs">
              <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-[0.15em] font-bold block mb-2">Rekomendasi Langkah Nyata</span>
              <ul className="space-y-2">
                {response.suggestions.map((suggestion, idx) => (
                  <li key={idx} className="flex gap-2 text-slate-600">
                    <CheckCircle2 size={12} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Core Corrective Action */}
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs flex gap-2">
              <Sparkles size={14} className="text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <span className="text-[10px] font-mono text-emerald-800 uppercase tracking-[0.15em] block font-bold">Prioritas Tindakan Utama</span>
                <p className="text-emerald-900 mt-0.5 font-bold">{response.optimalAction}</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Button to refresh advisor */}
      {response && !loading && (
        <button
          onClick={fetchAiAdvice}
          className="w-full mt-4 py-2 px-3 bg-white hover:bg-slate-50 text-emerald-700 hover:text-emerald-800 font-mono text-xs rounded-xl transition-colors border border-emerald-250 text-center font-bold shadow-sm cursor-pointer"
          id="btn-reanalyze-ai"
        >
          Perbarui Analisis Sensor Terbaru
        </button>
      )}
    </div>
  );
}
