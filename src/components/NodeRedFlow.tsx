import React from 'react';
import { SensorData, Actuators, AutomationThresholds } from '../types';
import { Network, ArrowRight, Zap, Play } from 'lucide-react';

interface NodeRedFlowProps {
  sensors: SensorData;
  actuators: Actuators;
  thresholds: AutomationThresholds;
  isAutoMode: boolean;
}

export default function NodeRedFlow({ sensors, actuators, thresholds, isAutoMode }: NodeRedFlowProps) {
  // Logic evaluations for flows
  const soilTriggered = sensors.soilMoisture < thresholds.soilMoistureMin;
  const fanTriggered = sensors.temperature > thresholds.tempMax;
  const lightTriggered = sensors.lightIntensity < thresholds.lightMin;
  const ventTriggered = sensors.temperature > thresholds.tempMinVent;

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 relative overflow-hidden shadow-sm" id="nodered-flow-container">
      {/* Background Grid Pattern to feel like Node-RED workspace */}
      <div 
        className="absolute inset-0 opacity-[0.04]" 
        style={{
          backgroundImage: 'radial-gradient(circle, #10b981 1.2px, transparent 1.2px)',
          backgroundSize: '16px 16px'
        }}
      />

      <div className="flex justify-between items-center mb-5 z-10 relative">
        <div>
          <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-700 font-bold font-mono">Alur Logika Otomatis</span>
          <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Diagram Keputusan IoT</h3>
        </div>
        <div className="flex items-center gap-2 bg-emerald-50/60 px-3 py-1.5 rounded-xl border border-emerald-100/50">
          <div className={`w-2 h-2 rounded-full ${isAutoMode ? 'bg-emerald-600 animate-pulse' : 'bg-amber-500'}`} />
          <span className="text-[10px] font-mono font-bold text-emerald-800">
            {isAutoMode ? 'KONTROL OTOMATIS' : 'PENGATURAN MANUAL'}
          </span>
        </div>
      </div>

      {/* Node-RED Workspace Canvas */}
      <div className="relative border border-slate-150 bg-slate-50/50 rounded-2xl p-5 min-h-[220px] overflow-x-auto flex flex-col justify-between select-none shadow-inner">
        {/* Dynamic visual logic flows */}
        <div className="space-y-4">
          
          {/* FLOW 1: Soil Moisture -> Irrigation */}
          <div className="flex items-center justify-between gap-2 relative">
            {/* Input Sensor Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${soilTriggered ? 'border-blue-500 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-blue-600 font-bold uppercase mb-1">Kelembapan Tanah</div>
              <div className="text-slate-800 font-bold text-sm flex justify-between">
                <span>{sensors.soilMoisture}%</span>
                <span className="text-slate-400 text-[10px]">Batas: {thresholds.soilMoistureMin}%</span>
              </div>
            </div>

            {/* Connection line with dynamic pulse */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${soilTriggered ? 'bg-blue-500 w-full' : 'bg-slate-200 w-0'}`} />
              {soilTriggered && isAutoMode && (
                <svg className="absolute inset-0 w-full h-full overflow-visible">
                  <circle r="3" fill="#3b82f6" cy="50%" className="animate-pulse">
                    <animate attributeName="cx" from="0%" to="100%" dur="1.5s" repeatCount="indefinite" />
                  </circle>
                </svg>
              )}
            </div>

            {/* Condition Evaluation Node */}
            <div className={`px-2.5 py-1 rounded-lg text-[9px] font-mono border font-bold ${soilTriggered ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-400'}`}>
              {soilTriggered ? 'Sangat Kering' : 'Cukup Air'}
            </div>

            {/* Connection line with dynamic pulse */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${actuators.irrigation ? 'bg-blue-500 w-full' : 'bg-slate-200 w-0'}`} />
            </div>

            {/* Output Actuator Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${actuators.irrigation ? 'border-blue-500 bg-blue-50/10 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Alat: Sprinkler</div>
              <div className={`font-bold text-center py-0.5 rounded-lg text-[10px] ${actuators.irrigation ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-400'}`}>
                {actuators.irrigation ? 'MENYIRAM' : 'SIAGA'}
              </div>
            </div>
          </div>

          {/* FLOW 2: Temperature -> Exhaust Fan */}
          <div className="flex items-center justify-between gap-2 relative">
            {/* Input Sensor Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${fanTriggered ? 'border-teal-500 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-teal-600 font-bold uppercase mb-1">Suhu Udara</div>
              <div className="text-slate-800 font-bold text-sm flex justify-between">
                <span>{sensors.temperature}°C</span>
                <span className="text-slate-400 text-[10px]">Batas: {thresholds.tempMax}°C</span>
              </div>
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${fanTriggered ? 'bg-teal-500 w-full' : 'bg-slate-200 w-0'}`} />
              {fanTriggered && isAutoMode && (
                <svg className="absolute inset-0 w-full h-full overflow-visible">
                  <circle r="3" fill="#14b8a6" cy="50%" className="animate-pulse">
                    <animate attributeName="cx" from="0%" to="100%" dur="1.2s" repeatCount="indefinite" />
                  </circle>
                </svg>
              )}
            </div>

            {/* Condition Evaluation Node */}
            <div className={`px-2.5 py-1 rounded-lg text-[9px] font-mono border font-bold ${fanTriggered ? 'bg-teal-50 border-teal-200 text-teal-700' : 'bg-white border-slate-200 text-slate-400'}`}>
              {fanTriggered ? 'Terlalu Panas' : 'Suhu Nyaman'}
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${actuators.exhaustFan ? 'bg-teal-500 w-full' : 'bg-slate-200 w-0'}`} />
            </div>

            {/* Output Actuator Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${actuators.exhaustFan ? 'border-teal-500 bg-teal-50/10 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Alat: Exhaust Fan</div>
              <div className={`font-bold text-center py-0.5 rounded-lg text-[10px] ${actuators.exhaustFan ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-400'}`}>
                {actuators.exhaustFan ? 'MEMBUANG PANAS' : 'SIAGA'}
              </div>
            </div>
          </div>

          {/* FLOW 3: Light -> Grow Lights */}
          <div className="flex items-center justify-between gap-2 relative">
            {/* Input Sensor Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${lightTriggered ? 'border-fuchsia-500 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-fuchsia-600 font-bold uppercase mb-1">Sensor Cahaya</div>
              <div className="text-slate-800 font-bold text-sm flex justify-between">
                <span>{sensors.lightIntensity} lx</span>
                <span className="text-slate-400 text-[10px]">Batas: {thresholds.lightMin} lx</span>
              </div>
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${lightTriggered ? 'bg-fuchsia-500 w-full' : 'bg-slate-200 w-0'}`} />
              {lightTriggered && isAutoMode && (
                <svg className="absolute inset-0 w-full h-full overflow-visible">
                  <circle r="3" fill="#d946ef" cy="50%" className="animate-pulse">
                    <animate attributeName="cx" from="0%" to="100%" dur="1.8s" repeatCount="indefinite" />
                  </circle>
                </svg>
              )}
            </div>

            {/* Condition Evaluation Node */}
            <div className={`px-2.5 py-1 rounded-lg text-[9px] font-mono border font-bold ${lightTriggered ? 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-700' : 'bg-white border-slate-200 text-slate-400'}`}>
              {lightTriggered ? 'Kurang Cahaya' : 'Cahaya Cukup'}
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${actuators.growLights ? 'bg-fuchsia-500 w-full' : 'bg-slate-200 w-0'}`} />
            </div>

            {/* Output Actuator Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${actuators.growLights ? 'border-fuchsia-500 bg-fuchsia-5/10 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Alat: Grow Lights</div>
              <div className={`font-bold text-center py-0.5 rounded-lg text-[10px] ${actuators.growLights ? 'bg-fuchsia-100 text-fuchsia-700' : 'bg-slate-100 text-slate-400'}`}>
                {actuators.growLights ? 'MENYALA' : 'SIAGA'}
              </div>
            </div>
          </div>

          {/* FLOW 4: Temp Vent -> Ventilation Vents */}
          <div className="flex items-center justify-between gap-2 relative">
            {/* Input Sensor Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${ventTriggered ? 'border-sky-500 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-sky-600 font-bold uppercase mb-1">Suhu Udara (Vent)</div>
              <div className="text-slate-800 font-bold text-sm flex justify-between">
                <span>{sensors.temperature}°C</span>
                <span className="text-slate-400 text-[10px]">Batas: {thresholds.tempMinVent}°C</span>
              </div>
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${ventTriggered ? 'bg-sky-500 w-full' : 'bg-slate-200 w-0'}`} />
              {ventTriggered && isAutoMode && (
                <svg className="absolute inset-0 w-full h-full overflow-visible">
                  <circle r="3" fill="#0ea5e9" cy="50%" className="animate-pulse">
                    <animate attributeName="cx" from="0%" to="100%" dur="1.3s" repeatCount="indefinite" />
                  </circle>
                </svg>
              )}
            </div>

            {/* Condition Evaluation Node */}
            <div className={`px-2.5 py-1 rounded-lg text-[9px] font-mono border font-bold ${ventTriggered ? 'bg-sky-5 border-sky-200 text-sky-700' : 'bg-white border-slate-200 text-slate-400'}`}>
              {ventTriggered ? 'Butuh Udara Segar' : 'Ventilasi Aman'}
            </div>

            {/* Connection line */}
            <div className="flex-1 h-0.5 relative mx-2 bg-slate-200">
              <div className={`absolute inset-y-0 left-0 transition-all duration-500 ${actuators.ventilation ? 'bg-sky-500 w-full' : 'bg-slate-200 w-0'}`} />
            </div>

            {/* Output Actuator Node */}
            <div className={`w-36 bg-white border p-2.5 rounded-xl text-xs font-mono transition-all duration-300 ${actuators.ventilation ? 'border-sky-500 bg-sky-50/10 shadow-sm' : 'border-slate-200'}`}>
              <div className="text-[9px] text-slate-500 font-bold uppercase mb-1">Alat: Katup Atap</div>
              <div className={`font-bold text-center py-0.5 rounded-lg text-[10px] ${actuators.ventilation ? 'bg-sky-100 text-sky-700' : 'bg-slate-100 text-slate-400'}`}>
                {actuators.ventilation ? 'TERBUKA' : 'TERTUTUP'}
              </div>
            </div>
          </div>

        </div>

        {/* Footer/Workspace telemetry info */}
        <div className="mt-4 pt-3 border-t border-slate-200 flex justify-between items-center text-[9px] font-mono text-slate-400 font-semibold">
          <span>Koneksi Logika: 4/4 Berjalan</span>
          <span className="flex items-center gap-1">
            <Zap size={10} className="text-emerald-600 animate-pulse" />
            Kecepatan eksekusi: 12ms
          </span>
        </div>
      </div>
    </div>
  );
}
