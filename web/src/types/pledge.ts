export type Level = "상" | "중" | "하";
export type QuadrantCode = "Q1" | "Q2" | "Q3" | "Q4";

export interface PledgeScores {
  specificity: number;
  execution: number;
  quantitative: number;
  governance: number;
  total: number;
}

export interface PledgeScoreReasons {
  specificity: string;
  execution: string;
  quantitative: string;
  governance: string;
}

export interface AxisClassification {
  level: Level;
  score: number;
  reason: string;
}

export interface PledgeItem {
  pledge_id: string;
  source_id: string;
  candidate: string;
  party: string;
  region: string;
  category: string;
  raw_category: string;
  detail_text?: string;
  department: string;
  status: string;
  base_date: string;
  title: string;
  raw_text: string;
  source_file: string;
  scores: PledgeScores;
  score_reasons: PledgeScoreReasons;
  impact: AxisClassification;
  sensitivity: AxisClassification;
  quadrant: QuadrantCode;
  quadrant_label: string;
  quadrant_description: string;
  agent_trace: string[];
  user_adjusted?: boolean;
  adjustment_note?: string;
}

export interface CandidateStat {
  candidate: string;
  party: string;
  region: string;
  count: number;
  avg_total: number;
  avg_specificity: number;
  avg_execution: number;
  avg_quantitative: number;
  avg_governance: number;
  avg_impact: number;
  avg_sensitivity: number;
}

export interface MacroIndicatorRow {
  source_file: string;
  대분류?: string;
  중분류?: string;
  소분류?: string;
  계?: string;
  [key: string]: string | undefined;
}

export interface PledgeDatasetSummary {
  generated_at: string;
  source_files: string[];
  total_count: number;
  categories: string[];
  regions: string[];
  quadrant_counts: Record<QuadrantCode, number>;
  candidate_stats: CandidateStat[];
  macro_indicators?: MacroIndicatorRow[];
}

export interface PledgeDataset {
  summary: PledgeDatasetSummary;
  pledges: PledgeItem[];
}
