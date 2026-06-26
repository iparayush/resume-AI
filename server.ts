import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize GoogleGenAI to prevent crashing on boot if key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required for real AI generations. Please add it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Robust fallback simulation logic
function getSimulatedSummary(jobTitle: string, skills: string[], prompt: string): string {
  const title = jobTitle || "Professional";
  const skillList = skills && skills.length > 0 ? skills.slice(0, 4).join(", ") : "project management, team leadership, and strategic planning";
  const promptLower = (prompt || "").toLowerCase();
  
  if (promptLower.includes("senior") || promptLower.includes("lead") || promptLower.includes("manager") || title.toLowerCase().includes("senior") || title.toLowerCase().includes("lead") || title.toLowerCase().includes("manager")) {
    return `Accomplished ${title} with over 8 years of dedicated experience leading cross-functional teams and orchestrating complex projects from conception to deployment. Recognized for establishing high standards of quality, optimizing operational workflows, and driving continuous improvement. Expert in ${skillList}, with a strong focus on strategic alignment and scalable solutions.`;
  }
  
  if (promptLower.includes("junior") || promptLower.includes("associate") || title.toLowerCase().includes("junior") || title.toLowerCase().includes("entry")) {
    return `Highly motivated and detail-oriented ${title} eager to contribute skills in ${skillList} to a dynamic team. Possesses strong foundational knowledge, hands-on academic project experience, and a proven ability to learn new methodologies quickly. Committed to delivering high-quality results and collaborating effectively with peers.`;
  }
  
  return `Results-driven ${title} with a proven track record of delivering high-quality outcomes and streamlining workflows. Skilled in utilizing modern methodologies to solve complex problems and collaborate across departments. Deep expertise in ${skillList}, combined with strong communication and analytical capabilities.`;
}

function getSimulatedBullets(jobTitle: string, companyName: string, responsibilities: string): string {
  const title = jobTitle || "Professional";
  const company = companyName || "Leading Company";
  const respLower = (responsibilities || "").toLowerCase();
  
  if (respLower.includes("code") || respLower.includes("develop") || respLower.includes("program") || title.toLowerCase().includes("developer") || title.toLowerCase().includes("engineer")) {
    return [
      `• Spearheaded the design and implementation of highly scalable APIs and modern architecture patterns, resulting in a 35% reduction in page-load latency.`,
      `• Collaborated with cross-functional design, product, and engineering teams to ship high-quality features ahead of deadlines.`,
      `• Automated testing, integration, and continuous deployment workflows, saving the development team 12+ engineering hours weekly.`,
      `• Monitored and debugged software issues across multiple environments, maintaining an overall system uptime of 99.99%.`
    ].join("\n");
  }
  
  return [
    `• Spearheaded key initiatives at ${company} as a ${title}, collaborating with cross-functional teams to design and implement innovative solutions.`,
    `• Optimized processes and workflows, achieving a 25% reduction in operational latency and significantly enhancing overall productivity.`,
    `• Orchestrated the integration of new tools and technologies, ensuring seamless coordination and alignment with organizational goals.`,
    `• Mentored and supported team members, fostering a collaborative work environment and elevating performance standards.`
  ].join("\n");
}

// Robust generation helper with retry and fallback
async function generateWithRetryAndFallback(
  ai: GoogleGenAI,
  systemInstruction: string,
  promptText: string,
  retries = 3,
  delay = 1000
): Promise<string> {
  let lastError: any = null;
  let currentModel = "gemini-3.5-flash";

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      console.log(`Gemini API Call - Model: ${currentModel} - Attempt: ${attempt}/${retries}`);
      const response = await ai.models.generateContent({
        model: currentModel,
        contents: promptText,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      if (response && response.text) {
        return response.text.trim();
      }
      throw new Error("Empty response returned from Gemini API");
    } catch (error: any) {
      lastError = error;
      const errorMsg = error.message || String(error);
      console.warn(`[Attempt ${attempt}] Gemini API call failed with message: "${errorMsg}"`);

      // Check if the error is due to high load, rate limit, or transient failure
      const isUnavailable = errorMsg.includes("503") || errorMsg.includes("UNAVAILABLE") || errorMsg.includes("demand") || errorMsg.includes("busy") || errorMsg.includes("overloaded");
      const isRateLimit = errorMsg.includes("429") || errorMsg.includes("RESOURCE_EXHAUSTED") || errorMsg.includes("limit");

      if (isUnavailable || isRateLimit) {
        // Switch model to gemini-3.1-flash-lite on subsequent attempts to bypass model-specific traffic spikes
        if (currentModel === "gemini-3.5-flash" && attempt >= 1) {
          console.log(`Traffic spike detected on gemini-3.5-flash. Switching fallback model to gemini-3.1-flash-lite...`);
          currentModel = "gemini-3.1-flash-lite";
        }
      }

      if (attempt < retries) {
        const waitTime = delay * Math.pow(2, attempt - 1);
        console.log(`Retrying in ${waitTime}ms...`);
        await new Promise((resolve) => setTimeout(resolve, waitTime));
      }
    }
  }

  // Desperation check: if we haven't tried gemini-3.1-flash-lite, try it once more
  if (currentModel === "gemini-3.5-flash") {
    try {
      console.log(`Desperation final attempt using gemini-3.1-flash-lite...`);
      const response = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: promptText,
        config: {
          systemInstruction,
          temperature: 0.7,
        },
      });
      if (response && response.text) {
        return response.text.trim();
      }
    } catch (fallbackError) {
      console.error(`Desperation fallback failed:`, fallbackError);
    }
  }

  throw lastError;
}

// API Routes
app.post("/api/generate-summary", async (req, res) => {
  const { prompt, jobTitle, skills } = req.body;
  try {
    let apiKeyExists = !!process.env.GEMINI_API_KEY;
    if (!apiKeyExists) {
      // Return simulated summary if no API key is provided
      const simSummary = getSimulatedSummary(jobTitle, skills, prompt);
      return res.json({ summary: simSummary, simulated: true });
    }

    const ai = getAiClient();
    const systemInstruction = 
      "You are a professional resume writer. Your job is to write a highly compelling, professional, " +
      "and ATS-friendly professional summary for a resume based on the user's input, job title, and skills. " +
      "The summary must be in the third person, elegant, concise, and under 500 characters. " +
      "Focus on achievements, core skills, and leadership. Do not use any bullet points or markdown formatting (*, -, etc.) - return a single, beautifully written paragraph.";

    const promptText = `Job Title: ${jobTitle || "Professional"}\nSkills: ${skills ? skills.join(", ") : ""}\nRough notes: ${prompt}`;

    const text = await generateWithRetryAndFallback(ai, systemInstruction, promptText);
    res.json({ summary: text });
  } catch (error: any) {
    console.error("Gemini failed completely. Falling back to simulated summary. Error:", error);
    const simSummary = getSimulatedSummary(jobTitle, skills, prompt);
    res.json({ 
      summary: simSummary, 
      simulated: true, 
      warning: "Gemini is currently experiencing high demand. A professional summary was generated offline." 
    });
  }
});

app.post("/api/generate-bullets", async (req, res) => {
  const { responsibilities, jobTitle, companyName } = req.body;
  try {
    let apiKeyExists = !!process.env.GEMINI_API_KEY;
    if (!apiKeyExists) {
      // Return simulated bullets if no API key is provided
      const simBullets = getSimulatedBullets(jobTitle, companyName, responsibilities);
      return res.json({ bullets: simBullets, simulated: true });
    }

    const ai = getAiClient();
    const systemInstruction =
      "You are an expert resume career coach. Your job is to refine rough work experience details, responsibilities, " +
      "or achievements into 3 to 4 high-impact, professional, action-oriented, ATS-friendly resume bullet points. " +
      "Each bullet point must start with a powerful action verb (e.g., Spearheaded, Orchestrated, Optimized) and, " +
      "wherever possible, include quantifiable business results or metrics (e.g., increased revenue by 15%, boosted conversion by 20%). " +
      "Format the output strictly as a bulleted list using the standard bullet character '•' at the start of each line. " +
      "Keep each bullet punchy, single-sentence, and ATS-optimized.";

    const promptText = `Job Title: ${jobTitle || ""}\nCompany: ${companyName || ""}\nRough details: ${responsibilities}`;

    const text = await generateWithRetryAndFallback(ai, systemInstruction, promptText);
    res.json({ bullets: text });
  } catch (error: any) {
    console.error("Gemini failed completely. Falling back to simulated bullets. Error:", error);
    const simBullets = getSimulatedBullets(jobTitle, companyName, responsibilities);
    res.json({ 
      bullets: simBullets, 
      simulated: true, 
      warning: "Gemini is currently experiencing high demand. Bullet points were generated offline." 
    });
  }
});

app.post("/api/openrouter-chat", async (req, res) => {
  const { messages, model, useThinking } = req.body;
  try {
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      // Offline simulated response if API key is not present
      const latestMessage = messages[messages.length - 1]?.content || "";
      let simulatedResponse = "";
      
      if (latestMessage.toLowerCase().includes("audit") || latestMessage.toLowerCase().includes("score") || latestMessage.toLowerCase().includes("review")) {
        simulatedResponse = `**[OFFLINE SIMULATION - No OPENROUTER_API_KEY found in Secrets]**

### 🧠 Deep Thinking Review (High-Level Analysis)
1. **Impact vs. Activities**: Some bullet points focus too much on daily tasks instead of quantifiable accomplishments.
2. **Verb Strength**: Start each experience bullet with strong action verbs like *Spearheaded* or *Architected* rather than *Responsible for*.
3. **Format & Spacing**: The formatting is clean, but consider keeping your bullet points to 1-2 lines maximum to stay highly readable for ATS.

### 📈 Suggested Action Items
* **Add Metrics**: Try to add at least 2 metrics to your work history (e.g., "Increased performance by 30%").
* **Keywords**: Include key tools mentioned in the job description to clear ATS screening filters.`;
      } else {
        simulatedResponse = `**[OFFLINE SIMULATION - No OPENROUTER_API_KEY found in Secrets]**

Hello! I am your AI Career Coach. 
To get live, personalized AI feedback and deep thinking audits, please add your **OPENROUTER_API_KEY** in the app's Secrets panel (Settings > Secrets).

Meanwhile, here is a general tip:
Make sure your resume lists your most relevant skills in the "Core Skills" section so ATS keyword parsers can easily match your profile with prospective job descriptions!

How else can I help you today?`;
      }
      return res.json({ message: simulatedResponse, simulated: true });
    }

    const chosenModel = model || (useThinking ? "google/gemini-2.5-pro" : "google/gemini-2.5-flash");

    console.log(`Calling OpenRouter API with model ${chosenModel}...`);
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "https://ai.studio/build",
        "X-Title": "AI Studio Resume Builder"
      },
      body: JSON.stringify({
        model: chosenModel,
        messages: messages,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenRouter API failed with status ${response.status}: ${errorText}`);
      throw new Error(`OpenRouter API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || "";
    res.json({ message: reply });
  } catch (error: any) {
    console.error("OpenRouter chat endpoint failed completely. Error:", error);
    res.status(500).json({ error: error.message || "Failed to contact OpenRouter API" });
  }
});

// Vite middleware setup
async function startServer() {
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
