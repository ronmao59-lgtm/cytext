import type { DimensionKey, IndustryData } from '../types'
import { dimensionRisks, industryRiskRules } from '../data/riskTemplates'
import { dimensionAdvice, industryAdviceRules } from '../data/adviceTemplates'

// 根据分数选取模板行索引（低/中/高 → 0/1/2）
function scoreIndex(score: number): 0 | 1 | 2 {
  if (score < 40) return 0
  if (score < 65) return 1
  return 2
}

// 按分数从低到高排列维度（排除 motivation，权重最低）
const RANKED_DIMS: DimensionKey[] = [
  'resources', 'timeCommitment', 'industryReady', 'execution', 'riskDecision', 'motivation',
]

function sortedByScore(dimScores: Record<DimensionKey, number>): DimensionKey[] {
  return RANKED_DIMS.slice().sort((a, b) => dimScores[a] - dimScores[b])
}

// 从行业规则中找第一条满足条件的
function pickIndustryItem<T extends { condition: (ind: IndustryData) => boolean }>(
  rules: T[],
  industry: IndustryData,
  exclude: string[],
  getLabel: (r: T) => string,
): string | null {
  for (const rule of rules) {
    const label = getLabel(rule)
    if (!exclude.includes(label) && rule.condition(industry)) return label
  }
  return null
}

export function generateRisks(
  dimScores: Record<DimensionKey, number>,
  industry: IndustryData,
): string[] {
  const sorted = sortedByScore(dimScores)
  const [weakest, second] = sorted

  const result: string[] = []

  // 最弱维度取 index 0 的条目
  const weakIdx = scoreIndex(dimScores[weakest])
  result.push(dimensionRisks[weakest][weakIdx][0])

  // 第二弱维度取 index 0 的条目（不重复）
  const secondIdx = scoreIndex(dimScores[second])
  const secondRisk = dimensionRisks[second][secondIdx][0]
  if (!result.includes(secondRisk)) result.push(secondRisk)

  // 行业风险补一条
  const industryRisk = pickIndustryItem(
    industryRiskRules,
    industry,
    result,
    r => r.risk,
  )
  if (industryRisk) result.push(industryRisk)

  // 如果行业没有匹配，从最弱维度取第二条兜底
  if (result.length < 3) {
    const fallback = dimensionRisks[weakest][weakIdx][1]
    if (!result.includes(fallback)) result.push(fallback)
  }

  return result.slice(0, 3)
}

export function generateAdvice(
  dimScores: Record<DimensionKey, number>,
  industry: IndustryData,
): string[] {
  const sorted = sortedByScore(dimScores)
  const [weakest, second] = sorted

  const result: string[] = []

  // 最弱维度取前 2 条
  const weakIdx = scoreIndex(dimScores[weakest])
  result.push(dimensionAdvice[weakest][weakIdx][0])
  result.push(dimensionAdvice[weakest][weakIdx][1])

  // 第二弱维度取 1 条
  const secondIdx = scoreIndex(dimScores[second])
  const secondAdvice = dimensionAdvice[second][secondIdx][0]
  if (!result.includes(secondAdvice)) result.push(secondAdvice)

  // 行业建议补 1 条
  const industryAdvice = pickIndustryItem(
    industryAdviceRules,
    industry,
    result,
    r => r.advice,
  )
  if (industryAdvice) result.push(industryAdvice)

  return result.slice(0, 4)
}
