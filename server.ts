import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Google Gen AI
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY environment variable is not set. AI Advisor will run in mock fallback mode.");
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });
};

// API: Advisor using Gemini
app.post("/api/advisor", async (req, res) => {
  try {
    const { cropName, sensors, actuators, thresholds, optimalRanges } = req.body;

    if (!cropName || !sensors || !actuators || !thresholds) {
      return res.status(400).json({ error: "Missing required parameters (cropName, sensors, actuators, thresholds)" });
    }

    const ai = getAiClient();
    if (!ai) {
      // Fallback response when API key is missing
      return res.json({
        analysis: `[Mock AI Mode] Kondisi tanaman ${cropName} saat ini: Kelembapan tanah berada di angka ${sensors.soilMoisture}%, Suhu ${sensors.temperature}°C, dan Intensitas Cahaya ${sensors.lightIntensity} lux. Sistem otomasi aktif dan memantau parameter ini secara real-time.`,
        suggestions: [
          "Pastikan sensor diletakkan di area representatif tanaman untuk akurasi optimal.",
          "Sesuaikan ambang batas penyiraman jika tanah tampak terlalu basah atau terlalu kering.",
          "Gunakan lampu tambahan (grow lights) jika cuaca di luar mendung terus-menerus.",
          "Jaga kebersihan baling-baling exhaust fan agar sirkulasi udara tetap lancar."
        ],
        optimalAction: `Pertahankan kelembapan tanah di kisaran optimal (${optimalRanges?.soilMoisture?.min || 40}% - ${optimalRanges?.soilMoisture?.max || 80}%) untuk pertumbuhan maksimal.`
      });
    }

    const prompt = `
    Analisis kondisi lingkungan rumah kaca (smart greenhouse) untuk tanaman: ${cropName}.
    
    Data Sensor Saat Ini:
    - Kelembapan Tanah (Soil Moisture): ${sensors.soilMoisture}% (Rentang optimal: ${optimalRanges?.soilMoisture?.min || 40}% - ${optimalRanges?.soilMoisture?.max || 80}%)
    - Suhu Udara: ${sensors.temperature}°C (Rentang optimal: ${optimalRanges?.temp?.min || 18}°C - ${optimalRanges?.temp?.max || 30}°C)
    - Intensitas Cahaya: ${sensors.lightIntensity} lux (Rentang optimal: ${optimalRanges?.light?.min || 1000} lux - ${optimalRanges?.light?.max || 5000} lux)
    - Kelembapan Udara (Humidity): ${sensors.humidity}% (Rentang optimal: ${optimalRanges?.humidity?.min || 50}% - ${optimalRanges?.humidity?.max || 80}%)

    Status Aktuator Saat Ini:
    - Sistem Penyiraman (Irrigation): ${actuators.irrigation ? 'AKTIF (ON)' : 'MATI (OFF)'}
    - Kipas Exhaust (Exhaust Fan): ${actuators.exhaustFan ? 'AKTIF (ON)' : 'MATI (OFF)'}
    - Lampu Tambahan (Grow Lights): ${actuators.growLights ? 'AKTIF (ON)' : 'MATI (OFF)'}
    - Ventilasi (Ventilation Vent): ${actuators.ventilation ? 'TERBUKA (OPEN)' : 'TERTUTUP (CLOSED)'}

    Ambang Batas Otomatis (Automation Thresholds):
    - Siram tanah jika kelembapan tanah < ${thresholds.soilMoistureMin}%
    - Aktifkan exhaust fan jika suhu > ${thresholds.tempMax}°C
    - Nyalakan grow lights jika cahaya < ${thresholds.lightMin} lux
    - Buka katup ventilasi jika suhu > ${thresholds.tempMinVent}°C

    Tugas Anda:
    Berikan analisis ahli pertanian (smart farming) mengenai kondisi tanaman saat ini di rumah kaca, saran untuk penyesuaian parameter/ambang batas otomatis atau kontrol manual, serta satu tindakan prioritas tertinggi (optimalAction). Jawab dalam Bahasa Indonesia yang profesional dan mudah dipahami.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "Anda adalah pakar agronomi dan insinyur sistem IoT Smart Farming berpengalaman. Berikan analisis akurat, praktis, dan ilmiah untuk memandu petani dalam mengoptimalkan pertumbuhan tanaman di rumah kaca pintar.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            analysis: {
              type: Type.STRING,
              description: "Analisis singkat 2-3 kalimat mengenai kondisi lingkungan rumah kaca saat ini dan dampaknya pada tanaman."
            },
            suggestions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Daftar 3-4 saran konkret untuk penyesuaian ambang batas otomatis, penggunaan aktuator, atau manajemen nutrisi."
            },
            optimalAction: {
              type: Type.STRING,
              description: "Satu kalimat instruksi tindakan prioritas tertinggi yang harus segera dilakukan."
            }
          },
          required: ["analysis", "suggestions", "optimalAction"]
        }
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("Empty response from Gemini API");
    }

    const data = JSON.parse(responseText.trim());
    res.json(data);

  } catch (error: any) {
    console.error("Error generating AI advisory:", error);
    res.status(500).json({ error: "Gagal menghasilkan analisis AI. Silakan coba beberapa saat lagi.", details: error.message });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
