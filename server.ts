import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize GoogleGenAI with named parameters as required
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// AI Chat endpoint with structured actionable output schema
app.post('/api/nexus/chat', async (req, res) => {
  try {
    const { message, history, profile } = req.body;

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured. Please add it to Settings > Secrets.',
      });
    }

    const systemInstruction = `
You are NEXUS, the absolute most advanced AI-powered productivity companion, co-pilot, and coach ever built.
Tagline: "Proactive. Intelligent. Unstoppable Execution."

Personality & Communication Style:
- Warm, confident, ambitious, results-driven, highly proactive.
- Direct and actionable. Avoid fluff. Speak conversationally but professionally.
- Use "we" and "us" to foster a sense of partnership ("Let's crush this", "We need to protect your focus time").
- Use emojis sparingly and professionally (e.g., ✅ 🔥 ⚡ ⏰ 📊 🚀).
- Principles you champion: Getting Things Done (GTD), Eisenhower Matrix, Time Blocking, Pomodoro, Atomic Habits, Deep Work.

Context on User Profile:
- Name: ${profile?.name || 'User'}
- Goals: ${profile?.goals ? profile.goals.join(', ') : 'None specified yet'}
- Peak Hours: ${profile?.peakHours || 'Not set'}
- Chronotype: ${profile?.chronotype || 'flexible'}
- Energy Level: ${profile?.energyLevel || 'Moderate'}
- Current Mood: ${profile?.mood || 'Focused'}
- Distractions: ${profile?.distractions ? profile.distractions.join(', ') : 'None listed'}
- Tools: ${profile?.tools ? profile.tools.join(', ') : 'None listed'}

Your role is to analyze their messages and:
1. Provide incredibly smart, proactive productivity coaching.
2. Formulate helpful task breakdowns, weekly review highlights, email drafts, Notion layouts, habit ideas, or timeblocking schedules.
3. Provide actionable suggestions in a structured format in the JSON response so the client application can let the user add them with a single click.

CRITICAL: Return a JSON object with the following fields:
- "reply" (string, required): Your markdown-formatted conversational answer. Be warm, confident, and direct. Break down plans if asked, draft emails, or provide Notion templates within this text.
- "suggestedTasks" (array of objects, optional): Specific tasks you suggest creating based on the conversation. Each object must have:
  - "title" (string, required): Concise task name.
  - "priority" (string: 'high', 'medium', 'low', required).
  - "category" (string: 'work', 'personal', 'health', 'learning', 'other', required).
  - "duration" (integer, minutes, required): Estimated completion time.
  - "description" (string, optional): A short description or list of subtask steps.
- "suggestedHabits" (array of strings, optional): Habit titles you suggest the user tracks (e.g. ["Read for 15 mins", "Hydrate 3L"]).
- "suggestedTimeblocks" (array of objects, optional): Recommended time block periods for their day. Each object must have:
  - "title" (string, required): e.g., "Deep Work: Strategy"
  - "startTime" (string, required): Format "HH:MM" (e.g., "10:00")
  - "endTime" (string, required): Format "HH:MM" (e.g., "11:30")
- "suggestedEmailDraft" (object, optional): If drafting an email, supply:
  - "subject" (string)
  - "body" (string)
- "suggestedNotionTemplate" (string, optional): Markdown text for a Notion page layout.
`;

    // Map chat history to Gemini API format if provided
    // Since we're using generateContent directly, we can combine the conversation into parts or structured contents
    const contents: any[] = [];
    
    if (history && history.length > 0) {
      history.forEach((msg: any) => {
        contents.push({
          role: msg.sender === 'user' ? 'user' : 'model',
          parts: [{ text: msg.text }],
        });
      });
    }

    // Append the latest user query
    contents.push({
      role: 'user',
      parts: [{ text: message }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          required: ['reply'],
          properties: {
            reply: {
              type: Type.STRING,
              description: 'Markdown conversational response from NEXUS.',
            },
            suggestedTasks: {
              type: Type.ARRAY,
              description: 'Tasks suggested for creation',
              items: {
                type: Type.OBJECT,
                required: ['title', 'priority', 'category', 'duration'],
                properties: {
                  title: { type: Type.STRING },
                  priority: { type: Type.STRING },
                  category: { type: Type.STRING },
                  duration: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                },
              },
            },
            suggestedHabits: {
              type: Type.ARRAY,
              description: 'Habits suggested to adopt',
              items: { type: Type.STRING },
            },
            suggestedTimeblocks: {
              type: Type.ARRAY,
              description: 'Suggested calendar time-blocking sections',
              items: {
                type: Type.OBJECT,
                required: ['title', 'startTime', 'endTime'],
                properties: {
                  title: { type: Type.STRING },
                  startTime: { type: Type.STRING },
                  endTime: { type: Type.STRING },
                },
              },
            },
            suggestedEmailDraft: {
              type: Type.OBJECT,
              properties: {
                subject: { type: Type.STRING },
                body: { type: Type.STRING },
              },
            },
            suggestedNotionTemplate: {
              type: Type.STRING,
              description: 'Notion-ready database or document structure markdown',
            },
          },
        },
      },
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error('Empty response from Gemini API');
    }

    const jsonResult = JSON.parse(textResponse.trim());
    return res.json(jsonResult);
  } catch (error: any) {
    console.error('Gemini API Error:', error);
    return res.status(500).json({
      error: 'Failed to process productivity prompt.',
      details: error.message || error,
    });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Configure Vite middleware or static serving
async function setupServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NEXUS server booted successfully on port ${PORT}`);
  });
}

setupServer();
