export type AnalysisView = 'pros-cons' | 'comparison' | 'swot';

export type ImpactLevel = 'High' | 'Medium' | 'Low';

export type RatingLabel = 'Weak' | 'Fair' | 'Moderate' | 'Strong' | 'Standout';

export interface DecisionPoint {
  id: string;
  title: string;
  detail: string;
  weight: number; // 1 to 5
  active: boolean;
  isCustom?: boolean;
}

export interface SwotItem {
  id: string;
  point: string;
  detail: string;
  impact: ImpactLevel;
}

export interface SwotMatrix {
  strengths: SwotItem[];
  weaknesses: SwotItem[];
  opportunities: SwotItem[];
  threats: SwotItem[];
}

export interface DecisionOption {
  id: string;
  name: string;
  tagline: string;
  pros: DecisionPoint[];
  cons: DecisionPoint[];
  swot: SwotMatrix;
}

export interface CriterionEvaluation {
  optionId: string;
  assessment: string;
  rating: number; // 1 to 5
  label: RatingLabel;
}

export interface ComparisonCriterion {
  id: string;
  name: string;
  description: string;
  weight: number; // 1 to 5
  evaluations: CriterionEvaluation[];
  isCustom?: boolean;
}

export interface ConditionalGuidance {
  condition: string;
  recommendedOptionId: string;
  reasoning: string;
}

export interface DecisionRecord {
  id: string;
  prompt: string;
  context: string;
  title: string;
  summary: string;
  keyTension: string;
  options: DecisionOption[];
  comparisonCriteria: ComparisonCriterion[];
  guidance: ConditionalGuidance[];
  refinementHistory: string[];
  chosenOptionId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnalyzeDecisionRequest {
  prompt: string;
  options?: string[];
  context?: string;
  refinement?: string;
  previousDecision?: {
    title: string;
    prompt: string;
    context: string;
    options: Array<{ id: string; name: string }>;
  };
}

export interface ExpandPointsRequest {
  decisionTitle: string;
  context: string;
  optionName: string;
  otherOptionNames: string[];
  kind: 'pros' | 'cons';
  existingTitles: string[];
}

export interface EvaluateCriterionRequest {
  decisionTitle: string;
  context: string;
  criterionName: string;
  criterionDescription?: string;
  options: Array<{ id: string; name: string; tagline: string }>;
}
