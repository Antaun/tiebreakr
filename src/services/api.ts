import type {
  AnalyzeDecisionRequest,
  ComparisonCriterion,
  ConditionalGuidance,
  DecisionOption,
  DecisionPoint,
  EvaluateCriterionRequest,
  ExpandPointsRequest,
} from '../types/decision';

export interface AnalyzeDecisionResponse {
  title: string;
  summary: string;
  keyTension: string;
  options: DecisionOption[];
  comparisonCriteria: ComparisonCriterion[];
  guidance: ConditionalGuidance[];
}

async function postJson<TResponse>(url: string, payload: unknown): Promise<TResponse> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as { error?: string } & TResponse;
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export function analyzeDecisionApi(
  payload: AnalyzeDecisionRequest
): Promise<AnalyzeDecisionResponse> {
  return postJson<AnalyzeDecisionResponse>('/api/decisions/analyze', payload);
}

export async function expandPointsApi(payload: ExpandPointsRequest): Promise<DecisionPoint[]> {
  const data = await postJson<{ points: DecisionPoint[] }>('/api/decisions/expand-points', payload);
  return data.points;
}

export async function evaluateCriterionApi(
  payload: EvaluateCriterionRequest
): Promise<ComparisonCriterion> {
  const data = await postJson<{ criterion: ComparisonCriterion }>(
    '/api/decisions/evaluate-criterion',
    payload
  );
  return data.criterion;
}
