export interface SensorData {
  soilMoisture: number; // %
  temperature: number;  // °C
  lightIntensity: number; // lux
  humidity: number;     // %
}

export interface Actuators {
  irrigation: boolean;
  exhaustFan: boolean;
  growLights: boolean;
  ventilation: boolean;
}

export interface AutomationThresholds {
  soilMoistureMin: number; // Trigger irrigation when below
  tempMax: number;         // Trigger exhaust fan when above
  lightMin: number;        // Trigger grow lights when below
  tempMinVent: number;     // Trigger close ventilation when below, open when above
}

export interface CropPreset {
  id: string;
  name: string;
  nameId: string;
  optimalSoilMoisture: { min: number; max: number };
  optimalTemp: { min: number; max: number };
  optimalLight: { min: number; max: number }; // lux
  optimalHumidity: { min: number; max: number };
}

export interface SystemLog {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'alert' | 'action';
  message: string;
}

export interface AdvisorResponse {
  analysis: string;
  suggestions: string[];
  optimalAction: string;
}
