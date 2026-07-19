import React from 'react';
import { SensorData, AutomationThresholds, CropPreset } from '../types';
import { Thermometer, Droplets, Sun, Wind, CheckCircle, AlertTriangle, Settings, ShieldAlert } from 'lucide-react';

interface SensorPanelProps {
  sensors: SensorData;
  setSensors?: React.Dispatch<React.SetStateAction<SensorData>>; // optional now
  thresholds: AutomationThresholds;
  setThresholds: React.Dispatch<React.SetStateAction<AutomationThresholds>>;
  selectedCrop: CropPreset;
}

export default function SensorPanel({
  sensors,
  thresholds,
  setThresholds,
  selectedCrop
}: SensorPanelProps) {
  
  const handleThresholdChange = (key: keyof AutomationThresholds, value: number) => {
    setThresholds(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Helper to determine status color for actual telemetry
  const checkOptimal = (val: number, min: number, max: number) => {
    return val >= min && val <= max;
  };

  const soilOptimal = checkOptimal(sensors.soilMoisture, selectedCrop.optimalSoilMoisture.min, selectedCrop.optimalSoilMoisture.max);
  const tempOptimal = checkOptimal(sensors.temperature, selectedCrop.optimalTemp.min, selectedCrop.optimalTemp.max);
  const lightOptimal = checkOptimal(sensors.lightIntensity, selectedCrop.optimalLight.min, selectedCrop.optimalLight.max);
  const humidityOptimal = checkOptimal(sensors.humidity, selectedCrop.optimalHumidity.min, selectedCrop.optimalHumidity.max);

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 h-full flex flex-col justify-between shadow-sm" id="sensor-panel-container">
      <div>
        {/* Panel Title */}
        <div className="flex justify-between items-center mb-5 border-b border-slate-100 pb-3">
          <div>
            <div className="flex items-center gap-1.5 text-emerald-700">
              <Settings size={14} className="animate-spin-slow" />
              <span className="text-[10px] uppercase tracking-[0.3em] font-bold font-mono">KONFIGURASI HMI GATEWAY</span>
            </div>
            <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Set-point & Ambang Batas</h3>
          </div>
        </div>

        {/* Info Banner: Real Greenhouse Operator Mode */}
        <div className="mb-6 p-4 bg-slate-50 border border-slate-200/50 rounded-2xl flex items-start gap-2.5">
          <ShieldAlert size={16} className="text-emerald-700 shrink-0 mt-0.5" />
          <div className="text-[10px] font-mono leading-relaxed text-slate-500">
            <b className="text-slate-800">MODE FIELD RUNTIME:</b> Mengontrol set-point mikrokontroler RTU di lapangan. Semua perintah otomatis disinkronkan ke relai pusat.
          </div>
        </div>

        {/* Real-time slider controllers for threshold automation */}
        <div className="space-y-4">
          
          {/* 1. SOIL MOISTURE THRESHOLD */}
          <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5 font-mono font-bold">
                <Droplets size={12} className="text-blue-500" /> Irigasi Otomatis
              </span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                soilOptimal ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {soilOptimal ? 'NORMAL' : 'STRES KERING'}
              </span>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-[11px] text-slate-600 font-medium font-sans">Trigger Pompa (Air)</span>
              <span className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                &lt; {thresholds.soilMoistureMin}% RH
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <input 
                type="range" 
                min="20" 
                max="60" 
                value={thresholds.soilMoistureMin}
                onChange={(e) => handleThresholdChange('soilMoistureMin', Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 hover:bg-slate-300 rounded-full appearance-none cursor-pointer accent-emerald-600 transition-colors"
                id="threshold-moisture"
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-2">
              <span>Rekomendasi {selectedCrop.nameId}:</span>
              <span className="font-semibold text-emerald-800">{selectedCrop.optimalSoilMoisture.min}% - {selectedCrop.optimalSoilMoisture.max}%</span>
            </div>
          </div>

          {/* 2. TEMPERATURE THRESHOLD */}
          <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5 font-mono font-bold">
                <Thermometer size={12} className="text-rose-500" /> Exhaust Cooling
              </span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                tempOptimal ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {tempOptimal ? 'NORMAL' : 'STRES SUHU'}
              </span>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-[11px] text-slate-600 font-medium font-sans">Trigger Kipas Exhaust</span>
              <span className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                &gt; {thresholds.tempMax}°C
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <input 
                type="range" 
                min="24" 
                max="35" 
                value={thresholds.tempMax}
                onChange={(e) => handleThresholdChange('tempMax', Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 hover:bg-slate-300 rounded-full appearance-none cursor-pointer accent-emerald-600 transition-colors"
                id="threshold-temp-max"
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-2">
              <span>Suhu Batas {selectedCrop.nameId}:</span>
              <span className="font-semibold text-emerald-800">{selectedCrop.optimalTemp.min}°C - {selectedCrop.optimalTemp.max}°C</span>
            </div>
          </div>

          {/* 3. LIGHT THRESHOLD */}
          <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5 font-mono font-bold">
                <Sun size={12} className="text-amber-500" /> Grow Light Suplemen
              </span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                lightOptimal ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {lightOptimal ? 'OPTIMAL' : 'KURANG CAHAYA'}
              </span>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-[11px] text-slate-600 font-medium font-sans">Trigger Lampu Grow</span>
              <span className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                &lt; {thresholds.lightMin} Lx
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <input 
                type="range" 
                min="500" 
                max="2500" 
                step="100"
                value={thresholds.lightMin}
                onChange={(e) => handleThresholdChange('lightMin', Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 hover:bg-slate-300 rounded-full appearance-none cursor-pointer accent-emerald-600 transition-colors"
                id="threshold-light"
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-2">
              <span>Batas Cahaya {selectedCrop.nameId}:</span>
              <span className="font-semibold text-emerald-800">{selectedCrop.optimalLight.min} lx - {selectedCrop.optimalLight.max} lx</span>
            </div>
          </div>

          {/* 4. VENTILATION THRESHOLD */}
          <div className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] uppercase tracking-[0.2em] text-slate-500 flex items-center gap-1.5 font-mono font-bold">
                <Wind size={12} className="text-teal-500" /> Katup Ventilasi Alami
              </span>
              <span className={`px-2 py-0.5 rounded text-[8px] font-mono font-bold ${
                humidityOptimal ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-700 border border-rose-100'
              }`}>
                {humidityOptimal ? 'NORMAL' : 'KELEMBAPAN STRES'}
              </span>
            </div>
            
            <div className="flex items-center justify-between gap-4 py-1">
              <span className="text-[11px] text-slate-600 font-medium font-sans">Buka Atap/Vent jika Suhu</span>
              <span className="text-xs font-mono font-bold text-slate-800 bg-white border border-slate-200 px-2 py-1 rounded-lg">
                &gt; {thresholds.tempMinVent}°C
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-3">
              <input 
                type="range" 
                min="18" 
                max="28" 
                value={thresholds.tempMinVent}
                onChange={(e) => handleThresholdChange('tempMinVent', Number(e.target.value))}
                className="flex-1 h-1 bg-slate-200 hover:bg-slate-300 rounded-full appearance-none cursor-pointer accent-emerald-600 transition-colors"
                id="threshold-temp-vent"
              />
            </div>
            <div className="flex justify-between text-[9px] text-slate-400 font-mono mt-2">
              <span>Kelembapan Target {selectedCrop.nameId}:</span>
              <span className="font-semibold text-emerald-800">{selectedCrop.optimalHumidity.min}% - {selectedCrop.optimalHumidity.max}%</span>
            </div>
          </div>

        </div>
      </div>
      
      {/* Informative Help Alert */}
      <div className="mt-5 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-[10px] text-emerald-800 font-mono leading-relaxed italic select-none">
        💡 <b className="text-emerald-700">Prinsip HMI:</b> Gunakan kontrol geser untuk menyesuaikan setpoint operasional. RTU lapangan akan merespon perubahan setpoint secara instan demi proteksi tanaman.
      </div>
    </div>
  );
}
