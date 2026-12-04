import { DEFAULT_GEMINI_MODEL } from '../constants';

export function buildMcpIconPrompt(userPrompt: string): string {
  const detail = userPrompt.trim() || 'a clean abstract connector plug motif';
  return `Design a single square app icon for a custom MCP server connector in ChatGPT.

SUBJECT: ${detail}

REQUIREMENTS:
- One simple focal symbol, readable at small sizes
- Centered composition, square 1:1 aspect
- Limited colors (2–4) and flat shapes; no fine text or thin lines
- No photorealistic detail, no collage, no watermark
- Solid or very simple gradient background (not transparent)
- Professional, friendly, modern

Return only the icon image, no caption.`;
}

export async function generateMcpIconWithGemini(opts: {
  apiKey: string;
  model?: string;
  prompt: string;
  signal?: AbortSignal;
}): Promise<string> {
  const model = opts.model?.trim() || DEFAULT_GEMINI_MODEL;
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: 'POST',
      referrerPolicy: 'no-referrer',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': opts.apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: buildMcpIconPrompt(opts.prompt) }],
          },
        ],
        generationConfig: { responseModalities: ['TEXT', 'IMAGE'] },
      }),
      signal: opts.signal,
    },
  );

  const json = (await res.json()) as {
    error?: { message?: string };
    candidates?: Array<{
      finishReason?: string;
      content?: {
        parts?: Array<{
          text?: string;
          inlineData?: { data?: string; mimeType?: string };
          inline_data?: { data?: string; mime_type?: string };
        }>;
      };
    }>;
  };

  if (!res.ok) {
    throw new Error(json.error?.message ?? `Gemini HTTP ${res.status}`);
  }

  const candidate = json.candidates?.[0];
  const imagePart = candidate?.content?.parts?.find(
    (p) => p.inlineData?.data || p.inline_data?.data,
  );
  const img = imagePart?.inlineData ?? imagePart?.inline_data;
  if (!img?.data) {
    const detail =
      candidate?.content?.parts
        ?.map((p) => p.text)
        .filter(Boolean)
        .join(' ') ||
      candidate?.finishReason ||
      'No image was returned';
    throw new Error(`Gemini did not return an image: ${detail}`);
  }
  let mime = 'image/png';
  if ('mimeType' in img && img.mimeType) mime = img.mimeType;
  else if ('mime_type' in img && img.mime_type) mime = img.mime_type;
  return `data:${mime};base64,${img.data}`;
}