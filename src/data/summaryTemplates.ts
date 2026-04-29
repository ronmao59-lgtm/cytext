import { templatesPartA } from './summaryTemplates.part1'
import { templatesPartB } from './summaryTemplates.part2'
import type { SummaryTemplate } from '../types'

export const summaryTemplates: SummaryTemplate[] = [
  ...templatesPartA,
  ...templatesPartB,
]

export type { SummaryTemplate }
