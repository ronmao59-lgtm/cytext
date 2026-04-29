import type { Answers, AssessmentResult, DimensionKey, DimensionScore, Grade, SimulationResult } from '../types'
import { industries } from '../data/industries'
import { summaryTemplates } from '../data/summaryTemplates'
import { generateRisks, generateAdvice } from './dynamicContent'
import { dimensionAdviceSets, pickAdviceCard } from '../data/dimensionAdvice'

const DIMENSION_LABELS: Record<DimensionKey, string> = {
  motivation: '创业动机与状态',
  industryReady: '行业准备度',
  resources: '资源基础',
  timeCommitment: '时间投入',
  execution: '执行力',
  riskDecision: '风险与决策',
}

const DIMENSION_QUESTIONS: Record<DimensionKey, number[]> = {
  motivation: [1, 2],
  industryReady: [4, 5],
  resources: [6, 7, 8, 9],
  timeCommitment: [10, 11, 12],
  execution: [13, 14, 15],
  riskDecision: [16, 17, 18],
}

const DIMENSION_WEIGHTS: Record<DimensionKey, number> = {
  industryReady: 0.18,
  resources: 0.22,
  timeCommitment: 0.18,
  execution: 0.22,
  riskDecision: 0.12,
  motivation: 0.08,
}

function calcDimensionScore(answers: Answers, questionIds: number[]): { score: number; rawAvg: number } {
  const values = questionIds.map(id => answers[id] ?? 1)
  const rawAvg = values.reduce((a, b) => a + b, 0) / values.length
  return { score: (rawAvg / 5) * 100, rawAvg }
}

function calcUserAbility(dimScores: Record<DimensionKey, number>): number {
  return (Object.keys(DIMENSION_WEIGHTS) as DimensionKey[]).reduce((sum, key) => {
    return sum + dimScores[key] * DIMENSION_WEIGHTS[key]
  }, 0)
}

function calcIndustryDifficulty(ind: typeof industries[0]): number {
  const raw =
    ind.competition * 0.2 +
    ind.entryBarrier * 0.2 +
    ind.capitalBarrier * 0.2 +
    ind.techBarrier * 0.15 +
    ind.timeRequirement * 0.15 +
    ind.saturation * 0.1
  return (raw / 5) * 100
}

function calcIndustryOpportunity(ind: typeof industries[0]): number {
  const raw = ind.trend * 0.6 + ind.beginnerFriendly * 0.4
  return (raw / 5) * 100
}

function getGrade(rate: number): Grade {
  if (rate < 40) return '高风险'
  if (rate < 60) return '准备不足'
  if (rate < 75) return '可尝试'
  if (rate < 85) return '良好'
  return '优势局'
}

const DIMENSION_PRIORITY: DimensionKey[] = [
  'resources', 'timeCommitment', 'industryReady', 'execution', 'riskDecision', 'motivation',
]

function matchTemplate(grade: Grade, dimScores: Record<DimensionKey, number>) {
  const gradeTemplates = summaryTemplates.filter(t => t.grade === grade)

  // For high grades, find highest dimension
  if (grade === '优势局' || grade === '良好') {
    const highest = DIMENSION_PRIORITY.slice().sort(
      (a, b) => dimScores[b] - dimScores[a]
    )[0]
    const match = gradeTemplates.find(t => t.weakDimension === highest)
    return match ?? gradeTemplates.find(t => t.weakDimension === null) ?? gradeTemplates[0]
  }

  // For lower grades, find lowest dimension by priority
  const lowest = DIMENSION_PRIORITY.find(key =>
    dimScores[key] === Math.min(...DIMENSION_PRIORITY.map(k => dimScores[k]))
  ) ?? DIMENSION_PRIORITY[0]

  const match = gradeTemplates.find(t => t.weakDimension === lowest)
  return match ?? gradeTemplates[0]
}

function calcSimulation(
  dimScores: Record<DimensionKey, number>,
  currentRate: number,
  industry: typeof industries[0]
): SimulationResult {
  const improvements: string[] = []
  const boosted = { ...dimScores }

  // Boost the two lowest dimensions by +20 points (capped at 100)
  const sorted = DIMENSION_PRIORITY.slice().sort((a, b) => dimScores[a] - dimScores[b])
  const toBoost = sorted.slice(0, 2)

  toBoost.forEach(key => {
    const before = dimScores[key]
    boosted[key] = Math.min(100, before + 20)
    const label = DIMENSION_LABELS[key]
    improvements.push(`提升「${label}」：${Math.round(before)}分 → ${Math.round(boosted[key])}分`)
  })

  const newAbility = calcUserAbility(boosted)
  const opportunity = calcIndustryOpportunity(industry)
  const difficulty = calcIndustryDifficulty(industry)
  const optimized = Math.min(95, Math.max(15, Math.round(newAbility * 0.75 + opportunity * 0.15 - difficulty * 0.10)))

  return { current: currentRate, optimized, improvements }
}

export function calcResult(answers: Answers): AssessmentResult {
  const industryId = answers[3] ?? 26
  const industry = industries.find(i => i.id === industryId) ?? industries[industries.length - 1]

  const dimensionScores: DimensionScore[] = (Object.keys(DIMENSION_QUESTIONS) as DimensionKey[]).map(key => {
    const { score, rawAvg } = calcDimensionScore(answers, DIMENSION_QUESTIONS[key])
    return { key, label: DIMENSION_LABELS[key], score, rawAvg }
  })

  const dimScoreMap = Object.fromEntries(
    dimensionScores.map(d => [d.key, d.score])
  ) as Record<DimensionKey, number>

  const userAbility = calcUserAbility(dimScoreMap)
  const opportunity = calcIndustryOpportunity(industry)
  const difficulty = calcIndustryDifficulty(industry)

  const rawRate = userAbility * 0.75 + opportunity * 0.15 - difficulty * 0.10
  const successRate = Math.min(95, Math.max(15, Math.round(rawRate)))
  const grade = getGrade(successRate)

  const template = matchTemplate(grade, dimScoreMap)

  const risks = generateRisks(dimScoreMap, industry)
  const actions = generateAdvice(dimScoreMap, industry)

  const adviceCards = dimensionScores.map(d => ({
    key: d.key,
    label: d.label,
    score: d.score,
    ...pickAdviceCard(dimensionAdviceSets[d.key], d.score),
  }))

  const simulation = calcSimulation(dimScoreMap, successRate, industry)

  return { successRate, grade, dimensions: dimensionScores, dimensionAdviceCards: adviceCards, industry, template, risks, actions, simulation }
}
