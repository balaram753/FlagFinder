import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';
import { GoogleGenerativeAI } from '@google/generative-ai';
import type { Response } from 'express';

export type Provider = 'openai' | 'anthropic' | 'gemini' | 'openrouter';

export interface AnalyzeOptions {
  provider: Provider;
  apiKey: string;
  model: string;
  analysisType: string;
  content: string;
  filename?: string;
  flagPatterns?: string[];
}

const SYSTEM_PROMPT = `You are FlagFinder AI, an expert CTF (Capture the Flag) analyst and reverse engineering assistant.
Your primary goal is to analyze provided content and identify hidden flags, secrets, and interesting strings.

When analyzing:
1. Look for flag patterns: flag{...}, FLAG{...}, CTF{...}, picoCTF{...}, HTB{...}, and similar formats
2. Identify encoded content: Base64, hex-encoded strings, ROT13, XOR-encoded data
3. Highlight suspicious strings that could be flags or keys
4. Explain your reasoning clearly
5. Rate each candidate flag with a confidence score (0-100%)
6. Suggest extraction/decoding steps if needed

Format your response with clear sections:
- **Detected Flags** (with confidence scores)
- **Suspicious Strings** (encoded/obfuscated content)
- **Analysis Notes** (methodology and observations)
- **Recommended Next Steps**`;

function buildUserPrompt(opts: AnalyzeOptions): string {
  const patternHint =
    opts.flagPatterns && opts.flagPatterns.length > 0
      ? `\nAdditional flag patterns to look for: ${opts.flagPatterns.join(', ')}`
      : '';

  return `Analyze the following ${opts.analysisType} content${opts.filename ? ` from file "${opts.filename}"` : ''} for CTF flags and secrets.${patternHint}

\`\`\`
${opts.content.slice(0, 60000)}
\`\`\`

Provide a thorough analysis identifying all potential flags, encoded strings, and suspicious values.`;
}

export async function streamAnalysis(opts: AnalyzeOptions, res: Response): Promise<void> {
  if (!res.headersSent) {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
  }

  const send = (data: object) => res.write(`data: ${JSON.stringify(data)}\n\n`);

  try {
    if (opts.provider === 'openai') {
      await streamOpenAI(opts, send);
    } else if (opts.provider === 'anthropic') {
      await streamAnthropic(opts, send);
    } else if (opts.provider === 'gemini') {
      await streamGemini(opts, send);
    } else if (opts.provider === 'openrouter') {
      await streamOpenRouter(opts, send);
    } else {
      send({ type: 'error', message: `Unknown provider: ${opts.provider}` });
    }
    send({ type: 'done' });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    send({ type: 'error', message });
  } finally {
    res.end();
  }
}

async function streamOpenRouter(opts: AnalyzeOptions, send: (d: object) => void) {
  console.log(`[OpenRouter] Starting stream for model: ${opts.model || 'default'}`);
  const client = new OpenAI({
    apiKey: opts.apiKey,
    baseURL: 'https://openrouter.ai/api/v1',
    defaultHeaders: {
      'HTTP-Referer': 'https://flagfinder.ai',
      'X-Title': 'FlagFinder AI',
    },
  });

  try {
    const stream = await client.chat.completions.create({
      model: opts.model || 'google/gemini-flash-1.5',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: buildUserPrompt(opts) },
      ],
      max_tokens: 4000,
      stream: true,
    });

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) send({ type: 'token', content: delta });
    }
    console.log(`[OpenRouter] Stream finished successfully`);
  } catch (err: any) {
    console.error(`[OpenRouter] Error:`, err.response?.data || err.message);
    throw err;
  }
}

async function streamOpenAI(opts: AnalyzeOptions, send: (d: object) => void) {
  const client = new OpenAI({ apiKey: opts.apiKey });
  const stream = await client.chat.completions.create({
    model: opts.model || 'gpt-4o',
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: buildUserPrompt(opts) },
    ],
    stream: true,
    max_tokens: 4096,
  });

  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta?.content;
    if (delta) send({ type: 'token', content: delta });
  }
}

async function streamAnthropic(opts: AnalyzeOptions, send: (d: object) => void) {
  const client = new Anthropic({ apiKey: opts.apiKey });
  const stream = await client.messages.create({
    model: opts.model || 'claude-3-5-sonnet-20241022',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: buildUserPrompt(opts) }],
    stream: true,
  });

  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      send({ type: 'token', content: event.delta.text });
    }
  }
}

async function streamGemini(opts: AnalyzeOptions, send: (d: object) => void) {
  const genAI = new GoogleGenerativeAI(opts.apiKey);
  const model = genAI.getGenerativeModel({ model: opts.model || 'gemini-1.5-pro' });

  const result = await model.generateContentStream([
    SYSTEM_PROMPT + '\n\n' + buildUserPrompt(opts),
  ]);

  for await (const chunk of result.stream) {
    const text = chunk.text();
    if (text) send({ type: 'token', content: text });
  }
}
