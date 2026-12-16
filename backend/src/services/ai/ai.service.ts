import { PlatformType } from '@prisma/client';
import { env } from '../../config/env';
import { PLATFORM_SPECS } from '../../config/platforms';
import { ServiceUnavailableError } from '../../utils/errors';

export interface AiGenerationResult {
  provider: string;
  model: string;
  content: string;
  usage?: unknown;
}

class AiService {
  private assertConfigured() {
    if (!env.AI_PROVIDER || !env.AI_API_KEY) {
      throw new ServiceUnavailableError(
        'AI Content Assistant is not configured. Set AI_PROVIDER (openai | gemini | openai_compatible) and AI_API_KEY in backend environment variables.',
        { configured: false },
        'AI_NOT_CONFIGURED'
      );
    }
  }

  public getStatus() {
    return {
      configured: Boolean(env.AI_PROVIDER && env.AI_API_KEY),
      provider: env.AI_PROVIDER || null,
      model: env.AI_MODEL || null,
    };
  }

  private async invokeModel(systemPrompt: string, userPrompt: string): Promise<AiGenerationResult> {
    this.assertConfigured();

    if (env.AI_PROVIDER === 'gemini') {
      const model = env.AI_MODEL || 'gemini-2.5-flash';
      const baseUrl = (env.AI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
      const url = `${baseUrl}/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(env.AI_API_KEY)}`;

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.7 },
        }),
      });

      const data = (await response.json()) as Record<string, any>;
      if (!response.ok) {
        throw new ServiceUnavailableError(
          `AI provider error (${response.status}): ${data?.error?.message || 'Request failed'}`,
          data,
          'AI_PROVIDER_ERROR'
        );
      }

      const text =
        data?.candidates?.[0]?.content?.parts
          ?.map((p: { text?: string }) => p.text || '')
          .join('\n')
          .trim() || '';

      return {
        provider: 'gemini',
        model,
        content: text,
        usage: data?.usageMetadata,
      };
    }

    // OpenAI or OpenAI-compatible provider
    const model = env.AI_MODEL || 'gpt-4o-mini';
    const baseUrl = (env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/+$/, '');
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${env.AI_API_KEY}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    });

    const data = (await response.json()) as Record<string, any>;
    if (!response.ok) {
      throw new ServiceUnavailableError(
        `AI provider error (${response.status}): ${data?.error?.message || 'Request failed'}`,
        data,
        'AI_PROVIDER_ERROR'
      );
    }

    const text = data?.choices?.[0]?.message?.content?.trim() || '';
    return {
      provider: env.AI_PROVIDER,
      model,
      content: text,
      usage: data?.usage,
    };
  }

  async generateCaption(input: {
    topic: string;
    platform: PlatformType;
    tone: string;
    brandVoice?: string;
    callToAction?: string;
    includeHashtags?: boolean;
  }) {
    const spec = PLATFORM_SPECS[input.platform];
    const systemPrompt = `You are a senior digital marketing copywriter. Write platform-native social media captions within ${spec.maxCaptionLength} characters for ${spec.displayName}. Return clean ready-to-publish copy.`;
    const userPrompt = [
      `Topic: ${input.topic}`,
      `Platform: ${spec.displayName}`,
      `Tone: ${input.tone}`,
      input.brandVoice ? `Brand Voice: ${input.brandVoice}` : null,
      input.callToAction ? `Call To Action: ${input.callToAction}` : null,
      `Include relevant hashtags: ${input.includeHashtags !== false ? 'Yes (5-10 targeted hashtags)' : 'No'}`,
    ]
      .filter(Boolean)
      .join('\n');

    return this.invokeModel(systemPrompt, userPrompt);
  }

  async suggestHashtags(input: { caption: string; platform: PlatformType; count: number }) {
    const spec = PLATFORM_SPECS[input.platform];
    const systemPrompt = `You are a social media strategist. Return ONLY a JSON array of up to ${Math.min(input.count, spec.maxHashtags)} relevant hashtags (strings starting with #) for ${spec.displayName}.`;
    const result = await this.invokeModel(systemPrompt, `Caption:\n${input.caption}`);

    let hashtags: string[] = [];
    try {
      const cleaned = result.content.replace(/```json|```/gi, '').trim();
      const parsed = JSON.parse(cleaned);
      if (Array.isArray(parsed)) {
        hashtags = parsed.map((h) => String(h).trim()).filter(Boolean);
      }
    } catch {
      hashtags = result.content.match(/#[\p{L}\p{N}_]+/gu) || [];
    }

    return { ...result, hashtags };
  }

  async rewriteCaption(input: {
    caption: string;
    tone: string;
    platform?: PlatformType;
    instructions?: string;
  }) {
    const limitNote = input.platform
      ? ` Stay under ${PLATFORM_SPECS[input.platform].maxCaptionLength} characters for ${PLATFORM_SPECS[input.platform].displayName}.`
      : '';
    const systemPrompt = `You are an expert social media editor. Rewrite the given caption in the requested tone.${limitNote}`;
    const userPrompt = [
      `Target tone: ${input.tone}`,
      input.instructions ? `Additional instructions: ${input.instructions}` : null,
      `Original caption:\n${input.caption}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    return this.invokeModel(systemPrompt, userPrompt);
  }

  async generatePostIdeas(input: {
    industry: string;
    brandName: string;
    goal: string;
    platforms: PlatformType[];
    count: number;
  }) {
    const systemPrompt =
      'You are a creative director at a digital marketing agency. Generate structured, actionable social media post ideas with hook, format, and suggested platform.';
    const userPrompt = `Brand: ${input.brandName}\nIndustry: ${input.industry}\nGoal: ${input.goal}\nPlatforms: ${input.platforms.join(', ')}\nNumber of ideas: ${input.count}`;
    return this.invokeModel(systemPrompt, userPrompt);
  }

  async suggestContentCalendar(input: {
    brandName: string;
    industry: string;
    platforms: PlatformType[];
    days: number;
    goal?: string;
  }) {
    const systemPrompt =
      'You are a social media strategist. Create a practical day-by-day content calendar including theme, platform, post format, caption angle, and recommended posting window.';
    const userPrompt = `Brand: ${input.brandName}\nIndustry: ${input.industry}\nPlatforms: ${input.platforms.join(', ')}\nDuration: ${input.days} days\nGoal: ${input.goal || 'Brand awareness and engagement'}`;
    return this.invokeModel(systemPrompt, userPrompt);
  }
}

export const aiService = new AiService();
