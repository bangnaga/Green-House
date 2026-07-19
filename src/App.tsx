import React, { useState, useEffect, useRef } from 'react';
import { SensorData, AutomationThresholds, CropPreset, SystemLog, Actuators } from './types';
import DigitalTwinVisualizer from './components/DigitalTwinVisualizer';
import NodeRedFlow from './components/NodeRedFlow';
import SensorPanel from './components/SensorPanel';
import ActuatorPanel from './components/ActuatorPanel';
import CropSelector, { CROP_PRESETS } from './components/CropSelector';
import SystemAlerts from './components/SystemAlerts';
import AiAdvisor from './components/AiAdvisor';
import { 
  Sprout, 
  Activity, 
  Settings, 
  Sliders, 
  Clock, 
  BellRing, 
  Bot, 
  AlertOctagon, 
  Play, 
  Pause, 
  RefreshCw,
  Sun,
  Moon
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function App() {
  // 1. Initial Core IoT States
  const [sensors, setSensors] = useState<SensorData>({
    soilMoisture: 52,
    temperature: 24,
    lightIntensity: 2200,
    humidity: 62
  });

  const [thresholds, setThresholds] = useState<AutomationThresholds>({
    soilMoistureMin: 40,
    tempMax: 29,
    lightMin: 1200,
    tempMinVent: 26
  });

  const [manualOverride, setManualOverride] = useState<{
    irrigation: 'auto' | 'on' | 'off';
    exhaustFan: 'auto' | 'on' | 'off';
    growLights: 'auto' | 'on' | 'off';
    ventilation: 'auto' | 'on' | 'off';
  }>({
    irrigation: 'auto',
    exhaustFan: 'auto',
    growLights: 'auto',
    ventilation: 'auto'
  });

  const [selectedCrop, setSelectedCrop] = useState<CropPreset>(CROP_PRESETS[0]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [realTime, setRealTime] = useState<string>('');
  const [uptimeSeconds, setUptimeSeconds] = useState<number>(131422); // Simulated system uptime in seconds
  const [toastAlert, setToastAlert] = useState<{ id: string; message: string; type: 'warning' | 'alert' | 'success' } | null>(null);

  // Keep a running buffer of historical readings for Recharts (last 15 records)
  const [history, setHistory] = useState<any[]>([]);

  // Refs for tracking actuator state changes to prevent spamming logs
  const prevActuatorsRef = useRef<Actuators>({
    irrigation: false,
    exhaustFan: false,
    growLights: false,
    ventilation: false
  });

  // 2. Computed / Derived Actuator States
  const actuators: Actuators = {
    irrigation: manualOverride.irrigation === 'on' 
      ? true 
      : manualOverride.irrigation === 'off' 
        ? false 
        : sensors.soilMoisture < thresholds.soilMoistureMin,
    
    exhaustFan: manualOverride.exhaustFan === 'on' 
      ? true 
      : manualOverride.exhaustFan === 'off' 
        ? false 
        : sensors.temperature > thresholds.tempMax,
    
    growLights: manualOverride.growLights === 'on' 
      ? true 
      : manualOverride.growLights === 'off' 
        ? false 
        : sensors.lightIntensity < thresholds.lightMin,
    
    ventilation: manualOverride.ventilation === 'on' 
      ? true 
      : manualOverride.ventilation === 'off' 
        ? false 
        : sensors.temperature > thresholds.tempMinVent
  };

  // Helper to append logs
  const addLog = (type: SystemLog['type'], message: string) => {
    const timestamp = new Date().toISOString();
    setLogs(prev => [
      {
        id: Math.random().toString(36).substring(7),
        timestamp,
        type,
        message
      },
      ...prev.slice(0, 49) // Keep maximum 50 logs
    ]);
  };

  // 3. Set thresholds to optimal crop preset values
  const applyOptimalCropThresholds = () => {
    setThresholds({
      soilMoistureMin: selectedCrop.optimalSoilMoisture.min,
      tempMax: selectedCrop.optimalTemp.max,
      lightMin: selectedCrop.optimalLight.min,
      tempMinVent: selectedCrop.optimalTemp.min + 3 // Vent opens slightly above minimum temp
    });

    addLog('success', `Parameter IoT dikalibrasi ulang secara otomatis sesuai spesifikasi optimal ${selectedCrop.nameId}.`);
    
    setToastAlert({
      id: Math.random().toString(),
      message: `Konfigurasi IoT berhasil dikalibrasi untuk tanaman ${selectedCrop.nameId}!`,
      type: 'success'
    });
  };

  // 4. Real-time Field Telemetry Drift & Clock Loop
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Tick Real Clock
      const now = new Date();
      setRealTime(now.toLocaleTimeString('id-ID', { hour12: false }));
      
      // 2. Advance Uptime seconds
      setUptimeSeconds(prev => prev + 1);

      // 3. Realistic Closed-loop Physical Drift
      setSensors(prev => {
        let { soilMoisture, temperature, lightIntensity, humidity } = prev;
        const currentHour = now.getHours();
        const isDaytime = currentHour >= 6 && currentHour <= 18;

        // --- A. MOISTURE TELEMETRY ---
        if (actuators.irrigation) {
          soilMoisture = Math.min(100, soilMoisture + 1.2); // Slowly water
        } else {
          // Slow dry out with a minor random noise
          const naturalEvap = (isDaytime ? 0.04 : 0.01) + (Math.random() - 0.5) * 0.02;
          soilMoisture = Math.max(10, soilMoisture - naturalEvap);
        }

        // --- B. TEMPERATURE TELEMETRY ---
        // Natural target ambient based on real time of day
        const ambientTemp = isDaytime ? 28.5 : 19.0;
        if (actuators.exhaustFan) {
          // Cooled down by exhaust fan towards optimal target
          temperature = Math.max(21.5, temperature - 0.3);
        } else {
          // Slow thermal drift towards ambient, grow lights add +0.02
          const target = ambientTemp + (actuators.growLights ? 1.5 : 0);
          const driftSpeed = 0.03;
          temperature += (target - temperature) * driftSpeed + (Math.random() - 0.5) * 0.1;
        }

        // --- C. LIGHT INTENSITY TELEMETRY ---
        let baseLight = 100; // Night ambient
        if (isDaytime) {
          // Curve centered around midday (12:00)
          const midOffset = Math.abs(12 - currentHour);
          baseLight = Math.max(400, 4800 - (midOffset * 650));
        }
        
        if (actuators.growLights) {
          lightIntensity = baseLight + 1500 + (Math.random() - 0.5) * 15;
        } else {
          lightIntensity = baseLight + (Math.random() - 0.5) * 10;
        }
        lightIntensity = Math.min(6500, Math.max(0, lightIntensity));

        // --- D. AIR HUMIDITY TELEMETRY ---
        const targetHum = isDaytime ? 55 : 78;
        if (actuators.irrigation) {
          humidity = Math.min(95, humidity + 0.8);
        } else if (actuators.exhaustFan) {
          humidity = Math.max(40, humidity - 0.6);
        } else {
          humidity += (targetHum - humidity) * 0.05 + (Math.random() - 0.5) * 0.2;
        }

        return {
          soilMoisture: Math.round(soilMoisture * 10) / 10,
          temperature: Math.round(temperature * 10) / 10,
          lightIntensity: Math.round(lightIntensity),
          humidity: Math.round(humidity)
        };
      });

    }, 1000);

    return () => clearInterval(interval);
  }, [actuators]);

  // 5. Track state transition of actuators to append Logs
  useEffect(() => {
    const prev = prevActuatorsRef.current;

    // Irrigation change
    if (actuators.irrigation !== prev.irrigation) {
      const modeText = manualOverride.irrigation !== 'auto' ? 'MANUAL' : 'OTOMATIS';
      if (actuators.irrigation) {
        addLog('action', `[${modeText}] Pompa Irigasi diaktifkan. Memulai penyemprotan air ke petak tanaman.`);
      } else {
        addLog('success', `[${modeText}] Pompa Irigasi dimatikan. Target kelembapan tanah terpenuhi.`);
      }
    }

    // Exhaust fan change
    if (actuators.exhaustFan !== prev.exhaustFan) {
      const modeText = manualOverride.exhaustFan !== 'auto' ? 'MANUAL' : 'OTOMATIS';
      if (actuators.exhaustFan) {
        addLog('action', `[${modeText}] Kipas Exhaust diaktifkan. Membuang udara panas berlebih.`);
      } else {
        addLog('success', `[${modeText}] Kipas Exhaust dimatikan. Suhu udara kembali normal.`);
      }
    }

    // Grow lights change
    if (actuators.growLights !== prev.growLights) {
      const modeText = manualOverride.growLights !== 'auto' ? 'MANUAL' : 'OTOMATIS';
      if (actuators.growLights) {
        addLog('action', `[${modeText}] Lampu Grow Lights diaktifkan. Memasok cahaya tambahan fotosintesis.`);
      } else {
        addLog('success', `[${modeText}] Lampu Grow Lights dimatikan. Cahaya ruangan memadai.`);
      }
    }

    // Ventilation change
    if (actuators.ventilation !== prev.ventilation) {
      const modeText = manualOverride.ventilation !== 'auto' ? 'MANUAL' : 'OTOMATIS';
      if (actuators.ventilation) {
        addLog('action', `[${modeText}] Katup Ventilasi dibuka. Memaksimalkan pertukaran udara alami.`);
      } else {
        addLog('success', `[${modeText}] Katup Ventilasi ditutup untuk menahan kehangatan greenhouse.`);
      }
    }

    // Update the ref
    prevActuatorsRef.current = { ...actuators };

  }, [actuators, manualOverride]);

  // 6. Monitor Crop stress conditions to trigger Floating Alerts / Push Notification
  useEffect(() => {
    // Check ranges every time sensors change
    const soilDry = sensors.soilMoisture < selectedCrop.optimalSoilMoisture.min;
    const tempHot = sensors.temperature > selectedCrop.optimalTemp.max;
    const tempCold = sensors.temperature < selectedCrop.optimalTemp.min;
    const lightLow = sensors.lightIntensity < selectedCrop.optimalLight.min;

    if (soilDry) {
      setToastAlert({
        id: 'soil_moisture_dry',
        message: `⚠️ Kelembapan tanah kritis! (${sensors.soilMoisture}%). Tanaman ${selectedCrop.nameId} membutuhkan air segera.`,
        type: 'alert'
      });
    } else if (tempHot) {
      setToastAlert({
        id: 'temp_heat_stress',
        message: `🔥 Stres Panas! Suhu dalam ruangan mencapai ${sensors.temperature}°C. Kipas Exhaust diaktifkan otomatis.`,
        type: 'alert'
      });
    } else if (tempCold) {
      setToastAlert({
        id: 'temp_cold_stress',
        message: `❄️ Stres Dingin! Suhu turun ke ${sensors.temperature}°C. Katup ventilasi ditutup otomatis.`,
        type: 'warning'
      });
    } else if (lightLow) {
      setToastAlert({
        id: 'light_low_stress',
        message: `☁️ Fotosintesis terganggu. Cahaya redup (${sensors.lightIntensity} lux). Mengaktifkan grow lights otomatis.`,
        type: 'warning'
      });
    } else {
      setToastAlert(null);
    }
  }, [sensors, selectedCrop]);

  // 7. Tick historical state for chart log (last 15 records)
  useEffect(() => {
    setHistory(prev => {
      const timeLabel = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      const newRecord = {
        time: timeLabel,
        moisture: sensors.soilMoisture,
        temperature: sensors.temperature,
        light: sensors.lightIntensity,
        humidity: sensors.humidity
      };
      return [...prev, newRecord].slice(-15);
    });
  }, [sensors]);

  // Clear toast alert
  const dismissToast = () => {
    setToastAlert(null);
  };

  const getToastBg = (type: string) => {
    if (type === 'alert') return 'bg-rose-50 border-rose-200 text-rose-900 shadow-xl';
    if (type === 'warning') return 'bg-amber-50 border-amber-200 text-amber-900 shadow-xl';
    return 'bg-emerald-50 border-emerald-200 text-emerald-900 shadow-xl';
  };

  // Check if a specific sensor is within optimal crop bounds
  const checkOptimal = (val: number, min: number, max: number) => {
    return val >= min && val <= max;
  };

  const isSoilOptimal = checkOptimal(sensors.soilMoisture, selectedCrop.optimalSoilMoisture.min, selectedCrop.optimalSoilMoisture.max);
  const isTempOptimal = checkOptimal(sensors.temperature, selectedCrop.optimalTemp.min, selectedCrop.optimalTemp.max);
  const isLightOptimal = checkOptimal(sensors.lightIntensity, selectedCrop.optimalLight.min, selectedCrop.optimalLight.max);
  const isHumidityOptimal = checkOptimal(sensors.humidity, selectedCrop.optimalHumidity.min, selectedCrop.optimalHumidity.max);

  // Helper to format system uptime
  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}j ${mins}m ${secs}d`;
  };

  return (
    <div className="min-h-screen bg-[#f3f8f4] text-slate-700 flex flex-col font-sans relative selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Dynamic Push Notification Overlay Toast Banner */}
      {toastAlert && (
        <div className="fixed top-6 right-6 z-50 max-w-sm animate-bounce" id="floating-push-notification">
          <div className={`p-4 rounded-2xl border flex items-start gap-3 shadow-xl backdrop-blur-md ${getToastBg(toastAlert.type)}`}>
            <div className="shrink-0 mt-0.5">
              {toastAlert.type === 'alert' ? (
                <AlertOctagon className="text-rose-600 animate-pulse" size={18} />
              ) : toastAlert.type === 'warning' ? (
                <BellRing className="text-amber-600 animate-pulse" size={18} />
              ) : (
                <Sprout className="text-emerald-600 animate-bounce" size={18} />
              )}
            </div>
            <div className="flex-1">
              <span className="text-[9px] font-mono uppercase tracking-widest font-bold text-slate-500">PEMBERITAHUAN SISTEM</span>
              <p className="text-xs leading-relaxed mt-1 font-semibold text-slate-800">{toastAlert.message}</p>
            </div>
            <button 
              onClick={dismissToast} 
              className="text-xs font-semibold text-slate-600 hover:text-emerald-600 px-1.5 py-0.5 rounded hover:bg-slate-200/50 transition-colors shrink-0 cursor-pointer"
              id="dismiss-push-alert"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Main Curved Dashboard Top Branding Header */}
      <header className="border-b border-emerald-100 bg-white/95 backdrop-blur-md px-6 py-4 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-50 border border-emerald-100 rounded-xl shadow-sm flex items-center justify-center">
            <Sprout className="text-emerald-600 animate-pulse" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-1.5 py-0.2 bg-emerald-100 text-emerald-800 border border-emerald-200/50 text-[9px] font-mono rounded-md font-bold uppercase tracking-wider">HMI GREENHOUSE SYSTEM</span>
              <span className="text-xs font-mono text-slate-400">Terminal Kiosk v2.0</span>
            </div>
            <h1 className="text-xl font-serif italic text-emerald-950 tracking-tight flex items-center gap-1 mt-0.5">
              Dashboard Kontrol & Monitoring Area Greenhouse
            </h1>
          </div>
        </div>

        {/* Global Real-time HMI Info Center */}
        <div className="flex flex-wrap items-center gap-3 select-none">
          {/* Uptime Badge */}
          <div className="flex items-center gap-1.5 bg-slate-50 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-mono text-slate-700 shadow-sm">
            <Activity size={14} className="text-slate-500 animate-pulse" />
            <span className="text-slate-500">Uptime:</span>
            <span className="font-bold text-slate-800">{formatUptime(uptimeSeconds)}</span>
          </div>

          {/* Localized Clock */}
          <div className="flex items-center gap-2 bg-emerald-50/50 px-3.5 py-2 rounded-xl border border-emerald-100/40 text-xs font-mono text-slate-700 shadow-sm">
            <Clock size={14} className="text-emerald-600" />
            <span className="text-slate-500">Pukul:</span>
            <span className="font-bold text-slate-800">{realTime || 'Memuat...'}</span>
            {new Date().getHours() >= 6 && new Date().getHours() <= 18 ? (
              <Sun size={12} className="text-amber-500 animate-spin-slow" />
            ) : (
              <Moon size={12} className="text-sky-600" />
            )}
          </div>

          {/* RTU Connectivity Dot */}
          <div className="flex items-center gap-2 bg-emerald-50/50 px-3.5 py-2 rounded-xl border border-emerald-100/40 text-xs font-mono text-slate-700 shadow-sm">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            <span className="text-slate-500 font-bold text-emerald-800">GATEWAY ONLINE</span>
          </div>
        </div>
      </header>

      {/* ========================================================= */}
      {/* KIOSK MODE: Specially crafted high-contrast touch screen   */}
      {/* ========================================================= */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 flex flex-col gap-6">
        
        {/* Welcome alert bar for operator safety / context */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-5 shadow-sm flex flex-col md:flex-row justify-between items-center gap-4 animate-fade-in">
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
              <Sprout className="text-emerald-600" size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-emerald-950 font-serif italic">Sistem Pemantauan Greenhouse Aktif</h4>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Terminal ini dikonfigurasi untuk pemantauan lapangan langsung. Parameter otomatis menjaga lingkungan tumbuh optimal untuk tanaman <b className="text-emerald-800">{selectedCrop.nameId}</b>.
              </p>
            </div>
          </div>
          
          <div className="flex gap-2.5 shrink-0 w-full md:w-auto">
            <button 
              onClick={applyOptimalCropThresholds}
              className="flex-1 md:flex-none px-4 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200/60 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer shadow-sm"
            >
              Kalibrasi Ulang Parameter
            </button>
          </div>
        </div>

        {/* Full-width CCTV Command Center Viewport */}
        <div className="w-full">
          <DigitalTwinVisualizer 
            sensors={sensors}
            actuators={actuators}
            selectedCrop={selectedCrop}
          />
        </div>

        {/* Core Control Grid below CCTV */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* COLUMN 1: CALIBRATION & ANALYTICS (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Operator Setpoint / Calibration Panel */}
            <SensorPanel 
              sensors={sensors}
              thresholds={thresholds}
              setThresholds={setThresholds}
              selectedCrop={selectedCrop}
            />

            {/* Real-time Analytical Trend Graphs */}
            <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm flex flex-col justify-between min-h-[300px]">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <span className="text-[10px] font-mono text-emerald-600 uppercase tracking-[0.2em] font-bold">Monitor Grafik</span>
                  <h4 className="text-sm font-serif italic text-emerald-950 mt-0.5">Tren Kondisi Lapangan Terkini</h4>
                </div>
                <div className="flex gap-3 text-[9px] font-mono text-slate-400">
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-blue-500" /> Tanah</span>
                  <span className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-teal-500" /> Suhu</span>
                </div>
              </div>

              <div className="h-44 w-full text-xs">
                {history.length < 2 ? (
                  <div className="h-full flex items-center justify-center text-slate-400 text-xs font-mono animate-pulse">
                    Mengumpulkan data sensor... (memerlukan 2+ detik)
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={history} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorMoisture" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#14b8a6" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#14b8a6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.6} />
                      <XAxis dataKey="time" stroke="#94a3b8" fontSize={9} />
                      <YAxis stroke="#94a3b8" fontSize={9} />
                      <Tooltip contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e2e8f0', borderRadius: '12px', color: '#1e293b' }} />
                      <Area type="monotone" dataKey="moisture" name="Kelembapan (%)" stroke="#3b82f6" strokeWidth={1.5} fillOpacity={1} fill="url(#colorMoisture)" />
                      <Area type="monotone" dataKey="temperature" name="Suhu (°C)" stroke="#14b8a6" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTemp)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>
          </div>

          {/* COLUMN 2: CROP SELECTION & PHYSICAL RELAYS (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Crop Selector Panel */}
            <CropSelector 
              selectedCrop={selectedCrop}
              setSelectedCrop={setSelectedCrop}
              sensors={sensors}
              onApplyOptimalThresholds={applyOptimalCropThresholds}
            />

            {/* Tactile Relay Override controllers */}
            <ActuatorPanel 
              actuators={actuators}
              manualOverride={manualOverride}
              setManualOverride={setManualOverride}
            />
          </div>

          {/* COLUMN 3: AGRONOMY HUB & GEMINI AI EXPERT (lg:col-span-4) */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Gemini AI Expert System */}
            <div className="flex-1 flex flex-col">
              <AiAdvisor 
                sensors={sensors}
                actuators={actuators}
                thresholds={thresholds}
                selectedCrop={selectedCrop}
              />
            </div>
          </div>

        </div>

        {/* Bottom Log stream block in Kiosk */}
        <div className="bg-white border border-emerald-100 rounded-3xl p-6 shadow-sm">
          <SystemAlerts 
            logs={logs}
            clearLogs={() => setLogs([])}
          />
        </div>

      </main>

      {/* BOTTOM FOOTER: Branding and global telemetry summaries */}
      <footer className="border-t border-emerald-100 bg-white p-6 shadow-md mt-6">
        <div className="max-w-7xl w-full mx-auto text-center pt-4 text-[10px] font-mono text-slate-400 uppercase tracking-widest">
          Sistem HMI Gateway Kebun Kaca Pintar Terintegrasi © 2026 • Semua Jaringan Alat Aktif & Tersinkronisasi
        </div>
      </footer>
    </div>
  );
}
