export type ModuleId =
  | 'home'
  | 'legal'
  | 'checklist'
  | 'go-or-wait'
  | 'scenarios'
  | 'quiz'
  | 'passport';

export type SkillTopic =
  | 'legal'
  | 'vehicle'
  | 'weather'
  | 'terrain'
  | 'behavior';

export type AgeGroup = '' | 'under_16' | 'age_16_17' | 'age_18_plus';
export type VehicleType = '' | 'bicycle_ebike' | 'moped' | 'motorcycle' | 'unknown';
export type LegalStatus = '' | 'eligible' | 'ineligible' | 'unknown';
export type ComponentStatus = '' | 'ok' | 'faulty' | 'unknown';
export type WeatherStatus = '' | 'normal' | 'mild' | 'severe';
export type VisibilityStatus = '' | 'clear' | 'mild' | 'severe';
export type RoadStatus = '' | 'normal' | 'mild' | 'blocked';
export type HazardStatus = '' | 'none' | 'landslide' | 'flood';

export type OtherFactorId =
  | 'helmet_issue'
  | 'peer_pressure'
  | 'fatigue'
  | 'heavy_traffic';

export interface GoOrWaitInput {
  age: AgeGroup;
  vehicle: VehicleType;
  legal: LegalStatus;
  brake: ComponentStatus;
  tire: ComponentStatus;
  weather: WeatherStatus;
  visibility: VisibilityStatus;
  road: RoadStatus;
  hazard: HazardStatus;
  otherFactors: OtherFactorId[];
  inTransitContext: boolean;
}

export type RuleCode = 'R01' | 'R02' | 'R03' | 'R04' | 'R05' | 'R06' | 'R07' | 'R08';

export type DecisionLevel = 'red' | 'insufficient' | 'yellow' | 'green';

export interface TriggeredRule {
  code: RuleCode;
  level: DecisionLevel;
  title: string;
  detail: string;
}

export interface GoOrWaitResult {
  level: DecisionLevel;
  headline: string;
  summary: string;
  actions: string[];
  triggeredRules: TriggeredRule[];
  missingFields: string[];
  minorFactors: string[];
  recommendedScenarioId: string;
}

export type ChecklistChoice = 'unset' | 'pass' | 'fail' | 'unknown';

export interface ChecklistItemDef {
  id: string;
  title: string;
  description: string;
  critical: boolean;
  topic: SkillTopic;
}

export interface ScenarioItem {
  id: string;
  situation: string;
  correctOption: string;
  wrongOption1: string;
  wrongOption2: string;
  explanation: string;
  topic: SkillTopic;
  relatedRules: RuleCode[];
}

export interface QuizQuestion {
  id: string;
  level: 1 | 2 | 3;
  question: string;
  correctOption: string;
  wrongOption1: string;
  wrongOption2: string;
  explanation: string;
  topic: SkillTopic;
}

export interface ShuffledChoice {
  key: string;
  text: string;
  isCorrect: boolean;
}

export interface AttemptRecord {
  id: string;
  firstAttemptCorrect: boolean;
  latestCorrect: boolean;
  attempts: number;
  topic: SkillTopic;
}

export interface SafeGoProgress {
  version: number;
  updatedAt: string;
  scenarios: Record<string, AttemptRecord>;
  quiz: Record<string, AttemptRecord>;
  checklistCompletedCount: number;
  goOrWaitRunCount: number;
  legalCheckCount: number;
}

export interface RuleTestCase {
  id: string;
  name: string;
  expectedLevel: DecisionLevel;
  expectedRuleCodes: RuleCode[];
  input: GoOrWaitInput;
}
