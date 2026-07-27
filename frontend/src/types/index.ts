export interface Criterion {
  name: string
  weight: number
  description?: string
  levels?: number[]
}

export interface Rubric {
  id?: number
  name: string
  task_description: string
  criteria: Criterion[]
}

export interface ScoreDetail {
  score: number
  reason: string
}

export interface EvaluationResult {
  scores: Record<string, ScoreDetail>
  overall_score: number
  strengths: string[]
  weaknesses: string[]
  recommendations: string[]
}

export interface CompareResult {
  results: Record<string, EvaluationResult>
  winner: string
  winner_reasons: string[]
  ranking: string[]
}

export interface HistoryItem {
  id: number
  action_type: string
  input_preview: string
  output_preview: string
  created_at: string
}

export interface EvaluationHistoryItem {
  id: number
  question: string
  overall_score: number
  created_at: string
}

export interface Tab {
  id: string
  label: string
  icon: string
}
