import React, { useState, useEffect } from 'react';
import { SensorData, Actuators, CropPreset } from '../types';
import { 
  Camera, 
  Maximize2, 
  RefreshCw, 
  Settings, 
  Plus, 
  Trash2, 
  X, 
  Save, 
  Activity, 
  MapPin, 
  Thermometer, 
  Droplet, 
  Sun, 
  Wind,
  RotateCcw,
  Cpu,
  Code,
  Copy,
  Check,
  Download,
  Info
} from 'lucide-react';

interface DigitalTwinVisualizerProps {
  sensors: SensorData;
  actuators: Actuators;
  selectedCrop?: CropPreset;
}

export interface Hotspot {
  id: string;
  x: number; // percentage (0 - 100)
  y: number; // percentage (0 - 100)
  label: string;
  type: 'temp' | 'moisture' | 'light' | 'humidity';
}

export interface CameraFeed {
  id: string;
  name: string;
  location: string;
  imageUrl: string;
  hotspots: Hotspot[];
}

const DEFAULT_FEEDS: CameraFeed[] = [
  {
    id: 'cam-01',
    name: 'CAM 01 - AREA VEGETATIF UTAMA',
    location: 'Rumah Kaca Baris A - Semai Herba',
    imageUrl: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80',
    hotspots: [
      { id: 'spot-1-1', x: 25, y: 45, label: 'Sensor S01 (Kelembapan Tanah)', type: 'moisture' },
      { id: 'spot-1-2', x: 50, y: 30, label: 'Sensor T01 (Suhu Udara)', type: 'temp' },
      { id: 'spot-1-3', x: 75, y: 25, label: 'Sensor L01 (Intensitas Lux)', type: 'light' },
    ]
  },
  {
    id: 'cam-02',
    name: 'CAM 02 - PANEL HIDROPONIK VERTIKAL',
    location: 'Rumah Kaca Baris B - Sayuran Daun',
    imageUrl: 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1200&q=80',
    hotspots: [
      { id: 'spot-2-1', x: 35, y: 35, label: 'Sensor S02 (Kelembapan Tanah)', type: 'moisture' },
      { id: 'spot-2-2', x: 65, y: 50, label: 'Sensor H02 (Kelembapan Udara)', type: 'humidity' },
      { id: 'spot-2-3', x: 45, y: 20, label: 'Sensor T02 (Suhu Udara)', type: 'temp' },
    ]
  },
  {
    id: 'cam-03',
    name: 'CAM 03 - EKSTERNAL & INFRASTRUKTUR',
    location: 'Koridor Distribusi & Atap Kaca',
    imageUrl: 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80',
    hotspots: [
      { id: 'spot-3-1', x: 50, y: 50, label: 'Sensor Suhu Atap', type: 'temp' },
      { id: 'spot-3-2', x: 30, y: 60, label: 'Intensitas Cahaya Surya', type: 'light' },
    ]
  }
];

export default function DigitalTwinVisualizer({ sensors, actuators, selectedCrop }: DigitalTwinVisualizerProps) {
  const getMoistureStatus = () => {
    const min = selectedCrop?.optimalSoilMoisture.min ?? 50;
    const max = selectedCrop?.optimalSoilMoisture.max ?? 80;
    const val = Math.round(sensors.soilMoisture);
    if (val < min) return { text: 'STRES KERING', isOpt: false, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20 border' };
    if (val > max) return { text: 'TERLALU BASAH', isOpt: false, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20 border' };
    return { text: 'OPTIMAL', isOpt: true, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border' };
  };

  const getTempStatus = () => {
    const min = selectedCrop?.optimalTemp.min ?? 18;
    const max = selectedCrop?.optimalTemp.max ?? 30;
    const val = sensors.temperature;
    if (val < min) return { text: 'DINGIN', isOpt: false, color: 'text-sky-400 bg-sky-500/10 border-sky-500/20 border' };
    if (val > max) return { text: 'STRES PANAS', isOpt: false, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20 border' };
    return { text: 'OPTIMAL', isOpt: true, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border' };
  };

  const getLightStatus = () => {
    const min = selectedCrop?.optimalLight.min ?? 1000;
    const max = selectedCrop?.optimalLight.max ?? 4500;
    const val = sensors.lightIntensity;
    if (val < min) return { text: 'REDUP', isOpt: false, color: 'text-amber-400 bg-amber-500/10 border-amber-500/20 border' };
    if (val > max) return { text: 'SANGAT TERANG', isOpt: false, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20 border' };
    return { text: 'OPTIMAL', isOpt: true, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border' };
  };

  const getHumidityStatus = () => {
    const min = selectedCrop?.optimalHumidity.min ?? 50;
    const max = selectedCrop?.optimalHumidity.max ?? 80;
    const val = Math.round(sensors.humidity);
    if (val < min) return { text: 'STRES KERING', isOpt: false, color: 'text-rose-400 bg-rose-500/10 border-rose-500/20 border' };
    if (val > max) return { text: 'STRES BASAH', isOpt: false, color: 'text-blue-400 bg-blue-500/10 border-blue-500/20 border' };
    return { text: 'OPTIMAL', isOpt: true, color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 border' };
  };

  const renderDigitalTwinSchematic = () => {
    if (activeCam === 'cam-01') {
      return (
        <svg className="absolute inset-0 w-full h-full bg-slate-950 font-mono text-white select-none" viewBox="0 0 800 500" preserveAspectRatio="none">
          <defs>
            <pattern id="grid-c1" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="1" />
            </pattern>
            <linearGradient id="purpleGlow-c1" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#8b5cf6" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0" />
            </linearGradient>
            <radialGradient id="mistGlow-c1">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.7" />
              <stop offset="40%" stopColor="#0ea5e9" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-c1)" />

          {/* Technical Blueprint Border/HUD info */}
          <rect x="10" y="10" width="780" height="480" fill="none" stroke="rgba(16, 185, 129, 0.15)" strokeWidth="1" strokeDasharray="5,5" />
          <path d="M 10 30 L 30 10 M 770 10 L 790 30 M 790 470 L 770 490 M 30 490 L 10 470" stroke="rgba(16, 185, 129, 0.3)" strokeWidth="1.5" />

          {/* Title and Grid Marks */}
          <text x="35" y="45" className="text-[10px] fill-emerald-500 font-bold tracking-wider">HMI VEGETATIVE TWIN MODEL [V-01]</text>
          <text x="765" y="45" className="text-[9px] fill-slate-500 text-right font-bold" textAnchor="end">SYS_STATUS: ONLINE</text>

          {/* MAIN SCHEMA - 2x Growing Tables */}
          <g transform="translate(40, 50)">
            {/* Table A (Left/Bottom) */}
            <g transform="translate(60, 200)">
              {/* Table Structure */}
              <polygon points="0,40 180,-50 440,30 260,120" fill="#0f172a" stroke="#10b981" strokeWidth="1.5" opacity="0.8" />
              <polygon points="0,40 0,60 260,140 260,120" fill="#020617" stroke="#10b981" strokeWidth="1" />
              <polygon points="440,30 440,50 260,140 260,120" fill="#1e293b" stroke="#10b981" strokeWidth="1" />

              {/* Plant Rows Inside Table A */}
              <g transform="translate(70, -10)">
                {[...Array(5)].map((_, i) => (
                  <g key={`sprout-a-${i}`} transform={`translate(${i * 45}, ${i * 15})`}>
                    {/* Hydroponic NFT Channel */}
                    <polygon points="0,0 20,-10 60,10 40,20" fill="#1e293b" stroke="#334155" strokeWidth="0.5" />
                    {/* Small Green Sprouts */}
                    <circle cx="30" cy="5" r="8" fill="#10b981" opacity="0.3" className="animate-pulse" />
                    <path d="M 30,10 Q 30,0 35,-5 M 30,5 Q 26,0 24,-2" stroke="#4ade80" strokeWidth="2.5" fill="none" strokeLinecap="round" />
                  </g>
                ))}
              </g>

              {/* Soil moisture visual indicator overlay */}
              <text x="5" y="105" className="text-[8px] fill-blue-400 font-bold">SEN_S01: {Math.round(sensors.soilMoisture)}% RH</text>
            </g>

            {/* Table B (Right/Top) */}
            <g transform="translate(240, 90)">
              {/* Table Structure */}
              <polygon points="0,40 180,-50 440,30 260,120" fill="#0f172a" stroke="#059669" strokeWidth="1.5" opacity="0.8" />
              <polygon points="0,40 0,60 260,140 260,120" fill="#020617" stroke="#059669" strokeWidth="1" />
              <polygon points="440,30 440,50 260,140 260,120" fill="#1e293b" stroke="#059669" strokeWidth="1" />

              {/* Plant Rows Inside Table B */}
              <g transform="translate(60, -5)">
                {[...Array(4)].map((_, i) => (
                  <g key={`sprout-b-${i}`} transform={`translate(${i * 55}, ${i * 18})`}>
                    <polygon points="0,0 25,-12 70,12 45,24" fill="#1e293b" stroke="#334155" strokeWidth="0.5" />
                    {/* Larger Sprouts */}
                    <circle cx="35" cy="6" r="10" fill="#10b981" opacity="0.4" className="animate-pulse" />
                    <path d="M 35,12 Q 35,-3 42,-8 M 35,5 Q 28,-1 25,-3" stroke="#22c55e" strokeWidth="3" fill="none" strokeLinecap="round" />
                  </g>
                ))}
              </g>
            </g>

            {/* Overhead LED Grow Lights Overlay */}
            {actuators.growLights && (
              <g>
                {/* Neon Wash */}
                <polygon points="60,80 500,-100 700,50 260,230" fill="url(#purpleGlow-c1)" />
                {/* Physical Fixtures */}
                <line x1="200" y1="50" x2="480" y2="150" stroke="#f43f5e" strokeWidth="10" strokeLinecap="round" opacity="0.9" className="animate-pulse" />
                <line x1="120" y1="120" x2="400" y2="220" stroke="#ec4899" strokeWidth="10" strokeLinecap="round" opacity="0.9" />
                {/* Rays */}
                <path d="M 200,50 L 100,250 M 480,150 L 380,350 M 120,120 L 20,320 M 400,220 L 300,420" stroke="#f43f5e" strokeWidth="1.5" strokeDasharray="3,6" opacity="0.5" />
              </g>
            )}

            {/* Automated Irrigation Misting Rails */}
            {actuators.irrigation && (
              <g>
                {/* Spray tubes */}
                <line x1="100" y1="150" x2="550" y2="320" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
                {/* Animated Misting Nodes */}
                {[...Array(8)].map((_, i) => {
                  const x = 150 + i * 50;
                  const y = 170 + i * 18;
                  return (
                    <g key={`mist-${i}`} transform={`translate(${x}, ${y})`}>
                      <ellipse cx="0" cy="20" rx="25" ry="12" fill="url(#mistGlow-c1)" className="animate-ping" style={{ animationDuration: '2s' }} />
                      <line x1="0" y1="0" x2="-8" y2="25" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.7" className="animate-bounce" />
                      <line x1="0" y1="0" x2="8" y2="25" stroke="#0ea5e9" strokeWidth="1.5" strokeDasharray="2,2" opacity="0.7" className="animate-bounce" />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Big Ventilation Exhaust Fan System */}
            <g transform="translate(620, 80)">
              <circle cx="50" cy="50" r="48" fill="#1e293b" stroke="#10b981" strokeWidth="2.5" />
              <circle cx="50" cy="50" r="44" fill="#020617" stroke="#10b981" strokeWidth="1" strokeDasharray="3,3" />
              <g className={actuators.exhaustFan ? "origin-[50px_50px] animate-spin" : ""} style={{ animationDuration: actuators.exhaustFan ? '0.8s' : '0s' }}>
                <path d="M50,50 L50,12 A12,12 0 0,1 62,24 Z" fill="#10b981" />
                <path d="M50,50 L88,50 A12,12 0 0,1 76,62 Z" fill="#10b981" />
                <path d="M50,50 L50,88 A12,12 0 0,1 38,76 Z" fill="#10b981" />
                <path d="M50,50 L12,50 A12,12 0 0,1 24,38 Z" fill="#10b981" />
              </g>
              <circle cx="50" cy="50" r="10" fill="#1e293b" stroke="#10b981" strokeWidth="1" />
              <text x="50" y="112" className="text-[8px] fill-slate-400 font-bold text-center" textAnchor="middle">
                FAN_M1: {actuators.exhaustFan ? 'RUNNING' : 'OFFLINE'}
              </text>
            </g>
          </g>
        </svg>
      );
    }

    if (activeCam === 'cam-02') {
      return (
        <svg className="absolute inset-0 w-full h-full bg-slate-950 font-mono text-white select-none" viewBox="0 0 800 500" preserveAspectRatio="none">
          <defs>
            <pattern id="grid-c2" width="30" height="30" patternUnits="userSpaceOnUse">
              <path d="M 30 0 L 0 0 0 30" fill="none" stroke="rgba(56, 189, 248, 0.05)" strokeWidth="1" />
            </pattern>
            <linearGradient id="cyanGlow-c2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.3" />
              <stop offset="50%" stopColor="#0284c7" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.3" />
            </linearGradient>
            <linearGradient id="tubeGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#0369a1" stopOpacity="0.2" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-c2)" />

          {/* HUD Tech Border */}
          <rect x="10" y="10" width="780" height="480" fill="none" stroke="rgba(56, 189, 248, 0.15)" strokeWidth="1" strokeDasharray="5,5" />
          <path d="M 10 30 L 30 10 M 770 10 L 790 30 M 790 470 L 770 490 M 30 490 L 10 470" stroke="rgba(56, 189, 248, 0.3)" strokeWidth="1.5" />

          <text x="35" y="45" className="text-[10px] fill-sky-400 font-bold tracking-wider">HMI VERTICAL COLUMNS MODEL [V-02]</text>
          <text x="765" y="45" className="text-[9px] fill-slate-500 text-right font-bold" textAnchor="end">SYS_STATUS: ONLINE</text>

          {/* MAIN SCHEMA - 4x Vertical Hydroponic Towers */}
          <g transform="translate(100, 80)">
            {[...Array(4)].map((_, col) => {
              const xPos = col * 150 + 60;
              return (
                <g key={`tower-${col}`} transform={`translate(${xPos}, 30)`}>
                  {/* Tower Pillar Body */}
                  <rect x="-15" y="0" width="30" height="300" fill="#1e293b" stroke="#38bdf8" strokeWidth="2" rx="4" />
                  <rect x="-10" y="5" width="20" height="290" fill="#0f172a" />

                  {/* Internal water trickling lines */}
                  {actuators.irrigation && (
                    <g opacity="0.8">
                      <line x1="0" y1="10" x2="0" y2="290" stroke="#38bdf8" strokeWidth="3" strokeDasharray="15,25" className="animate-pulse" />
                    </g>
                  )}

                  {/* Growth pockets with crops */}
                  {[...Array(5)].map((_, row) => {
                    const yPos = row * 55 + 25;
                    return (
                      <g key={`pocket-${col}-${row}`} transform={`translate(0, ${yPos})`}>
                        {/* Pocket structure */}
                        <path d="M-18,10 Q0,25 18,10 L12,-2 Q0,5 -12,-2 Z" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                        {/* Leafy greens (lettuce/herbs) */}
                        <g transform="translate(0, -3)">
                          <circle cx="0" cy="0" r="14" fill="#22c55e" opacity="0.35" className="animate-pulse" />
                          <path d="M 0,0 C -10,-12 -25,-5 -15,5 C -25,15 -10,18 0,10 C 10,18 25,15 15,5 C 25,-5 10,-12 0,0" fill="#4ade80" stroke="#15803d" strokeWidth="1" />
                        </g>
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* Side grow light bars glowing daylight white */}
            {actuators.growLights && (
              <g>
                <rect x="0" y="20" width="30" height="320" fill="url(#cyanGlow-c2)" opacity="0.4" className="animate-pulse" />
                <rect x="560" y="20" width="30" height="320" fill="url(#cyanGlow-c2)" opacity="0.4" className="animate-pulse" />

                <rect x="-10" y="20" width="8" height="310" fill="url(#tubeGlow)" stroke="#38bdf8" strokeWidth="1.5" rx="3" />
                <rect x="590" y="20" width="8" height="310" fill="url(#tubeGlow)" stroke="#38bdf8" strokeWidth="1.5" rx="3" />
              </g>
            )}
          </g>
        </svg>
      );
    }

    if (activeCam === 'cam-03') {
      const sunOpacity = Math.min(1.0, Math.max(0.1, sensors.lightIntensity / 5000));
      return (
        <svg className="absolute inset-0 w-full h-full bg-slate-950 font-mono text-white select-none" viewBox="0 0 800 500" preserveAspectRatio="none">
          <defs>
            <pattern id="grid-c3" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(251, 191, 36, 0.04)" strokeWidth="1" />
            </pattern>
            <radialGradient id="sunGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.8" />
              <stop offset="30%" stopColor="#f59e0b" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid-c3)" />

          {/* HUD Border */}
          <rect x="10" y="10" width="780" height="480" fill="none" stroke="rgba(251, 191, 36, 0.15)" strokeWidth="1" strokeDasharray="5,5" />
          <path d="M 10 30 L 30 10 M 770 10 L 790 30 M 790 470 L 770 490 M 30 490 L 10 470" stroke="rgba(251, 191, 36, 0.3)" strokeWidth="1.5" />

          <text x="35" y="45" className="text-[10px] fill-amber-400 font-bold tracking-wider">HMI STRUCTURAL & ROOF TWIN MODEL [V-03]</text>
          <text x="765" y="45" className="text-[9px] fill-slate-500 text-right font-bold" textAnchor="end">SYS_STATUS: ONLINE</text>

          {/* SUN/LIGHT INTENSITY DISPLAY */}
          <g transform="translate(650, 110)">
            <circle cx="50" cy="50" r="75" fill="url(#sunGlow)" opacity={sunOpacity} className="animate-pulse" />
            <circle cx="50" cy="50" r="28" fill="#fbbf24" stroke="#f59e0b" strokeWidth="2" />
            <text x="50" y="-35" className="text-[8px] fill-amber-300 font-bold text-center" textAnchor="middle">SOLAR_INT: {sensors.lightIntensity.toLocaleString()} LX</text>
          </g>

          {/* MAIN SCHEMA - Cross-Section Structural Rafters */}
          <g transform="translate(100, 150)">
            <line x1="-50" y1="280" x2="650" y2="280" stroke="#475569" strokeWidth="4" />
            <rect x="-50" y="282" width="700" height="3" fill="#1e293b" />

            <line x1="20" y1="280" x2="20" y2="100" stroke="#94a3b8" strokeWidth="3.5" />
            <line x1="580" y1="280" x2="580" y2="100" stroke="#94a3b8" strokeWidth="3.5" />

            <line x1="20" y1="100" x2="300" y2="0" stroke="#94a3b8" strokeWidth="3.5" />
            <line x1="580" y1="100" x2="300" y2="0" stroke="#94a3b8" strokeWidth="3.5" />

            <line x1="20" y1="100" x2="580" y2="100" stroke="#475569" strokeWidth="1.5" strokeDasharray="4,4" />
            <line x1="160" y1="100" x2="300" y2="0" stroke="#475569" strokeWidth="1.5" />
            <line x1="440" y1="100" x2="300" y2="0" stroke="#475569" strokeWidth="1.5" />
            <line x1="300" y1="100" x2="300" y2="0" stroke="#475569" strokeWidth="2" />

            {/* Automated Pivoting Ventilation Skylight Window */}
            <g transform="translate(300, 0)">
              <g className="transition-transform duration-1000" style={{ transform: actuators.exhaustFan ? 'rotate(-30deg)' : 'rotate(0deg)', transformOrigin: '0px 0px' }}>
                <line x1="0" y1="0" x2="140" y2="50" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
                <line x1="10" y1="5" x2="130" y2="48" stroke="#38bdf8" strokeWidth="1" opacity="0.6" />
              </g>
              <text x="145" y="45" className={`text-[8px] font-bold ${actuators.exhaustFan ? 'fill-amber-400' : 'fill-slate-500'}`}>
                {actuators.exhaustFan ? 'VENTILASI: TERBUKA (30°)' : 'VENTILASI: TERTUTUP'}
              </text>
            </g>

            {/* Misting drops from trusses if irrigation is ON */}
            {actuators.irrigation && (
              <g opacity="0.75" className="animate-pulse">
                {[...Array(15)].map((_, i) => {
                  const xVal = 50 + i * 35;
                  return (
                    <g key={`drop-${i}`} transform={`translate(${xVal}, 110)`}>
                      <line x1="0" y1="0" x2="0" y2="120" stroke="#0ea5e9" strokeWidth="1" strokeDasharray="3,15" className="animate-pulse" />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Grow lights beam from truss if Grow Lights is ON */}
            {actuators.growLights && (
              <g opacity="0.25">
                <polygon points="120,105 50,280 190,280" fill="#fbbf24" />
                <polygon points="480,105 410,280 550,280" fill="#fbbf24" />
                <rect x="100" y="100" width="40" height="8" fill="#d97706" />
                <rect x="460" y="100" width="40" height="8" fill="#d97706" />
              </g>
            )}
          </g>
        </svg>
      );
    }

    return null;
  };

  const [cameraFeeds, setCameraFeeds] = useState<CameraFeed[]>(() => {
    const saved = localStorage.getItem('greenhouse_camera_feeds');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validasi: pastikan data berupa array dan setiap kamera memiliki URL gambar yang valid
        if (
          Array.isArray(parsed) && 
          parsed.length > 0 && 
          parsed.every(cam => cam.imageUrl && cam.imageUrl.trim().startsWith('http'))
        ) {
          return parsed;
        }
      } catch (e) {
        console.error('Gagal memuat cameraFeeds dari localStorage', e);
      }
    }
    return DEFAULT_FEEDS;
  });

  const [viewMode, setViewMode] = useState<'photo' | 'schematic' | 'esp32'>(() => {
    const saved = localStorage.getItem('greenhouse_cctv_view_mode');
    return (saved as 'photo' | 'schematic' | 'esp32') || 'photo';
  });

  const [activeCam, setActiveCam] = useState<string>('cam-01');
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [localTime, setLocalTime] = useState<string>('');
  const [lastRefresh, setLastRefresh] = useState<string>('Sekarang');
  const [selectedHotspot, setSelectedHotspot] = useState<string | null>(null);
  
  // Settings Drawer Panel states
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [editingCamId, setEditingCamId] = useState<string>('cam-01');
  const [editingSpotId, setEditingSpotId] = useState<string | null>(null);

  // ESP32 Generator States
  const [espGeneratorMode, setEspGeneratorMode] = useState<'single' | 'multi'>('multi');
  const [espSelectedSensor, setEspSelectedSensor] = useState<'dht' | 'soil' | 'light'>('dht');
  const [espIncludedSensors, setEspIncludedSensors] = useState({
    dht: true,
    soil: true,
    light: true,
  });
  const [espIncludedActuators, setEspIncludedActuators] = useState({
    irrigation: true,
    exhaustFan: true,
    growLights: true,
  });
  const [espWifiSsid, setEspWifiSsid] = useState('Greenhouse_WiFi');
  const [espWifiPass, setEspWifiPass] = useState('12345678');
  const [espMqttBroker, setEspMqttBroker] = useState('broker.emqx.io');
  const [espMqttTopic, setEspMqttTopic] = useState('greenhouse/telemetry');
  const [espUseMqtt, setEspUseMqtt] = useState(true);
  const [espPins, setEspPins] = useState({
    dht: 4,
    soil: 32,
    light: 34,
    irrigation: 12,
    exhaustFan: 14,
    growLights: 27,
  });
  const [copied, setCopied] = useState<boolean>(false);
  const [activeSubTab, setActiveSubTab] = useState<'code' | 'wiring'>('code');

  // Save config to local storage
  useEffect(() => {
    localStorage.setItem('greenhouse_camera_feeds', JSON.stringify(cameraFeeds));
  }, [cameraFeeds]);

  useEffect(() => {
    localStorage.setItem('greenhouse_cctv_view_mode', viewMode);
  }, [viewMode]);

  // Live CCTV Clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toISOString().replace('T', ' ').substring(0, 19);
      setLocalTime(formatted);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentFeed = cameraFeeds.find(cam => cam.id === activeCam) || cameraFeeds[0];
  const editingCam = cameraFeeds.find(cam => cam.id === editingCamId) || cameraFeeds[0];
  const activeSpot = editingCam.hotspots.find(s => s.id === editingSpotId) || null;

  // Real-time Field value calculation with realistic camera offset logic
  const getHotspotValue = (type: 'temp' | 'moisture' | 'light' | 'humidity', camId: string) => {
    const offset = camId === 'cam-02' ? 2.5 : camId === 'cam-03' ? -1.8 : 0;
    switch (type) {
      case 'moisture':
        return `${Math.min(100, Math.max(0, Math.round(sensors.soilMoisture + offset)))}% RH`;
      case 'temp':
        return `${(sensors.temperature + (offset * 0.2)).toFixed(1)}°C`;
      case 'light':
        return `${Math.round(Math.max(0, sensors.lightIntensity * (1 + offset * 0.04))).toLocaleString()} Lx`;
      case 'humidity':
        return `${Math.min(100, Math.max(0, Math.round(sensors.humidity + offset * 0.5)))}% RH`;
      default:
        return '';
    }
  };

  const handleRefresh = () => {
    const now = new Date();
    setLastRefresh(now.toLocaleTimeString('id-ID'));
  };

  // Modify camera settings
  const handleUpdateCamField = (field: keyof CameraFeed, value: string) => {
    setCameraFeeds(prev => prev.map(cam => {
      if (cam.id === editingCamId) {
        return { ...cam, [field]: value };
      }
      return cam;
    }));
  };

  // Modify hotspot settings
  const handleUpdateSpotField = (field: keyof Hotspot, value: string | number) => {
    if (!editingSpotId) return;
    setCameraFeeds(prev => prev.map(cam => {
      if (cam.id === editingCamId) {
        return {
          ...cam,
          hotspots: cam.hotspots.map(spot => {
            if (spot.id === editingSpotId) {
              return { ...spot, [field]: value };
            }
            return spot;
          })
        };
      }
      return cam;
    }));
  };

  // Add new hotspot marker to current camera
  const handleAddHotspot = () => {
    const newId = `spot-${editingCamId}-${Date.now()}`;
    const newSpot: Hotspot = {
      id: newId,
      x: 50,
      y: 50,
      label: `Sensor Baru ${editingCam.hotspots.length + 1}`,
      type: 'moisture'
    };

    setCameraFeeds(prev => prev.map(cam => {
      if (cam.id === editingCamId) {
        return {
          ...cam,
          hotspots: [...cam.hotspots, newSpot]
        };
      }
      return cam;
    }));
    setEditingSpotId(newId);
  };

  // Delete hotspot marker
  const handleDeleteHotspot = (id: string) => {
    setCameraFeeds(prev => prev.map(cam => {
      if (cam.id === editingCamId) {
        return {
          ...cam,
          hotspots: cam.hotspots.filter(s => s.id !== id)
        };
      }
      return cam;
    }));
    if (editingSpotId === id) {
      setEditingSpotId(null);
    }
  };

  // Reset to default presets
  const handleResetToDefault = () => {
    if (window.confirm('Apakah Anda yakin ingin menyetel ulang konfigurasi kamera dan penanda ke setelan pabrik?')) {
      setCameraFeeds(DEFAULT_FEEDS);
      setEditingCamId('cam-01');
      setEditingSpotId(null);
      setSelectedHotspot(null);
    }
  };

  const generateEsp32Code = () => {
    const ssid = espWifiSsid || "WiFi_SSID_Anda";
    const pass = espWifiPass || "WiFi_PASSWORD_Anda";
    const mqttBroker = espMqttBroker || "broker.emqx.io";
    const baseTopic = espMqttTopic || "greenhouse/telemetry";

    if (espGeneratorMode === 'single') {
      if (espSelectedSensor === 'dht') {
        return `/*
 * ESP32 - Sensor Suhu & Kelembapan Udara (DHT11/DHT22)
 * Dibuat otomatis oleh AI HMI Greenhouse System
 */

#include "DHT.h"

#define DHTPIN ${espPins.dht}     // Pin yang terhubung ke sensor DHT
#define DHTTYPE DHT22   // Menggunakan DHT22 (Ubah ke DHT11 jika sesuai)

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  Serial.println("Memulai pembacaan sensor DHT...");
  dht.begin();
}

void loop() {
  delay(2000);

  float h = dht.readHumidity();
  float t = dht.readTemperature();

  if (isnan(h) || isnan(t)) {
    Serial.println("Gagal membaca dari sensor DHT!");
    return;
  }

  Serial.print("Kelembapan Udara: ");
  Serial.print(h);
  Serial.print("% \\tSuhu Udara: ");
  Serial.print(t);
  Serial.println(" *C");
}
`;
      } else if (espSelectedSensor === 'soil') {
        return `/*
 * ESP32 - Sensor Kelembapan Tanah (Analog)
 * Dibuat otomatis oleh AI HMI Greenhouse System
 */

#define SOIL_PIN ${espPins.soil} // Pin ADC ESP32 (Gunakan GPIO 32 atau pin analog lainnya)

// Nilai kalibrasi (Silakan kalibrasi dengan mengukur nilai sensor saat kering & basah)
const int DRY_VALUE = 3200; // Nilai saat kering di udara
const int WET_VALUE = 1200; // Nilai saat dimasukkan ke dalam air

void setup() {
  Serial.begin(115200);
  pinMode(SOIL_PIN, INPUT);
  Serial.println("Sistem Sensor Kelembapan Tanah Siap.");
}

void loop() {
  int rawVal = analogRead(SOIL_PIN);
  
  // Mengonversi nilai mentah ADC (0-4095) menjadi persentase kelembapan (0-100%)
  int percentage = map(rawVal, DRY_VALUE, WET_VALUE, 0, 100);
  
  // Membatasi nilai persentase antara 0% dan 100%
  percentage = constrain(percentage, 0, 100);

  Serial.print("Nilai Mentah ADC: ");
  Serial.print(rawVal);
  Serial.print(" -> Kelembapan Tanah: ");
  Serial.print(percentage);
  Serial.println("%");
  
  delay(1000);
}
`;
      } else {
        return `/*
 * ESP32 - Sensor Intensitas Cahaya (LDR Analog)
 * Dibuat otomatis oleh AI HMI Greenhouse System
 */

#define LDR_PIN ${espPins.light} // Pin ADC ESP32 (Gunakan GPIO 34 atau sejenisnya)

void setup() {
  Serial.begin(115200);
  pinMode(LDR_PIN, INPUT);
  Serial.println("Sistem Sensor Intensitas Cahaya (LDR) Siap.");
}

void loop() {
  int rawVal = analogRead(LDR_PIN);
  
  // Mengonversi pembacaan mentah LDR (0-4095) menjadi perkiraan nilai Lux (0 - 5000 Lux)
  // Ini adalah pendekatan perkiraan linier. Kalibrasikan jika memerlukan lux meter presisi.
  float voltase = rawVal * (3.3 / 4095.0);
  float luxVal = map(rawVal, 0, 4095, 0, 5000); // Estimasi kasat mata

  Serial.print("Raw ADC: ");
  Serial.print(rawVal);
  Serial.print(" | Voltase: ");
  Serial.print(voltase);
  Serial.print("V | Perkiraan Cahaya: ");
  Serial.print(luxVal);
  Serial.println(" lux");
  
  delay(1000);
}
`;
      }
    } else {
      // Multi-sensor & Actuator System
      let pinDefs = '';
      let setupPins = '';
      let readLogic = '';
      let controlLogic = '';
      let wifiInclude = '';
      let wifiSetup = '';
      let wifiLoop = '';

      if (espIncludedSensors.dht) {
        pinDefs += `#define DHTPIN ${espPins.dht}\n#define DHTTYPE DHT22\nDHT dht(DHTPIN, DHTTYPE);\n`;
        setupPins += '  dht.begin();\n';
        readLogic += '  float temp = dht.readTemperature();\n  float hum = dht.readHumidity();\n';
      } else {
        readLogic += '  float temp = 27.5; // Dummy jika sensor mati\n  float hum = 65.0;\n';
      }

      if (espIncludedSensors.soil) {
        pinDefs += `#define SOIL_PIN ${espPins.soil}\nconst int DRY_VAL = 3200;\nconst int WET_VAL = 1200;\n`;
        setupPins += '  pinMode(SOIL_PIN, INPUT);\n';
        readLogic += '  int rawSoil = analogRead(SOIL_PIN);\n  int soilMoisture = constrain(map(rawSoil, DRY_VAL, WET_VAL, 0, 100), 0, 100);\n';
      } else {
        readLogic += '  int soilMoisture = 60; // Dummy jika sensor mati\n';
      }

      if (espIncludedSensors.light) {
        pinDefs += `#define LDR_PIN ${espPins.light}\n`;
        setupPins += '  pinMode(LDR_PIN, INPUT);\n';
        readLogic += '  int rawLight = analogRead(LDR_PIN);\n  float lightLux = map(rawLight, 0, 4095, 0, 5000);\n';
      } else {
        readLogic += '  float lightLux = 1500; // Dummy jika sensor mati\n';
      }

      if (espIncludedActuators.irrigation) {
        pinDefs += `#define POMPA_PIN ${espPins.irrigation}\n`;
        setupPins += '  pinMode(POMPA_PIN, OUTPUT);\n  digitalWrite(POMPA_PIN, LOW);\n';
        controlLogic += `  // Kendali Otomatis Pompa Irigasi (Batas Bawah ${selectedCrop?.optimalSoilMoisture.min ?? 50}%)
  if (soilMoisture < ${selectedCrop?.optimalSoilMoisture.min ?? 50}) {
    digitalWrite(POMPA_PIN, HIGH); // Nyalakan Pompa
    Serial.println("POMPA IRIGASI: AKTIF (Tanah Kering)");
  } else if (soilMoisture > ${selectedCrop?.optimalSoilMoisture.max ?? 80}) {
    digitalWrite(POMPA_PIN, LOW);  // Matikan Pompa
    Serial.println("POMPA IRIGASI: NONAKTIF");
  }\n\n`;
      }

      if (espIncludedActuators.exhaustFan) {
        pinDefs += `#define FAN_PIN ${espPins.exhaustFan}\n`;
        setupPins += '  pinMode(FAN_PIN, OUTPUT);\n  digitalWrite(FAN_PIN, LOW);\n';
        controlLogic += `  // Kendali Otomatis Kipas Sirkulasi (Batas Atas ${selectedCrop?.optimalTemp.max ?? 30}°C)
  if (temp > ${selectedCrop?.optimalTemp.max ?? 30}.0) {
    digitalWrite(FAN_PIN, HIGH); // Nyalakan Exhaust Kipas
    Serial.println("KIPAS SIRKULASI: AKTIF (Suhu Panas)");
  } else if (temp < ${selectedCrop?.optimalTemp.min ?? 18}.0) {
    digitalWrite(FAN_PIN, LOW);  // Matikan Kipas
    Serial.println("KIPAS SIRKULASI: NONAKTIF");
  }\n\n`;
      }

      if (espIncludedActuators.growLights) {
        pinDefs += `#define LIGHTS_PIN ${espPins.growLights}\n`;
        setupPins += '  pinMode(LIGHTS_PIN, OUTPUT);\n  digitalWrite(LIGHTS_PIN, LOW);\n';
        controlLogic += `  // Kendali Otomatis Lampu Pendukung Tumbuh (Batas Bawah ${selectedCrop?.optimalLight.min ?? 1000} Lux)
  if (lightLux < ${selectedCrop?.optimalLight.min ?? 1000}) {
    digitalWrite(LIGHTS_PIN, HIGH); // Nyalakan Lampu Grow Lights
    Serial.println("GROW LIGHTS: AKTIF (Cahaya Redup)");
  } else if (lightLux > ${selectedCrop?.optimalLight.max ?? 4500}) {
    digitalWrite(LIGHTS_PIN, LOW);  // Matikan Lampu
    Serial.println("GROW LIGHTS: NONAKTIF");
  }\n\n`;
      }

      if (espUseMqtt) {
        wifiInclude = `#include <WiFi.h>\n#include <PubSubClient.h>\n\nconst char* ssid = "${ssid}";\nconst char* password = "${pass}";\nconst char* mqtt_server = "${mqttBroker}";\nconst char* publish_topic = "${baseTopic}";\n\nWiFiClient espClient;\nPubSubClient client(espClient);\nunsigned long lastMsg = 0;\n`;
        
        wifiSetup = `  // Menghubungkan WiFi & Setup MQTT
  setup_wifi();
  client.setServer(mqtt_server, 1883);
  client.setCallback(callback);\n`;

        wifiLoop = `  if (!client.connected()) {
    reconnect();
  }
  client.loop();\n\n  // Kirim data ke Node-RED / HMI setiap 5 detik
  unsigned long now = millis();
  if (now - lastMsg > 5000) {
    lastMsg = now;
    
    // Menyusun JSON Payload data sensor
    String payload = "{\\"soilMoisture\\":";
    payload += soilMoisture;
    payload += ",\\"temperature\\":";
    payload += temp;
    payload += ",\\"humidity\\":";
    payload += hum;
    payload += ",\\"light\\":";
    payload += lightLux;
    payload += "}";
    
    Serial.print("Mengirim MQTT Payload: ");
    Serial.println(payload);
    client.publish(publish_topic, payload.c_str());
  }\n`;
      }

      return `/*
 * ESP32 - Sistem Kendali Terpadu (Smart Greenhouse & IoT Gateway)
 * Dibuat otomatis oleh AI HMI Greenhouse System
 * Mendukung pembacaan sensor dan pengendalian aktuator otomatis.
 */

${espIncludedSensors.dht ? '#include "DHT.h"\n' : ''}${wifiInclude}
// Konfigurasi Pin-Out ESP32
${pinDefs}
${espUseMqtt ? `
void setup_wifi() {
  delay(10);
  Serial.println();
  Serial.print("Menghubungkan ke ");
  Serial.println(ssid);

  WiFi.begin(ssid, password);

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("");
  Serial.println("WiFi terhubung!");
  Serial.print("IP Address: ");
  Serial.println(WiFi.localIP());
}

void callback(char* topic, byte* message, unsigned int length) {
  Serial.print("Pesan MQTT diterima di topik [");
  Serial.print(topic);
  Serial.print("]: ");
  String messageTemp;
  
  for (int i = 0; i < length; i++) {
    Serial.print((char)message[i]);
    messageTemp += (char)message[i];
  }
  Serial.println();

  // Membaca perintah override manual jika dikirim dari HMI Dashboard
  if (String(topic) == "greenhouse/control/pompa") {
    if (messageTemp == "ON") {
      #ifdef POMPA_PIN
      digitalWrite(POMPA_PIN, HIGH);
      #endif
    } else {
      #ifdef POMPA_PIN
      digitalWrite(POMPA_PIN, LOW);
      #endif
    }
  }
}

void reconnect() {
  while (!client.connected()) {
    Serial.print("Menghubungkan ke MQTT broker...");
    String clientId = "ESP32_Greenhouse_";
    clientId += String(random(0xffff), HEX);
    
    if (client.connect(clientId.c_str())) {
      Serial.println("Terhubung!");
      client.subscribe("greenhouse/control/pompa");
    } else {
      Serial.print("Gagal, rc=");
      Serial.print(client.state());
      Serial.println(" Mencoba lagi dalam 5 detik...");
      delay(5000);
    }
  }
}
` : ''}
void setup() {
  Serial.begin(115200);
  Serial.println("Sistem Smart Greenhouse ESP32 Dimulai...");
  
${setupPins}
${espUseMqtt ? wifiSetup : ''}
}

void loop() {
${espUseMqtt ? wifiLoop : '  // Interval pembacaan sensor setiap 2 detik\n  delay(2000);\n'}
  // 1. Membaca Sensor Lapangan
${readLogic}
  Serial.println("--- SENSOR DATA TELEMETRY ---");
  Serial.print("Suhu: "); Serial.print(temp); Serial.println(" *C");
  Serial.print("Kelem. Udara: "); Serial.print(hum); Serial.println(" %");
  Serial.print("Kelem. Tanah: "); Serial.print(soilMoisture); Serial.println(" %");
  Serial.print("Intensitas Lux: "); Serial.print(lightLux); Serial.println(" lx");

  // 2. Logika Pengendali Aktuator Berdasarkan Ambang Batas Tanaman
${controlLogic}
}
`;
    }
  };

  const handleCopyCode = (codeText: string) => {
    navigator.clipboard.writeText(codeText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCode = (codeText: string) => {
    const element = document.createElement("a");
    const file = new Blob([codeText], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = "Greenhouse_ESP32_Firmware.ino";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const renderESP32CodeGenerator = () => {
    const generatedCode = generateEsp32Code();

    return (
      <div className="absolute inset-0 bg-slate-950 flex flex-col md:flex-row z-40 text-slate-100 overflow-hidden font-sans">
        {/* Left Column: Settings Panel */}
        <div className="w-full md:w-80 border-r border-slate-800 bg-slate-900 flex flex-col h-full shrink-0">
          <div className="p-4 border-b border-slate-800 bg-slate-950 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Cpu size={14} />
            </div>
            <div>
              <h4 className="text-xs font-bold font-mono tracking-wider text-white">KONFIGURASI FIRMWARE</h4>
              <p className="text-[9px] font-mono text-slate-400">Sesuaikan Pin & Fitur ESP32</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs font-mono scrollbar-thin">
            {/* 1. Mode Selector */}
            <div className="space-y-1.5">
              <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Tipe Firmware</label>
              <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setEspGeneratorMode('single')}
                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                    espGeneratorMode === 'single'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Per Sensor
                </button>
                <button
                  onClick={() => setEspGeneratorMode('multi')}
                  className={`py-1.5 px-2 rounded-lg text-[9px] font-bold uppercase transition-all cursor-pointer ${
                    espGeneratorMode === 'multi'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Multi-Sensor
                </button>
              </div>
            </div>

            {/* 2. Sensor Selection */}
            {espGeneratorMode === 'single' ? (
              <div className="space-y-1.5">
                <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Pilih Sensor</label>
                <select
                  value={espSelectedSensor}
                  onChange={(e) => setEspSelectedSensor(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="dht">Suhu & Kelembapan Udara (DHT22)</option>
                  <option value="soil">Kelembapan Tanah Analog (Soil)</option>
                  <option value="light">Intensitas Cahaya Analog (LDR)</option>
                </select>
              </div>
            ) : (
              <div className="space-y-2">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block mb-1.5">Sertakan Sensor</label>
                  <div className="space-y-1.5 bg-slate-950/40 p-2 rounded-xl border border-slate-800/60">
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedSensors.dht}
                        onChange={(e) => setEspIncludedSensors(prev => ({ ...prev, dht: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Suhu & Kelembapan (DHT)
                    </label>
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedSensors.soil}
                        onChange={(e) => setEspIncludedSensors(prev => ({ ...prev, soil: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Kelembapan Tanah
                    </label>
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedSensors.light}
                        onChange={(e) => setEspIncludedSensors(prev => ({ ...prev, light: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Intensitas Cahaya (LDR)
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block mb-1.5">Sertakan Kontrol Relai</label>
                  <div className="space-y-1.5 bg-slate-950/40 p-2 rounded-xl border border-slate-800/60">
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedActuators.irrigation}
                        onChange={(e) => setEspIncludedActuators(prev => ({ ...prev, irrigation: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Pompa Irigasi Otomatis
                    </label>
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedActuators.exhaustFan}
                        onChange={(e) => setEspIncludedActuators(prev => ({ ...prev, exhaustFan: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Kipas Exhaust Otomatis
                    </label>
                    <label className="flex items-center gap-2 text-[10px] cursor-pointer text-slate-300">
                      <input
                        type="checkbox"
                        checked={espIncludedActuators.growLights}
                        onChange={(e) => setEspIncludedActuators(prev => ({ ...prev, growLights: e.target.checked }))}
                        className="rounded border-slate-800 bg-slate-950 text-emerald-500 focus:ring-0"
                      />
                      Grow Lights Otomatis
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* 3. GPIO Pin Mapping */}
            <div className="space-y-2 border-t border-slate-800 pt-3">
              <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Pemetaan Pin ESP32 (GPIO)</label>
              <div className="grid grid-cols-2 gap-2 text-[10px]">
                {(espGeneratorMode === 'single' ? espSelectedSensor === 'dht' : espIncludedSensors.dht) && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">DHT Pin:</span>
                    <input
                      type="number"
                      value={espPins.dht}
                      onChange={(e) => setEspPins(prev => ({ ...prev, dht: parseInt(e.target.value) || 4 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
                {(espGeneratorMode === 'single' ? espSelectedSensor === 'soil' : espIncludedSensors.soil) && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">Soil Pin (ADC):</span>
                    <input
                      type="number"
                      value={espPins.soil}
                      onChange={(e) => setEspPins(prev => ({ ...prev, soil: parseInt(e.target.value) || 32 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
                {(espGeneratorMode === 'single' ? espSelectedSensor === 'light' : espIncludedSensors.light) && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">LDR Pin (ADC):</span>
                    <input
                      type="number"
                      value={espPins.light}
                      onChange={(e) => setEspPins(prev => ({ ...prev, light: parseInt(e.target.value) || 34 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
                {espGeneratorMode === 'multi' && espIncludedActuators.irrigation && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">Pump Pin:</span>
                    <input
                      type="number"
                      value={espPins.irrigation}
                      onChange={(e) => setEspPins(prev => ({ ...prev, irrigation: parseInt(e.target.value) || 12 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
                {espGeneratorMode === 'multi' && espIncludedActuators.exhaustFan && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">Fan Pin:</span>
                    <input
                      type="number"
                      value={espPins.exhaustFan}
                      onChange={(e) => setEspPins(prev => ({ ...prev, exhaustFan: parseInt(e.target.value) || 14 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
                {espGeneratorMode === 'multi' && espIncludedActuators.growLights && (
                  <div>
                    <span className="text-slate-400 block mb-0.5">Lights Pin:</span>
                    <input
                      type="number"
                      value={espPins.growLights}
                      onChange={(e) => setEspPins(prev => ({ ...prev, growLights: parseInt(e.target.value) || 27 }))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* 4. Connectivity Integration */}
            {espGeneratorMode === 'multi' && (
              <div className="space-y-2.5 border-t border-slate-800 pt-3">
                <div className="flex justify-between items-center">
                  <label className="text-[9px] uppercase tracking-wider text-emerald-400 font-bold block">Koneksi IoT & WiFi</label>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={espUseMqtt}
                      onChange={(e) => setEspUseMqtt(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-7 h-4 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-slate-300 after:border-slate-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-600"></div>
                  </label>
                </div>

                {espUseMqtt && (
                  <div className="space-y-1.5 animate-fade-in text-[10px]">
                    <div>
                      <span className="text-slate-400 block mb-0.5">WiFi SSID:</span>
                      <input
                        type="text"
                        value={espWifiSsid}
                        onChange={(e) => setEspWifiSsid(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">WiFi Password:</span>
                      <input
                        type="password"
                        value={espWifiPass}
                        onChange={(e) => setEspWifiPass(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">MQTT Broker:</span>
                      <input
                        type="text"
                        value={espMqttBroker}
                        onChange={(e) => setEspMqttBroker(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                      />
                    </div>
                    <div>
                      <span className="text-slate-400 block mb-0.5">MQTT Topic:</span>
                      <input
                        type="text"
                        value={espMqttTopic}
                        onChange={(e) => setEspMqttTopic(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded px-2 py-1 text-white text-xs focus:outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Code & Wiring IDE */}
        <div className="flex-1 flex flex-col h-full bg-slate-950">
          <div className="px-4 py-2 bg-slate-900 border-b border-slate-800 flex justify-between items-center shrink-0">
            {/* Sub-tabs */}
            <div className="flex gap-1.5 p-0.5 bg-slate-950 border border-slate-800/80 rounded-lg">
              <button
                onClick={() => setActiveSubTab('code')}
                className={`px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  activeSubTab === 'code'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Code size={11} />
                  <span>C++ Firmware</span>
                </div>
              </button>
              <button
                onClick={() => setActiveSubTab('wiring')}
                className={`px-3 py-1 rounded-md text-[10px] font-mono font-bold uppercase transition-all cursor-pointer ${
                  activeSubTab === 'wiring'
                    ? 'bg-emerald-600 text-white shadow'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-1">
                  <Info size={11} />
                  <span>Skema Pin Out</span>
                </div>
              </button>
            </div>

            {/* IDE Toolbar Actions */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleCopyCode(generatedCode)}
                className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-[10px] text-slate-300 hover:text-white rounded-lg font-mono flex items-center gap-1.5 cursor-pointer border border-slate-700/60 transition-colors"
                title="Salin Code"
              >
                {copied ? (
                  <>
                    <Check size={11} className="text-emerald-400" />
                    <span className="text-emerald-400 font-bold">Tersalin!</span>
                  </>
                ) : (
                  <>
                    <Copy size={11} />
                    <span>Salin</span>
                  </>
                )}
              </button>

              <button
                onClick={() => handleDownloadCode(generatedCode)}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-[10px] text-white rounded-lg font-mono font-bold flex items-center gap-1.5 cursor-pointer border border-emerald-500 transition-colors"
                title="Download file .ino"
              >
                <Download size={11} />
                <span>Unduh .ino</span>
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-4 relative font-mono text-[11px] leading-relaxed">
            {activeSubTab === 'code' ? (
              <pre className="text-slate-300 overflow-x-auto select-text scrollbar-thin whitespace-pre h-full">
                <code>
                  {generatedCode.split('\n').map((line, idx) => (
                    <div key={idx} className="flex hover:bg-white/5 px-2 -mx-2">
                      <span className="w-8 text-slate-600 select-none text-right pr-3.5 border-r border-slate-800/40">{idx + 1}</span>
                      <span className="pl-3.5 text-slate-300 font-mono select-text">{line}</span>
                    </div>
                  ))}
                </code>
              </pre>
            ) : (
              // Wiring schematic view table
              <div className="space-y-4 max-w-xl mx-auto p-2 bg-slate-900/40 rounded-2xl border border-slate-800 p-4 animate-fade-in text-slate-300 font-sans">
                <h5 className="text-sm font-bold text-emerald-400 border-b border-slate-800 pb-1.5 font-mono flex items-center gap-1.5">
                  <Activity size={13} className="text-emerald-400" />
                  PANDUAN PEMASANGAN PIN ESP32
                </h5>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Hubungkan pin fisik sensor dan relay Anda ke papan mikrokontroler ESP32 berdasarkan konfigurasi pin di panel kiri Anda:
                </p>

                <div className="overflow-hidden border border-slate-800 rounded-xl">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="bg-slate-900 text-slate-400 border-b border-slate-800">
                        <th className="p-2.5 font-bold">Komponen</th>
                        <th className="p-2.5 font-bold">Pin Sensor/Relay</th>
                        <th className="p-2.5 font-bold">Pin ESP32 (GPIO)</th>
                        <th className="p-2.5 font-bold">Deskripsi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40 text-slate-300">
                      {(espGeneratorMode === 'single' ? espSelectedSensor === 'dht' : espIncludedSensors.dht) && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Sensor DHT22 (Suhu/Humi)</td>
                          <td className="p-2.5">SDA / OUT</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.dht}</td>
                          <td className="p-2.5 text-slate-400">Gunakan resistor pull-up 10k ke VCC 3.3V</td>
                        </tr>
                      )}
                      {(espGeneratorMode === 'single' ? espSelectedSensor === 'soil' : espIncludedSensors.soil) && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Soil Moisture Sensor</td>
                          <td className="p-2.5">A0 (Analog Out)</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.soil}</td>
                          <td className="p-2.5 text-slate-400">Masukkan ke ADC pin 1 (Rekomendasi 32-35)</td>
                        </tr>
                      )}
                      {(espGeneratorMode === 'single' ? espSelectedSensor === 'light' : espIncludedSensors.light) && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Sensor LDR (Cahaya)</td>
                          <td className="p-2.5">A0 (Analog Out)</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.light}</td>
                          <td className="p-2.5 text-slate-400">Membaca resistansi LDR dengan pembagi tegangan</td>
                        </tr>
                      )}
                      {espGeneratorMode === 'multi' && espIncludedActuators.irrigation && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Pompa Irigasi (Relay)</td>
                          <td className="p-2.5">IN (Trigger)</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.irrigation}</td>
                          <td className="p-2.5 text-slate-400">Relay Pompa Air 5V/12V DC</td>
                        </tr>
                      )}
                      {espGeneratorMode === 'multi' && espIncludedActuators.exhaustFan && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Kipas Sirkulasi (Relay)</td>
                          <td className="p-2.5">IN (Trigger)</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.exhaustFan}</td>
                          <td className="p-2.5 text-slate-400">Mengontrol Exhaust fan untuk mendinginkan sirkulasi</td>
                        </tr>
                      )}
                      {espGeneratorMode === 'multi' && espIncludedActuators.growLights && (
                        <tr className="border-b border-slate-800/30">
                          <td className="p-2.5 font-bold text-white">Grow Lights (Relay)</td>
                          <td className="p-2.5">IN (Trigger)</td>
                          <td className="p-2.5 text-emerald-400 font-bold">GPIO {espPins.growLights}</td>
                          <td className="p-2.5 text-slate-400">Nyalakan grow lights ketika intensitas cahaya rendah</td>
                        </tr>
                      )}
                      <tr className="bg-slate-900/20 text-[10px] text-slate-500">
                        <td className="p-2.5 font-bold">Pin Daya (Semua)</td>
                        <td className="p-2.5">VCC & GND</td>
                        <td className="p-2.5">3.3V / Vin & GND</td>
                        <td className="p-2.5">Pastikan ground tersambung secara bersamaan (Common GND)</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div className="p-3 bg-emerald-950/20 border border-emerald-900/40 rounded-xl text-xs flex gap-2.5 text-emerald-300">
                  <div className="shrink-0 mt-0.5">ℹ️</div>
                  <div className="leading-relaxed">
                    <span className="font-bold block mb-0.5">Tips Pemasangan:</span>
                    ESP32 bekerja pada logika <span className="font-bold text-emerald-400">3.3V</span>. Pastikan semua modul relay dan sensor terhubung dengan aman. Gunakan common GND untuk menyatukan semua referensi tegangan.
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div 
      className={`relative border rounded-3xl p-6 overflow-hidden flex flex-col gap-4 shadow-sm bg-white border-emerald-100 transition-all duration-300 ${
        isFullscreen ? 'fixed inset-4 z-50 bg-slate-900 border-none shadow-2xl h-full' : 'h-auto z-10'
      }`} 
      id="digital-twin-container"
    >
      {/* CCTV static scanline effect overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(240,253,244,0)_50%,_rgba(200,230,210,0.06)_50%)] bg-[length:100%_4px] pointer-events-none opacity-20 z-20" />

      {/* Header Info */}
      <div className="flex justify-between items-start mb-4 z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold font-mono text-emerald-700">
              CCTV LAPANGAN • MONITOR UTAMA
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </span>
          </div>
          <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Pantauan Gambar & Hotspot Lapangan</h3>
        </div>

        {/* Action Controls for HMI Screen */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 shadow-inner z-10">
          <div className="flex bg-slate-200/60 p-0.5 rounded-lg border border-slate-300/40 select-none">
            <button
              onClick={() => setViewMode('photo')}
              className={`px-2.5 py-1 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'photo'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Foto Feed
            </button>
            <button
              onClick={() => setViewMode('schematic')}
              className={`px-2.5 py-1 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'schematic'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Digital Twin
            </button>
            <button
              onClick={() => setViewMode('esp32')}
              className={`px-2.5 py-1 rounded-md text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                viewMode === 'esp32'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-800'
              }`}
            >
              Kode ESP32
            </button>
          </div>
          <div className="h-4 w-[1px] bg-slate-300" />
          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-white transition-all cursor-pointer flex items-center gap-1"
            title="Konfigurasi Penanda & Gambar"
            id="btn-open-cctv-settings"
          >
            <Settings size={14} className="animate-spin-slow" />
            <span className="text-[9px] font-mono font-bold uppercase tracking-wider hidden sm:inline">Setelan</span>
          </button>
          <div className="h-4 w-[1px] bg-slate-300" />
          <button
            onClick={handleRefresh}
            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-white transition-all cursor-pointer"
            title="Segarkan Kamera"
          >
            <RefreshCw size={14} />
          </button>
          <button
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-white transition-all cursor-pointer"
            title="Layar Penuh"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>

      {/* Camera Selection Tab Row */}
      <div className="flex gap-2 mb-3 overflow-x-auto pb-1 z-10 scrollbar-none" id="camera-tabs">
        {cameraFeeds.map(cam => (
          <button
            key={cam.id}
            onClick={() => {
              setActiveCam(cam.id);
              setSelectedHotspot(null);
            }}
            className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold transition-all shrink-0 cursor-pointer border flex items-center gap-1.5 ${
              activeCam === cam.id
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Camera size={12} />
            {cam.id.toUpperCase()}: {cam.name.replace(/^CAM \d+ - /, '')}
          </button>
        ))}
      </div>

      {/* Main CCTV Feed Screen Viewport */}
      <div className="relative w-full h-[460px] md:h-[520px] rounded-2xl overflow-hidden border border-slate-200 shadow-inner group">
        
        {viewMode === 'esp32' ? (
          renderESP32CodeGenerator()
        ) : viewMode === 'schematic' ? (
          renderDigitalTwinSchematic()
        ) : (
          <img 
            src={currentFeed.imageUrl} 
            alt={currentFeed.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-102"
            referrerPolicy="no-referrer"
          />
        )}

        {viewMode !== 'esp32' && (
          <>
            {/* Dark Vignette / Contrast Shading */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-slate-950/30 pointer-events-none" />

            {/* Live OSD Overlay Text */}
            <div className="absolute top-3 left-3 bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10 text-white font-mono text-[9px] flex flex-col gap-0.5 select-none z-10 shadow-sm">
              <span className="font-bold text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse shrink-0" />
                {currentFeed.name}
              </span>
              <span className="text-white/70 flex items-center gap-1 mt-0.5">
                <MapPin size={9} className="text-slate-400" />
                {currentFeed.location}
              </span>
            </div>

            {/* Live Clock Stamp in bottom corner */}
            <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2.5 py-1.5 rounded-lg border border-white/10 text-white font-mono text-[9px] flex flex-col items-end gap-0.5 select-none z-10 shadow-sm">
              <span className="font-bold text-slate-300">REC • LIVE HMI</span>
              <span className="text-white/50 text-[8px]">{localTime || 'Memuat waktu...'}</span>
            </div>

            {/* Floating Telemetry HUD Overlay (Live Core Sensor Statuses) */}
            <div className="absolute top-18 left-3 right-3 grid grid-cols-2 md:grid-cols-4 gap-2.5 z-30 select-none">
              {/* Card 1: Soil Moisture */}
              {(() => {
                const status = getMoistureStatus();
                return (
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5 text-white shadow-md hover:bg-slate-950/90 transition-all">
                    <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/30">
                      <Droplet size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block">Moisture Tanah</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs font-extrabold font-mono tracking-tight">{Math.round(sensors.soilMoisture)}%</span>
                        <span className={`text-[7px] font-bold font-mono px-1 rounded-sm shrink-0 ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      <span className="text-[7px] font-mono text-slate-500 block">Target: {selectedCrop?.optimalSoilMoisture.min}-{selectedCrop?.optimalSoilMoisture.max}%</span>
                    </div>
                  </div>
                );
              })()}

              {/* Card 2: Temperature */}
              {(() => {
                const status = getTempStatus();
                return (
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5 text-white shadow-md hover:bg-slate-950/90 transition-all">
                    <div className="p-1.5 bg-amber-500/20 text-amber-400 rounded-lg border border-amber-500/30">
                      <Thermometer size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block">Suhu Udara</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs font-extrabold font-mono tracking-tight">{sensors.temperature.toFixed(1)}°C</span>
                        <span className={`text-[7px] font-bold font-mono px-1 rounded-sm shrink-0 ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      <span className="text-[7px] font-mono text-slate-500 block">Target: {selectedCrop?.optimalTemp.min}-{selectedCrop?.optimalTemp.max}°C</span>
                    </div>
                  </div>
                );
              })()}

              {/* Card 3: Light Intensity */}
              {(() => {
                const status = getLightStatus();
                return (
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5 text-white shadow-md hover:bg-slate-950/90 transition-all">
                    <div className="p-1.5 bg-yellow-500/20 text-yellow-400 rounded-lg border border-yellow-500/30">
                      <Sun size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block">Cahaya</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs font-extrabold font-mono tracking-tight text-yellow-300">{sensors.lightIntensity.toLocaleString()} lx</span>
                        <span className={`text-[7px] font-bold font-mono px-1 rounded-sm shrink-0 ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      <span className="text-[7px] font-mono text-slate-500 block">Target: {selectedCrop?.optimalLight.min}-{selectedCrop?.optimalLight.max} lx</span>
                    </div>
                  </div>
                );
              })()}

              {/* Card 4: Air Humidity */}
              {(() => {
                const status = getHumidityStatus();
                return (
                  <div className="bg-slate-950/80 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-2.5 text-white shadow-md hover:bg-slate-950/90 transition-all">
                    <div className="p-1.5 bg-teal-500/20 text-teal-400 rounded-lg border border-teal-500/30">
                      <Wind size={14} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[8px] font-mono uppercase tracking-wider text-slate-400 block">Kelembapan Udara</span>
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-xs font-extrabold font-mono tracking-tight">{Math.round(sensors.humidity)}%</span>
                        <span className={`text-[7px] font-bold font-mono px-1 rounded-sm shrink-0 ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      <span className="text-[7px] font-mono text-slate-500 block">Target: {selectedCrop?.optimalHumidity.min}-{selectedCrop?.optimalHumidity.max}%</span>
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Interactive Sensor Hotspots overlaid directly on the image */}
            <div className="absolute inset-0">
              {currentFeed.hotspots.map((spot) => {
                const isSelected = selectedHotspot === spot.label;
                const spotVal = getHotspotValue(spot.type, currentFeed.id);

                return (
                  <div
                    key={spot.id}
                    className="absolute transition-all duration-300 -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                  >
                    <button
                      onClick={() => setSelectedHotspot(isSelected ? null : spot.label)}
                      className={`w-6.5 h-6.5 rounded-full flex items-center justify-center border-2 shadow-lg transition-all animate-bounce cursor-pointer ${
                        isSelected 
                          ? 'bg-emerald-600 border-white text-white scale-125 ring-4 ring-emerald-500/30' 
                          : 'bg-black/75 border-emerald-400 text-emerald-400 hover:bg-emerald-600 hover:text-white'
                      }`}
                      title={`Klik untuk info: ${spot.label}`}
                    >
                      {spot.type === 'temp' && <Thermometer size={10} />}
                      {spot.type === 'moisture' && <Droplet size={10} />}
                      {spot.type === 'light' && <Sun size={10} />}
                      {spot.type === 'humidity' && <Wind size={10} />}
                    </button>

                    {/* Hotspot Speech-bubble Tooltip */}
                    {(isSelected || !selectedHotspot) && (
                      <div className={`absolute left-1/2 -translate-x-1/2 bottom-8 bg-black/90 backdrop-blur-md border border-white/15 px-2.5 py-1.5 rounded-xl text-[9px] font-mono text-white whitespace-nowrap shadow-xl pointer-events-none transition-all ${
                        isSelected ? 'opacity-100 scale-100 z-30' : 'opacity-0 scale-95 group-hover:opacity-75 group-hover:scale-100'
                      }`}>
                        <div className="font-bold text-slate-300">{spot.label}</div>
                        <div className="text-emerald-400 font-bold mt-0.5 text-[11px]">{spotVal}</div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Selected Hotspot Bottom Info Drawer (Displays telemetry analysis of that hotspot) */}
            {selectedHotspot && (
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-md border border-emerald-200 p-3 rounded-xl z-20 shadow-lg flex items-center justify-between gap-3 animate-fade-in text-slate-800">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600 border border-emerald-100 shrink-0">
                    <Activity size={14} className="animate-pulse" />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[9px] uppercase tracking-wider font-mono text-slate-400 font-bold block">Status Node Sensor Lapangan</span>
                    <p className="text-xs font-bold text-slate-800 truncate">{selectedHotspot}</p>
                    <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                      Pembacaan: <span className="font-bold text-emerald-700">
                        {getHotspotValue(currentFeed.hotspots.find(s => s.label === selectedHotspot)?.type || 'moisture', currentFeed.id)}
                      </span> • Kualitas Sinyal Gateway: <span className="text-emerald-600 font-bold">100% (Sangat Baik)</span>
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedHotspot(null)}
                  className="px-2 py-1 text-[9px] font-mono font-bold text-slate-400 hover:text-slate-600 border border-slate-200 rounded hover:bg-slate-50 cursor-pointer shrink-0"
                >
                  TUTUP
                </button>
              </div>
            )}

            {/* Live Actuators Overlay Panel on bottom right corner */}
            <div className="absolute bottom-3 right-3 bg-slate-900/80 backdrop-blur-md px-3 py-2.5 rounded-xl border border-white/10 text-[9px] font-mono text-white flex flex-col gap-1.5 shadow-md select-none">
              <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold pb-1 border-b border-white/5">Status Relai RTU</span>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-300">Irigasi Pompa:</span>
                <span className={`px-1 rounded-sm font-bold ${actuators.irrigation ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' : 'bg-slate-800 text-slate-500'}`}>
                  {actuators.irrigation ? 'AKTIF' : 'SIAGA'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-300">Kipas Sirkulasi:</span>
                <span className={`px-1 rounded-sm font-bold ${actuators.exhaustFan ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-slate-800 text-slate-500'}`}>
                  {actuators.exhaustFan ? 'AKTIF' : 'SIAGA'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-slate-300">Grow Lights:</span>
                <span className={`px-1 rounded-sm font-bold ${actuators.growLights ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-500'}`}>
                  {actuators.growLights ? 'AKTIF' : 'SIAGA'}
                </span>
              </div>
            </div>
          </>
        )}

        {/* Dynamic configurations Slide-down Drawer Overlay */}
        {isSettingsOpen && (
          <div className="absolute inset-0 bg-slate-950/95 backdrop-blur-md z-40 p-4 flex flex-col justify-between text-white overflow-y-auto">
            <div className="flex flex-col h-full justify-between">
              
              {/* Header */}
              <div className="flex justify-between items-center border-b border-white/10 pb-2.5 mb-3 shrink-0">
                <div className="flex items-center gap-2">
                  <Settings className="text-emerald-400 animate-spin-slow" size={16} />
                  <h4 className="font-serif italic text-sm text-slate-100">Setelan Kamera & Hotspot</h4>
                </div>
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-all cursor-pointer"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Grid content */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto pr-1">
                
                {/* COLUMN A: Camera Tab Settings */}
                <div className="space-y-3.5">
                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                      Pilih Tab Kamera untuk Diedit
                    </label>
                    <select
                      value={editingCamId}
                      onChange={(e) => {
                        setEditingCamId(e.target.value);
                        setEditingSpotId(null);
                      }}
                      className="w-full bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                    >
                      {cameraFeeds.map(c => (
                        <option key={c.id} value={c.id}>{c.id.toUpperCase()}: {c.name.replace(/^CAM \d+ - /, '')}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                      Nama Tampilan Kamera
                    </label>
                    <input
                      type="text"
                      value={editingCam.name}
                      onChange={(e) => handleUpdateCamField('name', e.target.value)}
                      className="w-full bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none"
                      placeholder="CAM XX - AREA"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                      Lokasi Lapangan
                    </label>
                    <input
                      type="text"
                      value={editingCam.location}
                      onChange={(e) => handleUpdateCamField('location', e.target.value)}
                      className="w-full bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block mb-1">
                      URL Gambar (Masukan Link Still Image)
                    </label>
                    <input
                      type="text"
                      value={editingCam.imageUrl}
                      onChange={(e) => handleUpdateCamField('imageUrl', e.target.value)}
                      className="w-full bg-slate-900 border border-white/15 rounded-xl px-2.5 py-1.5 text-xs font-mono text-slate-300 focus:outline-none"
                    />
                  </div>

                  {/* Preset library */}
                  <div>
                    <label className="text-[8px] font-mono uppercase tracking-wider text-slate-500 font-bold block mb-1">
                      Preset Gambar Premium (Unsplash)
                    </label>
                    <div className="grid grid-cols-2 gap-1.5 text-[8px] font-mono">
                      <button
                        onClick={() => handleUpdateCamField('imageUrl', 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=1200&q=80')}
                        className="p-1 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-left truncate cursor-pointer"
                      >
                        🌱 Semai Herba (Greenhouse)
                      </button>
                      <button
                        onClick={() => handleUpdateCamField('imageUrl', 'https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=1200&q=80')}
                        className="p-1 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-left truncate cursor-pointer"
                      >
                        🥬 Selada Hidroponik
                      </button>
                      <button
                        onClick={() => handleUpdateCamField('imageUrl', 'https://images.unsplash.com/photo-1550989460-0adf9ea622e2?auto=format&fit=crop&w=1200&q=80')}
                        className="p-1 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-left truncate cursor-pointer"
                      >
                        🧪 Vertical Growing Lab
                      </button>
                      <button
                        onClick={() => handleUpdateCamField('imageUrl', 'https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?auto=format&fit=crop&w=1200&q=80')}
                        className="p-1 bg-slate-900 hover:bg-slate-800 border border-white/5 rounded-lg text-left truncate cursor-pointer"
                      >
                        🏡 Outdoor Glass Roof
                      </button>
                    </div>
                  </div>
                </div>

                {/* COLUMN B: Markers list & positioning */}
                <div className="space-y-3.5 border-l border-white/10 pl-0 md:pl-4">
                  <div className="flex justify-between items-center">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-slate-400 font-bold block">
                      Hotspot Sensor Lapangan
                    </label>
                    <button
                      onClick={handleAddHotspot}
                      className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors"
                    >
                      <Plus size={10} /> Tambah Marker
                    </button>
                  </div>

                  <div className="max-h-[140px] overflow-y-auto space-y-1.5 border border-white/5 p-1.5 rounded-xl bg-slate-900/30">
                    {editingCam.hotspots.length === 0 ? (
                      <p className="text-[9px] font-mono text-slate-500 text-center py-4 italic">Belum ada marker untuk kamera ini.</p>
                    ) : (
                      editingCam.hotspots.map(spot => (
                        <div
                          key={spot.id}
                          onClick={() => setEditingSpotId(spot.id)}
                          className={`w-full p-2 rounded-lg border text-left font-mono text-[9px] flex justify-between items-center transition-all cursor-pointer ${
                            editingSpotId === spot.id
                              ? 'bg-emerald-950/60 border-emerald-500 text-emerald-300'
                              : 'bg-slate-900/50 border-white/5 hover:border-white/10 text-slate-300'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-bold truncate">{spot.label || 'Tanpa Label'}</div>
                            <div className="text-slate-400 text-[8px] mt-0.5">Tipe: {spot.type} • Pos: ({spot.x}%, {spot.y}%)</div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteHotspot(spot.id);
                            }}
                            className="p-1 hover:bg-rose-950 hover:text-rose-400 rounded text-slate-500 transition-colors cursor-pointer shrink-0 ml-2"
                            title="Hapus Marker"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Positioning Sliders */}
                  {activeSpot && (
                    <div className="p-2.5 bg-slate-900 border border-white/10 rounded-xl space-y-2.5 animate-fade-in">
                      <div className="text-[8px] font-mono text-emerald-400 font-bold border-b border-white/5 pb-0.5 uppercase">
                        Posisi & Nama Penanda
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-[8px] font-mono text-slate-400 block mb-0.5">Nama Label</label>
                          <input
                            type="text"
                            value={activeSpot.label}
                            onChange={(e) => handleUpdateSpotField('label', e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded px-2 py-1 text-[9px] font-mono text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="text-[8px] font-mono text-slate-400 block mb-0.5">Tipe Sensor</label>
                          <select
                            value={activeSpot.type}
                            onChange={(e) => handleUpdateSpotField('type', e.target.value)}
                            className="w-full bg-slate-950 border border-white/10 rounded px-1.5 py-1 text-[9px] font-mono text-white focus:outline-none"
                          >
                            <option value="moisture">Kelembapan Tanah</option>
                            <option value="temp">Suhu Udara</option>
                            <option value="light">Intensitas Cahaya</option>
                            <option value="humidity">Kelembapan Udara</option>
                          </select>
                        </div>
                      </div>

                      {/* Coordinates Sliders */}
                      <div className="grid grid-cols-2 gap-3.5">
                        <div>
                          <div className="flex justify-between text-[8px] font-mono text-slate-400 mb-0.5">
                            <span>Sumbu X (Horisontal)</span>
                            <span className="text-emerald-400 font-bold">{activeSpot.x}%</span>
                          </div>
                          <input
                            type="range"
                            min="2"
                            max="98"
                            value={activeSpot.x}
                            onChange={(e) => handleUpdateSpotField('x', Number(e.target.value))}
                            className="w-full h-1 bg-slate-950 rounded-full appearance-none accent-emerald-500 cursor-pointer"
                          />
                        </div>
                        <div>
                          <div className="flex justify-between text-[8px] font-mono text-slate-400 mb-0.5">
                            <span>Sumbu Y (Vertikal)</span>
                            <span className="text-emerald-400 font-bold">{activeSpot.y}%</span>
                          </div>
                          <input
                            type="range"
                            min="2"
                            max="98"
                            value={activeSpot.y}
                            onChange={(e) => handleUpdateSpotField('y', Number(e.target.value))}
                            className="w-full h-1 bg-slate-950 rounded-full appearance-none accent-emerald-500 cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>

              {/* Save / Reset actions */}
              <div className="border-t border-white/10 pt-2.5 mt-3 flex justify-between items-center shrink-0">
                <button
                  onClick={handleResetToDefault}
                  className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-white/5 rounded-lg text-[9px] font-mono font-bold transition-colors cursor-pointer flex items-center gap-1"
                >
                  <RotateCcw size={10} />
                  Reset Bawaan
                </button>

                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white border border-emerald-500 rounded-lg text-[9px] font-mono font-bold flex items-center gap-1 transition-colors cursor-pointer shadow-md"
                >
                  <Save size={10} /> Selesai & Simpan
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
