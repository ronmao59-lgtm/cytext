import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar,
  ResponsiveContainer, Tooltip
} from 'recharts'
import type { AssessmentResult } from '../types'

interface ResultPageProps {
  result: AssessmentResult
  onRestart: () => void
}

const GRADE_COLORS: Record<string, string> = {
  '高风险': 'text-red-600',
  '准备不足': 'text-orange-500',
  '可尝试': 'text-yellow-600',
  '良好': 'text-blue-600',
  '优势局': 'text-emerald-600',
}

const GRADE_BG: Record<string, string> = {
  '高风险': 'bg-red-50 border-red-100',
  '准备不足': 'bg-orange-50 border-orange-100',
  '可尝试': 'bg-yellow-50 border-yellow-100',
  '良好': 'bg-blue-50 border-blue-100',
  '优势局': 'bg-emerald-50 border-emerald-100',
}

const SCORE_BAR_COLOR = (score: number) => {
  if (score >= 75) return 'bg-emerald-500'
  if (score >= 55) return 'bg-blue-500'
  if (score >= 40) return 'bg-yellow-500'
  return 'bg-red-500'
}

export function ResultPage({ result, onRestart }: ResultPageProps) {
  const { successRate, grade, dimensions, dimensionAdviceCards, industry, template, risks, actions, simulation } = result
  const captureRef = useRef<HTMLDivElement>(null)
  const [capturing, setCapturing] = useState(false)

  async function handleDownloadImage() {
    if (!captureRef.current || capturing) return
    setCapturing(true)
    try {
      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#0f172a',
        width: 720,
        windowWidth: 720,
      })
      const link = document.createElement('a')
      link.download = 'startup-assessment-result.png'
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      setCapturing(false)
    }
  }

  const radarData = dimensions.map(d => ({
    subject: d.label.replace('创业动机与状态', '动机状态').replace('行业准备度', '行业准备').replace('风险与决策', '风险决策'),
    score: Math.round(d.score),
    fullMark: 100,
  }))

  const industryFields = [
    { label: '行业趋势', value: industry.trend },
    { label: '竞争强度', value: industry.competition },
    { label: '进入门槛', value: industry.entryBarrier },
    { label: '资金门槛', value: industry.capitalBarrier },
    { label: '技术门槛', value: industry.techBarrier },
    { label: '时间要求', value: industry.timeRequirement },
    { label: '市场饱和度', value: industry.saturation },
    { label: '新手友好度', value: industry.beginnerFriendly },
  ]

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-3xl mx-auto space-y-6">

        {/* ── 截图专用卡片（隐藏在页面流之外，仅用于 html2canvas） ── */}
        <div
          ref={captureRef}
          style={{
            position: 'fixed',
            left: '-9999px',
            top: 0,
            width: '720px',
            background: '#0f172a',
            padding: '48px 40px 40px',
            fontFamily: '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif',
          }}
        >
          <CaptureCard result={result} radarData={radarData} />
        </div>

        {/* Header score card */}
        <div className={`rounded-3xl border p-8 text-center ${GRADE_BG[grade]}`}>
          <div className="text-6xl font-black text-slate-900 mb-1">{successRate}%</div>
          <div className={`text-2xl font-bold mb-3 ${GRADE_COLORS[grade]}`}>{grade}</div>
          <p className="text-slate-700 text-base leading-relaxed max-w-md mx-auto">
            {template.conclusion}
          </p>
        </div>

        {/* Radar chart */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">六维能力雷达图</h2>
          <ResponsiveContainer width="100%" height={280}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="subject"
                tick={{ fontSize: 12, fill: '#64748b' }}
              />
              <Radar
                name="得分"
                dataKey="score"
                stroke="#3b82f6"
                fill="#3b82f6"
                fillOpacity={0.2}
                strokeWidth={2}
              />
              <Tooltip
                formatter={(value: number) => [`${value}分`, '得分']}
                contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Dimension advice cards */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 px-1">维度诊断与建议</h2>
          {dimensionAdviceCards.map(card => (
            <div key={card.key} className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-slate-900">{card.label}</span>
                <span className={`text-sm font-bold px-3 py-1 rounded-full ${
                  card.score >= 75 ? 'bg-emerald-50 text-emerald-700' :
                  card.score >= 55 ? 'bg-blue-50 text-blue-700' :
                  card.score >= 40 ? 'bg-yellow-50 text-yellow-700' :
                  'bg-red-50 text-red-700'
                }`}>
                  {Math.round(card.score)} 分
                </span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden mb-5">
                <div
                  className={`h-full rounded-full ${SCORE_BAR_COLOR(card.score)}`}
                  style={{ width: `${card.score}%` }}
                />
              </div>

              {/* Diagnosis */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">当前问题</div>
                <p className="text-sm text-slate-700 leading-relaxed">{card.diagnosis}</p>
              </div>

              {/* Scenarios */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">典型情况</div>
                <ul className="space-y-1.5">
                  {card.scenarios.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-slate-600">
                      <span className="text-slate-300 mt-0.5">·</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Actions */}
              <div className="mb-4">
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">下一步行动</div>
                <ol className="space-y-2">
                  {card.actions.map((a, i) => (
                    <li key={i} className="flex gap-3 text-sm text-slate-700">
                      <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      {a}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Uplift hint */}
              <div className="bg-slate-50 rounded-xl px-4 py-2.5 text-xs text-slate-500">
                {card.upliftHint}
              </div>
            </div>
          ))}
        </div>

        {/* Industry analysis */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-1">行业分析</h2>
          <p className="text-sm text-slate-500 mb-4">目标行业：{industry.name}</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {industryFields.map(f => (
              <div key={f.label} className="bg-slate-50 rounded-2xl p-3 text-center">
                <div className="text-xs text-slate-500 mb-1">{f.label}</div>
                <div className="flex justify-center gap-0.5">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div
                      key={i}
                      className={`w-3 h-3 rounded-sm ${i <= f.value ? 'bg-blue-500' : 'bg-slate-200'}`}
                    />
                  ))}
                </div>
                <div className="text-xs font-semibold text-slate-700 mt-1">{f.value}/5</div>
              </div>
            ))}
          </div>
        </div>

        {/* Match table */}
        <MatchTable result={result} />

        {/* Risks */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">Top 3 风险提示</h2>
          <div className="space-y-3">
            {risks.map((risk, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-6 h-6 rounded-full bg-red-100 text-red-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{risk}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">行动建议</h2>
          <div className="space-y-3">
            {actions.map((action, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <p className="text-slate-700 text-sm leading-relaxed">{action}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Simulation */}
        <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-2">成功率提升模拟</h2>
          <p className="text-sm text-slate-500 mb-5">如果你提升以下两个最弱维度，成功率预计变化：</p>
          <div className="flex items-center gap-4 mb-5">
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-slate-700">{simulation.current}%</div>
              <div className="text-xs text-slate-500 mt-1">当前成功率</div>
            </div>
            <div className="text-2xl text-slate-400">→</div>
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-emerald-600">{simulation.optimized}%</div>
              <div className="text-xs text-slate-500 mt-1">优化后预估</div>
            </div>
            <div className="text-center flex-1">
              <div className="text-3xl font-black text-blue-600">
                +{simulation.optimized - simulation.current}%
              </div>
              <div className="text-xs text-slate-500 mt-1">提升空间</div>
            </div>
          </div>
          <div className="space-y-2">
            {simulation.improvements.map((imp, i) => (
              <div key={i} className="flex items-center gap-2 text-sm text-slate-600 bg-slate-50 rounded-xl px-4 py-2.5">
                <span className="text-emerald-500 font-bold">↑</span>
                {imp}
              </div>
            ))}
          </div>
        </div>

        {/* Restart + Download */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pb-8">
          <button
            onClick={handleDownloadImage}
            disabled={capturing}
            className="flex-1 sm:flex-none sm:px-8 py-4 rounded-2xl font-semibold text-base transition-colors bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {capturing ? '生成中...' : '保存结果图片'}
          </button>
          <button
            onClick={onRestart}
            className="flex-1 sm:flex-none sm:px-8 py-4 rounded-2xl border-2 border-slate-300 text-slate-700 font-semibold text-base hover:bg-slate-100 transition-colors"
          >
            重新测评
          </button>
        </div>
      </div>
    </div>
  )
}

function MatchTable({ result }: { result: AssessmentResult }) {
  const { dimensions, industry } = result

  const matchRows = [
    {
      label: '行业准备度',
      user: dimensions.find(d => d.key === 'industryReady')?.score ?? 0,
      industryNeed: industry.entryBarrier * 20,
    },
    {
      label: '资金储备',
      user: dimensions.find(d => d.key === 'resources')?.score ?? 0,
      industryNeed: industry.capitalBarrier * 20,
    },
    {
      label: '时间投入',
      user: dimensions.find(d => d.key === 'timeCommitment')?.score ?? 0,
      industryNeed: industry.timeRequirement * 20,
    },
    {
      label: '技术能力',
      user: dimensions.find(d => d.key === 'execution')?.score ?? 0,
      industryNeed: industry.techBarrier * 20,
    },
  ]

  return (
    <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm">
      <h2 className="text-lg font-bold text-slate-900 mb-4">你 vs 行业要求</h2>
      <div className="space-y-4">
        {matchRows.map(row => {
          const gap = row.industryNeed - row.user
          const matched = gap <= 0
          return (
            <div key={row.label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-slate-700">{row.label}</span>
                <span className={matched ? 'text-emerald-600 font-semibold' : 'text-orange-500 font-semibold'}>
                  {matched ? '已达标' : `差距 ${Math.round(gap)}分`}
                </span>
              </div>
              <div className="relative h-3 bg-slate-100 rounded-full overflow-hidden">
                <div
                  className="absolute h-full bg-blue-400 rounded-full"
                  style={{ width: `${Math.min(100, row.user)}%` }}
                />
                <div
                  className="absolute h-full border-r-2 border-orange-400"
                  style={{ width: `${Math.min(100, row.industryNeed)}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-slate-400 mt-0.5">
                <span>你的得分：{Math.round(row.user)}分</span>
                <span>行业要求：{Math.round(row.industryNeed)}分</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ── 截图专用卡片 ──────────────────────────────────────────────
const GRADE_HEX: Record<string, string> = {
  '高风险': '#ef4444',
  '准备不足': '#f97316',
  '可尝试': '#eab308',
  '良好': '#3b82f6',
  '优势局': '#10b981',
}

interface CaptureCardProps {
  result: AssessmentResult
  radarData: { subject: string; score: number; fullMark: number }[]
}

function CaptureCard({ result, radarData }: CaptureCardProps) {
  const { successRate, grade, template, risks, actions } = result
  const gradeColor = GRADE_HEX[grade] ?? '#3b82f6'

  return (
    <div style={{ color: '#f1f5f9', width: '100%' }}>
      {/* Title bar */}
      <div style={{ textAlign: 'center', marginBottom: '36px' }}>
        <div style={{ fontSize: '13px', color: '#64748b', letterSpacing: '2px', marginBottom: '8px' }}>
          创业成功率评估报告
        </div>
        <div style={{ width: '40px', height: '2px', background: gradeColor, margin: '0 auto' }} />
      </div>

      {/* Score */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ fontSize: '80px', fontWeight: 900, color: '#f8fafc', lineHeight: 1 }}>
          {successRate}%
        </div>
        <div style={{ fontSize: '22px', fontWeight: 700, color: gradeColor, marginTop: '8px' }}>
          {grade}
        </div>
        <div style={{
          fontSize: '14px', color: '#94a3b8', marginTop: '12px',
          maxWidth: '500px', margin: '12px auto 0', lineHeight: 1.7,
        }}>
          {template.conclusion}
        </div>
      </div>

      {/* Radar */}
      <div style={{ background: '#1e293b', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
        <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '8px', fontWeight: 600 }}>
          六维能力雷达图
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <RadarChart data={radarData}>
            <PolarGrid stroke="#334155" />
            <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: '#94a3b8' }} />
            <Radar dataKey="score" stroke={gradeColor} fill={gradeColor} fillOpacity={0.25} strokeWidth={2} />
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Risks */}
      <div style={{ background: '#1e293b', borderRadius: '16px', padding: '20px', marginBottom: '20px' }}>
        <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px', fontWeight: 600 }}>
          TOP 3 风险提示
        </div>
        {risks.map((r, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}>
            <div style={{
              width: '20px', height: '20px', borderRadius: '50%',
              background: '#7f1d1d', color: '#fca5a5',
              fontSize: '11px', fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>{i + 1}</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6 }}>{r}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div style={{ background: '#1e293b', borderRadius: '16px', padding: '20px', marginBottom: '32px' }}>
        <div style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px', fontWeight: 600 }}>
          行动建议
        </div>
        {actions.slice(0, 3).map((a, i) => (
          <div key={i} style={{ display: 'flex', gap: '10px', marginBottom: '10px', alignItems: 'flex-start' }}>
            <div style={{
              width: '20px', height: '20px', borderRadius: '50%',
              background: '#1e3a5f', color: '#93c5fd',
              fontSize: '11px', fontWeight: 700,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>{i + 1}</div>
            <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.6 }}>{a}</div>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div style={{ textAlign: 'center', fontSize: '12px', color: '#475569' }}>
        创业成功率测评工具 · 结果基于你的答案确定性计算
      </div>
    </div>
  )
}
