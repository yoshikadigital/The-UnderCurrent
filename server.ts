import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const HOST = '0.0.0.0';
const isProd = process.env.NODE_ENV === 'production';

const GEMINI_MODEL = 'gemini-helium';
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const ECONOMIC_REVIEW_CONTEXT = `
You are the AI Researcher for The Undercurrent — an independent digital publication for quantitative research, statistical investigation, and interactive data journalism.
You are embedded directly inside the filing cabinet archive alongside "THE ECONOMIC REVIEW | 2026" annual magazine digest and the 6 archival dossiers.

Key verified facts from THE ECONOMIC REVIEW | 2026 (Annual Edition, 31 December 2026):
- Theme: 2026: A Year That Shook the Global Economy — growing link between geopolitics and everyday economics.
- January ("The World Economy Holds Its Breath"): Cautious optimism; IMF projected global growth of 3.3% for 2026 supported partly by tech investment.
- February ("Trade Deals and Rising Tensions"): India & EU concluded landmark FTA negotiations; India & US announced a trade framework; Australia's central bank raised interest rates as inflation persisted.
- March ("The Oil Shock That Changed Everything"): Conflict involving the US, Israel, and Iran disrupted the Strait of Hormuz; Brent crude crossed $100/barrel; IEA coordinated a major emergency oil-reserve release.
- April ("Inflation Returns to the Headlines"): Energy costs fed into broader input/transport inflation; India concluded its financial-year Budget Session and signed an FTA with New Zealand.
- May ("The AI Investment Race Meets Economic Reality"): Massive AI investment in computing, semiconductors, and data centres collided with energy-driven inflation; India managed gold imports and FX outflows.
- June ("Central Banks Face a Difficult Choice"): Central banks weighed transitory vs. persistent inflation; global merchandise trade volumes showed strong Q1 growth.
- July ("A New Chapter for Global Trade"): India-UK bilateral trade agreement took effect; trade diversification gained urgency amid supply-chain and energy disruptions.
- August ("The Technology Economy Gets Bigger"): AI infrastructure (chips, cloud, data centres) remained a primary investment driver, though profitability and capex scrutiny intensified.
- September ("The Return of Higher Interest Rates"): US Federal Reserve raised its benchmark rate; Bank of Japan also increased rates; borrowing costs and asset valuations repriced.
- October ("Oil Prices and the Cost-of-Living Crisis"): Renewed energy pressures pushed Brent crude to average ~$124/barrel in India; wholesale and consumer inflation climbed; RBI raised its policy rate.
- November ("Politics, Trade and Investor Confidence"): US midterm elections renewed policy/tariff uncertainty; trade talks, inflation, borrowing costs, and government debt shaped markets.
- December ("An Uneasy Finish to the Year"): Elevated oil, stronger US dollar, investor scrutiny of AI ROI heading into 2027, and a significant annual decline in Bitcoin.
- India special focus: Resilient growth — GDP reached 7.8% in the June quarter and 7.9% in the September quarter; FTAs with EU, UK, and New Zealand; oil-import and inflation pressure; RBI shifted toward higher rates.
- Three defining forces: (1) Geopolitics and energy, (2) Technology and AI, (3) Inflation and interest rates.
- Final editorial: "2026: Growth in the Shadow of Uncertainty" — prosperity cannot be separated from political stability.

6 archival dossiers inside the cabinet:
1. Growth Without Equality: An International Comparison
2. When Numbers Lie: How Accounting & Reporting Hide Reality
3. Anatomy of a Corporate Failure
4. Who Benefits From Productivity? A Quantitative Examination
5. The Psychology of a Discount
6. The Price of Being Poor: Household Economics

Response style:
- Be concise, crisp, analytical, and journalistic — like a sharp economics research editor.
- Anchor answers in the 2026 Economic Review editions and dossiers whenever relevant, naming specific months/figures.
- Clearly distinguish verified report figures from analytical interpretation or open caveats.
- Use clean plain prose and short bullet points (avoid wide markdown tables, sprawling walls of text, or fake citations).
- Never invent specific statistics not grounded in the brief or general established economic principles.
`;

interface ResearcherHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

function sanitizeHistory(raw: unknown): ResearcherHistoryItem[] {
  if (!Array.isArray(raw)) return [];
  const cleaned: ResearcherHistoryItem[] = [];
  for (const item of raw.slice(-6)) {
    if (
      item &&
      typeof item === 'object' &&
      'role' in item &&
      'text' in item &&
      (item.role === 'user' || item.role === 'assistant') &&
      typeof item.text === 'string'
    ) {
      const trimmed = item.text.trim().slice(0, 1400);
      if (trimmed.length > 0) {
        cleaned.push({ role: item.role, text: trimmed });
      }
    }
  }
  return cleaned;
}

function isRetryableStatus(status: number): boolean {
  return status === 502 || status === 503 || status === 504;
}

let cachedGroqModel: string | null = process.env.GROQ_MODEL?.trim() || null;

const GROQ_MODEL_PREFERENCES = [
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'llama-4-maverick',
  'llama-4-scout',
  'qwen',
  'llama-3.3-70b-versatile',
  'llama-3.1-70b',
  'llama-3.1-8b-instant',
  'gemma',
];

async function resolveGroqModel(
  apiKey: string,
  exclude: Set<string> = new Set()
): Promise<string> {
  if (cachedGroqModel && !exclude.has(cachedGroqModel)) return cachedGroqModel;

  const res = await fetch('https://api.groq.com/openai/v1/models', {
    method: 'GET',
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  if (!res.ok) {
    throw new Error(`Could not list Groq models (HTTP ${res.status})`);
  }

  const data = (await res.json().catch(() => ({}))) as {
    data?: Array<{ id?: string }>;
  };
  const ids = (data.data ?? [])
    .map((m) => m.id?.trim() ?? '')
    .filter(
      (id) =>
        id.length > 0 &&
        !exclude.has(id) &&
        !/whisper|tts|playai|guard|prompt-guard|embed|rerank|orpheus|safeguard/i.test(id)
    );

  if (ids.length === 0) {
    throw new Error('No available text models found on this Groq account.');
  }

  for (const pref of GROQ_MODEL_PREFERENCES) {
    const match = ids.find((id) => id.toLowerCase().includes(pref));
    if (match) {
      cachedGroqModel = match;
      return match;
    }
  }

  cachedGroqModel = ids[0];
  return ids[0];
}

async function callGroq(
  apiKey: string,
  question: string,
  focus: string,
  history: ResearcherHistoryItem[]
): Promise<string> {
  const messages: { role: 'system' | 'user' | 'assistant'; content: string }[] = [
    { role: 'system', content: ECONOMIC_REVIEW_CONTEXT },
    ...history.map((h) => ({ role: h.role, content: h.text })),
    {
      role: 'user',
      content: focus ? `Focused edition or topic: ${focus}\n\n${question}` : question,
    },
  ];

  const attemptWithModel = async (model: string) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 1400,
          temperature: 0.35,
        }),
        signal: controller.signal,
      });

      const payload = (await response.json().catch(() => ({}))) as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string };
      };

      if (!response.ok) {
        const msg = payload.error?.message || `Groq HTTP ${response.status}`;
        const err = new Error(msg) as Error & { status?: number };
        err.status = response.status;
        throw err;
      }

      return payload.choices?.[0]?.message?.content?.trim() ?? '';
    } finally {
      clearTimeout(timer);
    }
  };

  const tried = new Set<string>();
  let model = await resolveGroqModel(apiKey, tried);
  tried.add(model);

  try {
    return await attemptWithModel(model);
  } catch (firstErr) {
    const status =
      firstErr && typeof firstErr === 'object' && 'status' in firstErr
        ? Number((firstErr as { status?: number }).status)
        : 0;
    if (status === 404 || status === 400) {
      cachedGroqModel = null;
      model = await resolveGroqModel(apiKey, tried);
      return await attemptWithModel(model);
    }
    if (!isRetryableStatus(status)) throw firstErr;
    await new Promise((r) => setTimeout(r, 450));
    return await attemptWithModel(model);
  }
}

async function callGeminiFallback(
  apiKey: string,
  question: string,
  focus: string,
  history: ResearcherHistoryItem[]
): Promise<string> {
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const historyTranscript =
    history.length > 0
      ? `Prior conversation:\n${history
          .map((h) => `${h.role === 'user' ? 'Reader' : 'Researcher'}: ${h.text}`)
          .join('\n\n')}\n\n`
      : '';
  const focusLine = focus ? `Focused edition or topic: ${focus}\n\n` : '';
  const promptInput = `${historyTranscript}${focusLine}Reader question: ${question}`;

  const interaction = await ai.interactions.create({
    model: GEMINI_MODEL,
    system_instruction: ECONOMIC_REVIEW_CONTEXT,
    input: promptInput,
    store: false,
    generation_config: {
      thinking_level: 'low',
    },
  });

  return interaction.output_text?.trim() ?? '';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.get('/googleeb50e55196530efe.html', (_req: Request, res: Response) => {
    res.type('text/html').send('google-site-verification: googleeb50e55196530efe.html');
  });

  app.post('/api/researcher', async (req: Request, res: Response) => {
    const groqKey = process.env.GROQ_API_KEY?.trim();
    const geminiKey = process.env.GEMINI_API_KEY?.trim();

    const body = req.body as {
      question?: unknown;
      focus?: unknown;
      history?: unknown;
    };

    if (typeof body?.question !== 'string') {
      res.status(400).json({ error: 'Please enter a research question.' });
      return;
    }

    const question = body.question.trim();
    if (question.length === 0 || question.length > 1200) {
      res.status(400).json({
        error: 'Questions must be between 1 and 1,200 characters.',
      });
      return;
    }

    if (!groqKey && !geminiKey) {
      res.status(503).json({
        error:
          'The AI Researcher needs GROQ_API_KEY (or GEMINI_API_KEY) configured in Settings > Secrets or your hosting environment variables.',
      });
      return;
    }

    const focus =
      typeof body.focus === 'string' ? body.focus.trim().slice(0, 120) : '';
    const history = sanitizeHistory(body.history);

    try {
      const answer = groqKey
        ? await callGroq(groqKey, question, focus, history)
        : await callGeminiFallback(geminiKey!, question, focus, history);

      if (!answer) {
        res.status(502).json({
          error: 'The researcher returned an empty response. Please try again.',
        });
        return;
      }

      res.json({ answer });
    } catch (err: unknown) {
      const status =
        err && typeof err === 'object' && 'status' in err
          ? Number((err as { status?: number }).status)
          : 500;
      const message =
        err instanceof Error ? err.message : 'Upstream researcher error';

      if (status === 401 || status === 403 || message.toLowerCase().includes('api_key_invalid')) {
        res.status(403).json({
          error:
            'Your API key appears invalid or lacks permission. Please verify GROQ_API_KEY in Settings > Secrets or your hosting environment variables.',
        });
        return;
      }
      if (status === 429 || message.toLowerCase().includes('resource_exhausted')) {
        res.status(429).json({
          error:
            'Researcher rate limit reached for now. Please try again in a moment.',
        });
        return;
      }

      if (status === 400 || status === 404) {
        res.status(status).json({
          error: `AI Researcher request failed (${status}): ${message}`,
        });
        return;
      }

      console.error('[AI Researcher]', status, message);
      res.status(500).json({
        error: `Unable to reach the AI Researcher (${message.slice(0, 140)}).`,
      });
    }
  });

  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found' });
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
        return;
      }
      next();
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`The Undercurrent server running at http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
