import React from 'react';
import { Actuators } from '../types';
import { Droplets, Wind, Sun, Key, Sliders, ToggleLeft, ToggleRight, Radio } from 'lucide-react';

interface ActuatorPanelProps {
  actuators: Actuators;
  manualOverride: {
    irrigation: 'auto' | 'on' | 'off';
    exhaustFan: 'auto' | 'on' | 'off';
    growLights: 'auto' | 'on' | 'off';
    ventilation: 'auto' | 'on' | 'off';
  };
  setManualOverride: React.Dispatch<React.SetStateAction<{
    irrigation: 'auto' | 'on' | 'off';
    exhaustFan: 'auto' | 'on' | 'off';
    growLights: 'auto' | 'on' | 'off';
    ventilation: 'auto' | 'on' | 'off';
  }>>;
}

export default function ActuatorPanel({
  actuators,
  manualOverride,
  setManualOverride
}: ActuatorPanelProps) {
  const toggleOverride = (key: keyof typeof manualOverride, value: 'auto' | 'on' | 'off') => {
    setManualOverride(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const items = [
    {
      key: 'irrigation' as const,
      label: 'Pompa Irigasi',
      desc: 'Menyiram air ke tanah pertanian',
      icon: <Droplets className={actuators.irrigation ? "text-blue-600 animate-bounce" : "text-slate-400"} size={20} />,
      status: actuators.irrigation,
      activeBg: 'bg-blue-50/50 border-blue-200 text-blue-800',
    },
    {
      key: 'exhaustFan' as const,
      label: 'Kipas Exhaust',
      desc: 'Membuang udara panas ke luar',
      icon: <Wind className={actuators.exhaustFan ? "text-emerald-600 animate-spin" : "text-slate-400"} style={{ animationDuration: '3s' }} size={20} />,
      status: actuators.exhaustFan,
      activeBg: 'bg-emerald-50/50 border-emerald-200 text-emerald-800',
    },
    {
      key: 'growLights' as const,
      label: 'Lampu Tambahan',
      desc: 'Spektrum cahaya fotosintesis',
      icon: <Sun className={actuators.growLights ? "text-fuchsia-600 animate-pulse" : "text-slate-400"} size={20} />,
      status: actuators.growLights,
      activeBg: 'bg-fuchsia-50/50 border-fuchsia-200 text-fuchsia-800',
    },
    {
      key: 'ventilation' as const,
      label: 'Katup Ventilasi',
      desc: 'Membuka kaca samping gedung',
      icon: <Sliders className={actuators.ventilation ? "text-sky-600" : "text-slate-400"} size={20} />,
      status: actuators.ventilation,
      activeBg: 'bg-sky-50/50 border-sky-200 text-sky-800',
    }
  ];

  return (
    <div className="bg-white border border-emerald-100 rounded-3xl p-6 h-full flex flex-col justify-between shadow-sm" id="actuator-panel-container">
      <div>
        <div className="flex justify-between items-center mb-5">
          <div>
            <span className="text-[10px] uppercase tracking-[0.3em] text-emerald-700 font-bold font-mono">Kontrol Aktuator</span>
            <h3 className="text-lg font-serif italic text-emerald-950 tracking-tight mt-0.5">Pengendali Alat Fisik</h3>
          </div>
        </div>

        {/* Actuator list with sub-controls */}
        <div className="space-y-4">
          {items.map(item => {
            const currentMode = manualOverride[item.key];
            return (
              <div 
                key={item.key} 
                className={`p-4 rounded-2xl border transition-all duration-350 ${item.status ? `${item.activeBg} shadow-sm` : 'bg-slate-50 border-slate-150'}`}
              >
                {/* Header details */}
                <div className="flex justify-between items-start mb-3">
                  <div className="flex gap-3 items-center">
                    <div className={`p-2.5 rounded-xl ${item.status ? 'bg-white' : 'bg-slate-200/40'}`}>
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">{item.label}</h4>
                      <p className="text-[9px] text-slate-400 font-mono italic mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  {/* Status Lamp */}
                  <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200/80">
                    <div className={`w-1.5 h-1.5 rounded-full ${item.status ? 'bg-emerald-600 animate-pulse' : 'bg-slate-300'}`} />
                    <span className="text-[10px] font-mono font-bold text-slate-600">{item.status ? 'AKTIF' : 'MATI'}</span>
                  </div>
                </div>

                {/* Sub-modes control switches */}
                <div className="grid grid-cols-3 gap-1.5 bg-slate-200/40 p-1 rounded-xl border border-slate-200/20">
                  <button
                    onClick={() => toggleOverride(item.key, 'auto')}
                    className={`py-1 px-1.5 rounded-lg text-[9px] font-mono font-bold transition-colors flex items-center justify-center gap-1 cursor-pointer ${currentMode === 'auto' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    id={`actuator-${item.key}-auto`}
                  >
                    <Radio size={9} /> AUTO
                  </button>
                  <button
                    onClick={() => toggleOverride(item.key, 'on')}
                    className={`py-1 px-1.5 rounded-lg text-[9px] font-mono font-bold transition-colors cursor-pointer ${currentMode === 'on' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    id={`actuator-${item.key}-on`}
                  >
                    PAKSA ON
                  </button>
                  <button
                    onClick={() => toggleOverride(item.key, 'off')}
                    className={`py-1 px-1.5 rounded-lg text-[9px] font-mono font-bold transition-colors cursor-pointer ${currentMode === 'off' ? 'bg-slate-400 text-white shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
                    id={`actuator-${item.key}-off`}
                  >
                    PAKSA OFF
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5 p-3 bg-emerald-50 border border-emerald-100 rounded-2xl text-[9px] text-emerald-800 font-mono leading-relaxed italic">
        🛠️ <b>Keterangan Mode:</b> <span className="text-emerald-700 font-bold">AUTO</span> memantau batas sensor secara otomatis, sedangkan <span className="text-amber-600 font-bold">PAKSA ON</span> dan <span className="text-slate-500 font-bold">PAKSA OFF</span> memaksa status alat secara manual tanpa dipengaruhi oleh sensor.
      </div>
    </div>
  );
}
