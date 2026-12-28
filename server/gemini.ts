import { GoogleGenAI } from '@google/genai';
import type {
  AnalyzeDecisionRequest,
  ComparisonCriterion,
  ConditionalGuidance,
  DecisionOption,
  DecisionPoint,
  EvaluateCriterionRequest,
  ExpandPointsRequest,
  ImpactLevel,
  RatingLabel,
  SwotItem,
} from '../src/types/decision.ts';

const MODEL_ID = 'gemini-helium';

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    const err = new Error(
      'GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel.'
    ) as Error & { status?: number };
    err.status = 403;
    throw err;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      const status = extractStatus(error);
      // Do not retry non-transient client/auth errors
      if (status === 400 || status === 401 || status === 403 || status === 404) {
        throw error;
      }
      if (attempt < maxAttempts) {
        const delayMs = 600 * Math.pow(2, attempt - 1);
        await new Promise((resolve) => setTimeout(resolve, delayMs));
      }
    }
  }
  throw lastError;
}

export function extractStatus(error: unknown): number {
  if (!error || typeof error !== 'object') return 500;
  const errObj = error as { status?: number; statusCode?: number; code?: number; message?: string };
  if (typeof errObj.status === 'number') return errObj.status;
  if (typeof errObj.statusCode === 'number') return errObj.statusCode;
  if (typeof errObj.code === 'number' && errObj.code >= 400 && errObj.code < 600) {
    return errObj.code;
  }
  const msg = errObj.message ?? '';
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('400') || msg.includes('API_KEY_INVALID') || msg.includes('INVALID_ARGUMENT')) {
    return 400;
  }
  if (msg.includes('404') || msg.includes('NOT_FOUND')) return 404;
  return 500;
}

export function formatApiError(error: unknown): { status: number; message: string } {
  const status = extractStatus(error);
  const rawMessage = error instanceof Error ? error.message : 'An unexpected AI service error occurred.';

  if (status === 403 || rawMessage.includes('API_KEY_INVALID') || rawMessage.includes('GEMINI_API_KEY')) {
    return {
      status: status === 400 ? 400 : 403,
      message:
        'Unable to authenticate with Gemini API. Please check your API key in the Settings > Secrets panel.',
    };
  }
  if (status === 429) {
    return {
      status: 429,
      message:
        'Gemini API quota limit reached. Please wait a moment and try again, or verify your billing tier in Settings > Secrets.',
    };
  }
  if (status === 404) {
    return {
      status: 404,
      message: 'The requested AI model endpoint was not found. Please verify model configuration.',
    };
  }
  return {
    status,
    message: rawMessage || 'Failed to generate decision analysis. Please try again.',
  };
}

function clampWeight(value: unknown, fallback = 3): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(1, Math.min(5, Math.round(num)));
}

function normalizeImpact(value: unknown): ImpactLevel {
  if (value === 'High' || value === 'Medium' || value === 'Low') return value;
  return 'Medium';
}

function normalizeRatingLabel(rating: number, rawLabel?: unknown): RatingLabel {
  const valid: RatingLabel[] = ['Weak', 'Fair', 'Moderate', 'Strong', 'Standout'];
  if (typeof rawLabel === 'string' && valid.includes(rawLabel as RatingLabel)) {
    return rawLabel as RatingLabel;
  }
  return valid[Math.max(0, Math.min(4, rating - 1))];
}

function makeId(prefix: string, index: number): string {
  return `${prefix}-${index + 1}-${Math.random().toString(36).slice(2, 7)}`;
}

const ANALYSIS_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Concise 4 to 9 word title summarizing the decision.',
    },
    summary: {
      type: 'string',
      description: 'Neutral 1 to 2 sentence framing of the choice and what is at stake.',
    },
    keyTension: {
      type: 'string',
      description: 'One sharp sentence capturing the central trade-off that makes this decision difficult.',
    },
    options: {
      type: 'array',
      description: 'Between 2 and 4 clear, distinct options being compared. For a single yes/no question, create 2 options such as Proceed vs. Hold Off / Status Quo.',
      items: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'Short URL-safe slug identifier such as opt-a, opt-b.',
          },
          name: {
            type: 'string',
            description: 'Clear option label (2 to 5 words).',
          },
          tagline: {
            type: 'string',
            description: 'One concise phrase describing the essence of this path.',
          },
          pros: {
            type: 'array',
            description: '4 specific, concrete advantages of choosing this option.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'Short 3 to 6 word headline.' },
                detail: { type: 'string', description: '1 to 2 sentences explaining why this matters concretely.' },
                weight: { type: 'integer', description: 'Initial suggested importance from 1 (minor) to 5 (decisive).' },
              },
              required: ['title', 'detail', 'weight'],
            },
          },
          cons: {
            type: 'array',
            description: '4 specific, concrete drawbacks or risks of choosing this option.',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string', description: 'Short 3 to 6 word headline.' },
                detail: { type: 'string', description: '1 to 2 sentences explaining the concrete downside or risk.' },
                weight: { type: 'integer', description: 'Initial suggested severity from 1 (minor) to 5 (decisive).' },
              },
              required: ['title', 'detail', 'weight'],
            },
          },
          swot: {
            type: 'object',
            properties: {
              strengths: {
                type: 'array',
                description: '3 internal advantages inherent to this option.',
                items: {
                  type: 'object',
                  properties: {
                    point: { type: 'string' },
                    detail: { type: 'string' },
                    impact: { type: 'string', enum: ['High', 'Medium', 'Low'] },
                  },
                  required: ['point', 'detail', 'impact'],
                },
              },
              weaknesses: {
                type: 'array',
                description: '3 internal limitations or friction points inherent to this option.',
                items: {
                  type: 'object',
                  properties: {
                    point: { type: 'string' },
                    detail: { type: 'string' },
                    impact: { type: 'string', enum: ['High', 'Medium', 'Low'] },
                  },
                  required: ['point', 'detail', 'impact'],
                },
              },
              opportunities: {
                type: 'array',
                description: '3 external tailwinds or future upsides this option unlocks.',
                items: {
                  type: 'object',
                  properties: {
                    point: { type: 'string' },
                    detail: { type: 'string' },
                    impact: { type: 'string', enum: ['High', 'Medium', 'Low'] },
                  },
                  required: ['point', 'detail', 'impact'],
                },
              },
              threats: {
                type: 'array',
                description: '3 external risks, market shifts, or contingencies that could undermine this option.',
                items: {
                  type: 'object',
                  properties: {
                    point: { type: 'string' },
                    detail: { type: 'string' },
                    impact: { type: 'string', enum: ['High', 'Medium', 'Low'] },
                  },
                  required: ['point', 'detail', 'impact'],
                },
              },
            },
            required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
          },
        },
        required: ['id', 'name', 'tagline', 'pros', 'cons', 'swot'],
      },
    },
    comparisonCriteria: {
      type: 'array',
      description: '6 domain-relevant comparison dimensions that cleanly differentiate the options.',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string', description: 'Short 1 to 3 word dimension name (e.g., Upfront Cost, Reversibility).' },
          description: { type: 'string', description: 'Brief explanation of what this dimension measures.' },
          weight: { type: 'integer', description: 'Suggested importance from 1 to 5.' },
          evaluations: {
            type: 'array',
            description: 'One evaluation entry for every option id listed in options.',
            items: {
              type: 'object',
              properties: {
                optionId: { type: 'string', description: 'Must match one of the option ids in options.' },
                assessment: { type: 'string', description: 'Concise factual summary (6 to 16 words) for this cell.' },
                rating: { type: 'integer', description: 'Score from 1 (Weak) to 5 (Standout) on this criterion.' },
                label: { type: 'string', enum: ['Weak', 'Fair', 'Moderate', 'Strong', 'Standout'] },
              },
              required: ['optionId', 'assessment', 'rating', 'label'],
            },
          },
        },
        required: ['name', 'description', 'weight', 'evaluations'],
      },
    },
    guidance: {
      type: 'array',
      description: 'One concise conditional recommendation per option ("If you prioritize X, choose Option Y").',
      items: {
        type: 'object',
        properties: {
          condition: { type: 'string', description: 'Starts with "If you prioritize..." or "Choose this if..."' },
          recommendedOptionId: { type: 'string', description: 'Matching option id.' },
          reasoning: { type: 'string', description: 'One direct sentence tying this priority to the option.' },
        },
        required: ['condition', 'recommendedOptionId', 'reasoning'],
      },
    },
  },
  required: ['title', 'summary', 'keyTension', 'options', 'comparisonCriteria', 'guidance'],
};

const EXPAND_POINTS_SCHEMA = {
  type: 'object',
  properties: {
    points: {
      type: 'array',
      description: 'Exactly 2 fresh, non-redundant points that add new insight not covered by the existing points.',
      items: {
        type: 'object',
        properties: {
          title: { type: 'string' },
          detail: { type: 'string' },
          weight: { type: 'integer' },
        },
        required: ['title', 'detail', 'weight'],
      },
    },
  },
  required: ['points'],
};

const EVALUATE_CRITERION_SCHEMA = {
  type: 'object',
  properties: {
    description: {
      type: 'string',
      description: 'Concise one-sentence definition of what this criterion evaluates.',
    },
    weight: {
      type: 'integer',
      description: 'Suggested weight from 1 to 5.',
    },
    evaluations: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          optionId: { type: 'string' },
          assessment: { type: 'string' },
          rating: { type: 'integer' },
          label: { type: 'string', enum: ['Weak', 'Fair', 'Moderate', 'Strong', 'Standout'] },
        },
        required: ['optionId', 'assessment', 'rating', 'label'],
      },
    },
  },
  required: ['description', 'weight', 'evaluations'],
};

export interface RawAnalysisResult {
  title: string;
  summary: string;
  keyTension: string;
  options: DecisionOption[];
  comparisonCriteria: ComparisonCriterion[];
  guidance: ConditionalGuidance[];
}

export async function generateDecisionAnalysis(
  req: AnalyzeDecisionRequest
): Promise<RawAnalysisResult> {
  const ai = getAiClient();

  const cleanedOptions = (req.options ?? []).map((o) => o.trim()).filter(Boolean);
  const parts: string[] = [`Decision to analyze: ${req.prompt.trim()}`];

  if (cleanedOptions.length > 0) {
    parts.push(`Specific options the user wants to compare:\n${cleanedOptions.map((o, i) => `${i + 1}. ${o}`).join('\n')}`);
  } else {
    parts.push(
      'Identify the 2 to 3 most natural, distinct options implied by this decision (if it is a yes/no choice, frame the two options clearly such as taking the action vs. keeping the status quo).'
    );
  }

  if (req.context?.trim()) {
    parts.push(`User context, constraints, and priorities: ${req.context.trim()}`);
  }

  if (req.refinement?.trim() && req.previousDecision) {
    parts.push(
      `This is a refinement of an existing decision "${req.previousDecision.title}" comparing: ${req.previousDecision.options
        .map((o) => `${o.name} (id: ${o.id})`)
        .join(', ')}.`
    );
    parts.push(
      `New constraint or "what-if" scenario to incorporate across all pros/cons, comparison ratings, SWOT, and guidance: ${req.refinement.trim()}`
    );
  }

  const systemInstruction = [
    'You are an incisive, impartial decision strategist.',
    'Analyze the user decision objectively without preaching or fluff.',
    'Produce concrete, non-generic insights grounded in the specific decision and constraints.',
    'Avoid filler clichés; surface second-order effects, reversibility, opportunity costs, and hidden trade-offs.',
    'Ensure every comparison criterion includes an evaluation for every single optionId defined in options.',
    'Keep prose crisp, practical, and easy to scan in a structured workspace.',
  ].join(' ');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_ID,
      input: parts.join('\n\n'),
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'medium',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: ANALYSIS_SCHEMA,
      },
      store: false,
    })
  );

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('The AI returned an empty response. Please try again.');
  }

  const parsed = JSON.parse(rawText) as {
    title?: string;
    summary?: string;
    keyTension?: string;
    options?: Array<{
      id?: string;
      name?: string;
      tagline?: string;
      pros?: Array<{ title?: string; detail?: string; weight?: number }>;
      cons?: Array<{ title?: string; detail?: string; weight?: number }>;
      swot?: {
        strengths?: Array<{ point?: string; detail?: string; impact?: string }>;
        weaknesses?: Array<{ point?: string; detail?: string; impact?: string }>;
        opportunities?: Array<{ point?: string; detail?: string; impact?: string }>;
        threats?: Array<{ point?: string; detail?: string; impact?: string }>;
      };
    }>;
    comparisonCriteria?: Array<{
      name?: string;
      description?: string;
      weight?: number;
      evaluations?: Array<{
        optionId?: string;
        assessment?: string;
        rating?: number;
        label?: string;
      }>;
    }>;
    guidance?: Array<{
      condition?: string;
      recommendedOptionId?: string;
      reasoning?: string;
    }>;
  };

  if (!Array.isArray(parsed.options) || parsed.options.length < 2) {
    throw new Error('Could not extract at least two clear options for comparison. Try phrasing your choices explicitly.');
  }

  const mapSwot = (items: Array<{ point?: string; detail?: string; impact?: string }> | undefined, prefix: string): SwotItem[] =>
    (items ?? []).slice(0, 5).map((item, idx) => ({
      id: makeId(prefix, idx),
      point: (item.point ?? '').trim() || 'Key factor',
      detail: (item.detail ?? '').trim(),
      impact: normalizeImpact(item.impact),
    }));

  const options: DecisionOption[] = parsed.options.slice(0, 4).map((opt, idx) => {
    const id = (opt.id ?? `opt-${idx + 1}`).trim() || `opt-${idx + 1}`;
    return {
      id,
      name: (opt.name ?? `Option ${idx + 1}`).trim(),
      tagline: (opt.tagline ?? '').trim(),
      pros: (opt.pros ?? []).slice(0, 6).map((p, pIdx) => ({
        id: makeId(`${id}-pro`, pIdx),
        title: (p.title ?? '').trim() || 'Advantage',
        detail: (p.detail ?? '').trim(),
        weight: clampWeight(p.weight, 3),
        active: true,
      })),
      cons: (opt.cons ?? []).slice(0, 6).map((c, cIdx) => ({
        id: makeId(`${id}-con`, cIdx),
        title: (c.title ?? '').trim() || 'Trade-off',
        detail: (c.detail ?? '').trim(),
        weight: clampWeight(c.weight, 3),
        active: true,
      })),
      swot: {
        strengths: mapSwot(opt.swot?.strengths, `${id}-str`),
        weaknesses: mapSwot(opt.swot?.weaknesses, `${id}-wk`),
        opportunities: mapSwot(opt.swot?.opportunities, `${id}-opp`),
        threats: mapSwot(opt.swot?.threats, `${id}-thr`),
      },
    };
  });

  const validOptionIds = new Set(options.map((o) => o.id));

  const comparisonCriteria: ComparisonCriterion[] = (parsed.comparisonCriteria ?? [])
    .slice(0, 8)
    .map((crit, cIdx) => {
      const rawEvals = crit.evaluations ?? [];
      const evalById = new Map(rawEvals.map((e) => [e.optionId, e]));
      const evaluations = options.map((opt, oIdx) => {
        const matched = evalById.get(opt.id) ?? rawEvals[oIdx];
        const rating = clampWeight(matched?.rating, 3);
        return {
          optionId: opt.id,
          assessment: (matched?.assessment ?? 'Moderate fit on this criterion.').trim(),
          rating,
          label: normalizeRatingLabel(rating, matched?.label),
        };
      });

      return {
        id: makeId('crit', cIdx),
        name: (crit.name ?? `Criterion ${cIdx + 1}`).trim(),
        description: (crit.description ?? '').trim(),
        weight: clampWeight(crit.weight, 3),
        evaluations,
      };
    });

  const guidance: ConditionalGuidance[] = (parsed.guidance ?? [])
    .filter((g) => g.condition && g.reasoning)
    .map((g, idx) => ({
      condition: (g.condition ?? '').trim(),
      recommendedOptionId: validOptionIds.has(g.recommendedOptionId ?? '')
        ? (g.recommendedOptionId as string)
        : options[idx % options.length].id,
      reasoning: (g.reasoning ?? '').trim(),
    }));

  return {
    title: (parsed.title ?? req.prompt.slice(0, 60)).trim(),
    summary: (parsed.summary ?? '').trim(),
    keyTension: (parsed.keyTension ?? '').trim(),
    options,
    comparisonCriteria,
    guidance,
  };
}

export async function generateMorePoints(req: ExpandPointsRequest): Promise<DecisionPoint[]> {
  const ai = getAiClient();
  const label = req.kind === 'pros' ? 'advantages (pros)' : 'drawbacks or risks (cons)';

  const prompt = [
    `Decision: ${req.decisionTitle}`,
    req.context ? `Context: ${req.context}` : '',
    `Option being examined: ${req.optionName}`,
    req.otherOptionNames.length > 0 ? `Compared against: ${req.otherOptionNames.join(', ')}` : '',
    `Already listed ${label}:\n${req.existingTitles.map((t) => `- ${t}`).join('\n') || '(none)'}`,
    `Generate 2 distinct, sharp, second-order ${label} for "${req.optionName}" that are NOT duplicates of the ones already listed.`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_ID,
      input: prompt,
      system_instruction:
        'You are an incisive decision analyst. Surface non-obvious, practical points without repeating prior items.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EXPAND_POINTS_SCHEMA,
      },
      store: false,
    })
  );

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('AI returned an empty response while expanding points.');
  }

  const parsed = JSON.parse(rawText) as {
    points?: Array<{ title?: string; detail?: string; weight?: number }>;
  };

  return (parsed.points ?? []).slice(0, 2).map((p, idx) => ({
    id: makeId(`exp-${req.kind}`, idx),
    title: (p.title ?? 'Additional insight').trim(),
    detail: (p.detail ?? '').trim(),
    weight: clampWeight(p.weight, 3),
    active: true,
  }));
}

export async function evaluateCustomCriterion(
  req: EvaluateCriterionRequest
): Promise<ComparisonCriterion> {
  const ai = getAiClient();

  const prompt = [
    `Decision: ${req.decisionTitle}`,
    req.context ? `Context: ${req.context}` : '',
    `New comparison criterion to evaluate: ${req.criterionName}`,
    req.criterionDescription ? `Criterion notes: ${req.criterionDescription}` : '',
    `Options to score:\n${req.options.map((o) => `- ${o.name} (id: ${o.id}): ${o.tagline}`).join('\n')}`,
    'Evaluate every listed option objectively on this criterion with a 1-5 rating and concise cell summary.',
  ]
    .filter(Boolean)
    .join('\n\n');

  const interaction = await withRetry(() =>
    ai.interactions.create({
      model: MODEL_ID,
      input: prompt,
      system_instruction:
        'You are an objective decision analyst. Provide balanced, concrete evaluations for every optionId.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EVALUATE_CRITERION_SCHEMA,
      },
      store: false,
    })
  );

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('AI returned an empty response while evaluating criterion.');
  }

  const parsed = JSON.parse(rawText) as {
    description?: string;
    weight?: number;
    evaluations?: Array<{
      optionId?: string;
      assessment?: string;
      rating?: number;
      label?: string;
    }>;
  };

  const evalById = new Map((parsed.evaluations ?? []).map((e) => [e.optionId, e]));
  const evaluations = req.options.map((opt, idx) => {
    const matched = evalById.get(opt.id) ?? parsed.evaluations?.[idx];
    const rating = clampWeight(matched?.rating, 3);
    return {
      optionId: opt.id,
      assessment: (matched?.assessment ?? 'Moderate alignment with this criterion.').trim(),
      rating,
      label: normalizeRatingLabel(rating, matched?.label),
    };
  });

  return {
    id: makeId('crit-custom', 0),
    name: req.criterionName.trim(),
    description: (req.criterionDescription?.trim() || parsed.description || '').trim(),
    weight: clampWeight(parsed.weight, 4),
    evaluations,
    isCustom: true,
  };
}
