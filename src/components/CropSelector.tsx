import React from 'react';
import { CropPreset, SensorData } from '../types';
import { Target, CheckCircle2, ChevronRight, Settings } from 'lucide-react';

export const CROP_PRESETS: CropPreset[] = [
  {
    id: 'tomat',
    name: 'Tomat (Solanum lycopersicum)',
    nameId: 'Tomat',
    optimalSoilMoisture: { min: 50, max: 70 },
    optimalTemp: { min: 20, max: 28 },
    optimalLight: { min: 2000, max: 4500 },
    optimalHumidity: { min: 55, max: 70 }
  },
  {
    id: 'selada',
    name: 'Selada (Lactuca sativa)',
    nameId: 'Selada',
    optimalSoilMoisture: { min: 65, max: 80 },
    optimalTemp: { min: 15, max: 22 },
    optimalLight: { min: 1200, max: 2500 },
    optimalHumidity: { min: 60, max: 75 }
  },
  {
    id: 'stroberi',
    name: 'Stroberi (Fragaria × ananassa)',
    nameId: 'Stroberi',
    optimalSoilMoisture: { min: 60, max: 75 },
    optimalTemp: { min: 16, max: 24 },
    optimalLight: { min: 2500, max: 4000 },
    optimalHumidity: { min: 60, max: 70 }
  },
  {
    id: 'cabai',
    name: 'Cabai Merah (Capsicum annuum)',
    nameId: 'Cabai',
    optimalSoilMoisture: { min: 45, max: 65 },
    optimalTemp: { min: 22, max: 32 },
    optimalLight: { min: 3000, max: 5500 },
    optimalHumidity: { min: 50, max: 65 }
  }
];

interface CropSelectorProps {
  selectedCrop: CropPreset;
  setSelectedCrop: (crop: CropPreset) => void;
  sensors: SensorData;
  onApplyOptimalThresholds: () => void;
}

export default function CropSelector({
  selectedCrop,
  setSelectedCrop,
  sensors,
  onApplyOptimalThresholds
}: CropSelectorProps) {
  // Check if a specific sensor is within optimal crop bounds
  const checkOptimal = (val: number, min: number, max: number) => {
    return val >= min && val <= max;
  };

  const isSoilOptimal = checkOptimal(sensors.soilMoisture, selectedCrop.optimalSoilMoisture.min, selectedCrop.optimalSoilMoisture.max);
  const isTempOptimal = checkOptimal(sensors.temperature, selectedCrop.optimalTemp.min, selectedCrop.optimalTemp.max);
  const isLightOptimal = checkOptimal(sensors.lightIntensity, selectedCrop.optimalLight.min, selectedCrop.optimalLight.max);
  const isHumidityOptimal = checkOptimal(sensors.humidity, selectedCrop.optimalHumidity.min, selectedCrop.optimalHumidity.max);
  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 h-full flex flex-col justify-between shadow-sm" id="crop-selector-container">
      <div>
        <div className="flex justify-between items-center mb-5">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-700 font-bold font-mono">Pusat Agronomi</span>
            <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Pemilihan Jenis Tanaman</h3>
          </div>
        </div>

        {/* Crop Selection Grid */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          {CROP_PRESETS.map((crop) => {
            const isSelected = crop.id === selectedCrop.id;
            return (
              <button
                key={crop.id}
                onClick={() => setSelectedCrop(crop)}
                className={`p-3.5 rounded-2xl border text-left transition-all duration-300 flex flex-col justify-between h-20 cursor-pointer ${
                  isSelected 
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-900 shadow-sm' 
                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`}
                id={`crop-select-${crop.id}`}
              >
                <span className="text-xs font-bold leading-tight block">{crop.nameId}</span>
                <span className="text-[9px] font-mono opacity-60 mt-1 italic line-clamp-1">{crop.name.split(' (')[1]?.replace(')', '') || crop.name}</span>
              </button>
            );
          })}
        </div>

        {/* Optimal Range Visual Checklist */}
        <div className="bg-emerald-50/40 rounded-2xl p-4 border border-emerald-100/50 mb-5">
          <div className="text-[10px] font-mono text-emerald-800/60 uppercase tracking-widest mb-3 flex items-center justify-between">
            <span className="font-bold">Analisis Parameter Tumbuh</span>
            <span className="text-emerald-700 font-bold font-serif italic">{selectedCrop.nameId}</span>
          </div>

          <div className="space-y-3">
            {/* 1. Soil */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Kelembapan Tanah:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-600 font-semibold">{selectedCrop.optimalSoilMoisture.min}% - {selectedCrop.optimalSoilMoisture.max}%</span>
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold border ${isSoilOptimal ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'}`}>
                  {isSoilOptimal ? 'OPTIMAL' : 'STRES'}
                </span>
              </div>
            </div>

            {/* 2. Temperature */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Suhu Udara:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-600 font-semibold">{selectedCrop.optimalTemp.min}°C - {selectedCrop.optimalTemp.max}°C</span>
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold border ${isTempOptimal ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'}`}>
                  {isTempOptimal ? 'OPTIMAL' : 'STRES'}
                </span>
              </div>
            </div>

            {/* 3. Light */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Cahaya Matahari:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-600 font-semibold">{selectedCrop.optimalLight.min.toLocaleString()} - {selectedCrop.optimalLight.max.toLocaleString()} lx</span>
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold border ${isLightOptimal ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'}`}>
                  {isLightOptimal ? 'OPTIMAL' : 'STRES'}
                </span>
              </div>
            </div>

            {/* 4. Humidity */}
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500 font-medium">Kelembapan Udara:</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] text-slate-600 font-semibold">{selectedCrop.optimalHumidity.min}% - {selectedCrop.optimalHumidity.max}%</span>
                <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold border ${isHumidityOptimal ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200 animate-pulse'}`}>
                  {isHumidityOptimal ? 'OPTIMAL' : 'STRES'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Button to Automatically Sync/Calibrate Thresholds to This Crop */}
      <button
        onClick={onApplyOptimalThresholds}
        className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-mono text-xs rounded-2xl transition-colors border border-emerald-500/25 shadow-sm cursor-pointer font-bold"
        id="btn-calibrate-crop"
      >
        <Settings size={14} className="animate-spin-slow" />
        <span>Kalibrasi Otomatis Batas IoT</span>
      </button>
    </div>
  );
}
