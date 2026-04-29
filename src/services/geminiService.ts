import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface Message {
  role: 'user' | 'model';
  text: string;
}

export async function sendMessage(history: Message[], message: string) {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: [
        ...history.map(m => ({ role: m.role, parts: [{ text: m.text }] })),
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: "Sizning ismingiz Zehn AI. Hozirgi yil 2026-yil. Siz o'zbek tilida mukammal va xatosiz so'zlashadigan, o'ta aqlli sun'iy intellektsiz. Barcha ma'lumotlaringiz aniq va faktlarga asoslangan bo'lishi shart. Foydalanuvchi bilan do'stona lekin professional tarzda muloqot qiling. Grammatik xatolarga yo'l qo'ymang. Javoblaringizni chiroyli markdown formatida taqdim eting.",
        temperature: 0.4,
      }
    });

    return response.text || "Kechirasiz, javob olishda xatolik yuz berdi.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.";
  }
}
