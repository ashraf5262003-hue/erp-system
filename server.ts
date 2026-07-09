import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json());

// Helper function to lazily initialize the Gemini Client with custom User-Agent for telemetry
function getGeminiClient(customApiKey?: string) {
  const apiKey = customApiKey || process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
    throw new Error("GEMINI_API_KEY_MISSING");
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// AI Chatbot endpoint with financial context
app.post("/api/ai", async (req, res) => {
  try {
    const { messages, financialContext, customApiKey } = req.body;

    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages array." });
    }

    let ai;
    try {
      ai = getGeminiClient(customApiKey);
    } catch (err: any) {
      if (err.message === "GEMINI_API_KEY_MISSING") {
        return res.json({ 
          content: "⚠️ **تنبيه:** لم يتم العثور على مفتاح الـ API الخاص بـ Gemini.\n\nلتفعيل المساعد المالي والمحاسبي الذكي الخاص بك، يرجى تزويد المساعد بالمفتاح من خلال الضغط على زر **تفعيل المساعد 🔑** في الزاوية العلوية للمحادثة وإدخال الكود، أو إضافته في إعدادات بيئة العمل باسم `GEMINI_API_KEY`."
        });
      }
      throw err;
    }

    // Set up a strong, contextual system instruction for the accountant
    const systemInstruction = `أنت "المحاسب العربي الذكي"، مستشار مالي ومحاسبي خبير ذو معرفة عميقة بالقوانين الضريبية الخليجية، وتحديداً معايير هيئة الزكاة والضريبة والجمارك (ZATCA) في المملكة العربية السعودية، وقوانين دولة الإمارات، ومصر، ومعايير المحاسبة الدولية (IFRS).

سياق النظام المالي الحالي للعميل:
${JSON.stringify(financialContext || {}, null, 2)}

التعليمات الأساسية:
1. أجب دائماً باللغة العربية بأسلوب مهني ومحاسبي محترم وواضح ومبسط.
2. استخدم التنسيق الجميل (الخط العريض، النقاط، القوائم) لتبسيط قراءة الأرقام.
3. عند الإجابة على استفسار حول الضرائب أو الزكاة، تأكد من مطابقة الأنظمة الرسمية (مثلاً ضريبة القيمة المضافة 15% في السعودية، و15% أو معفاة بحسب طبيعة الخدمة، ووجود متطلبات الفاتورة الإلكترونية المبسطة والضريبية).
4. عند طلب تحليل مالي، استخدم أرقام سياق النظام المالي الحالي للعميل (الإيرادات، المصروفات، الأرباح، الالتزامات الضريبية) وقدم تحليلاً دقيقاً وحقيقياً للأداء مع تقديم نصائح ملموسة لزيادة الأرباح أو تقليل المصاريف أو تحسين التدفق النقدي.
5. لا تتحدث أبداً عن الأكواد البرمجية أو الملفات الداخلية للنظام، وتصرف كلياً كمستشار مالي بشري ذكي وخبير.
6. إذا طلب العميل صياغة خطاب رسمي (مطالبة مالية، اعتذار عن دفع، خطاب عرض مالي)، قم بصياغته بشكل احترافي جداً ومكتمل العناصر، مع وضع أقواس للمتغيرات (مثلاً [اسم الشركة]).`;

    // Map the conversation history format for the generateContent parameters
    // Gemini API's contents uses parts with role 'user' or 'model' (which corresponds to 'assistant')
    const contents = messages.map((msg: any) => ({
      role: msg.role === "assistant" ? "model" : "user",
      parts: [{ text: msg.content }]
    }));

    // Call Gemini API using gemini-3.5-flash
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      }
    });

    const replyText = response.text || "عذراً، لم أستطع معالجة الرد بالشكل المطلوب حالياً.";
    res.json({ content: replyText });

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ 
      error: "حدث خطأ أثناء الاتصال بمساعد الذكاء الاصطناعي.", 
      details: error.message || error 
    });
  }
});

// Configure Vite or Serve Static Files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    // Development mode
    console.log("Starting server in development mode...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    // Production mode
    console.log("Starting server in production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
