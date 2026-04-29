export type DimensionKey =
  | 'motivation'
  | 'industryReady'
  | 'resources'
  | 'timeCommitment'
  | 'execution'
  | 'riskDecision'

export type Grade = '高风险' | '准备不足' | '可尝试' | '良好' | '优势局'

export interface QuestionOption {
  label: string
  value: number
}

export interface Question {
  id: number
  text: string
  note?: string
  options: QuestionOption[]
  dimension: DimensionKey | 'industry'
}

export interface IndustryData {
  id: number
  name: string
  trend: number
  competition: number
  entryBarrier: number
  capitalBarrier: number
  techBarrier: number
  timeRequirement: number
  saturation: number
  beginnerFriendly: number
}

export interface DimensionScore {
  key: DimensionKey
  label: string
  score: number
  rawAvg: number
}

export interface SummaryTemplate {
  id: number
  name: string
  grade: Grade
  weakDimension: DimensionKey | null
  conclusion: string
  analysis: string
  risks: string[]
  actions: string[]
}

export interface DimensionAdviceCard {
  key: DimensionKey
  label: string
  score: number
  diagnosis: string        // 当前问题
  scenarios: string[]      // 典型情况（2-3条）
  actions: string[]        // 下一步行动（3条，含时间/频率）
  upliftHint: string       // 提升预期
}

export interface SimulationResult {
  current: number
  optimized: number
  improvements: string[]
}

export interface AssessmentResult {
  successRate: number
  grade: Grade
  dimensions: DimensionScore[]
  dimensionAdviceCards: DimensionAdviceCard[]
  industry: IndustryData
  template: SummaryTemplate
  risks: string[]
  actions: string[]
  simulation: SimulationResult
}

export type AppPage = 'home' | 'quiz' | 'result'

export type Answers = Record<number, number>
