import { useState } from 'react'
import { questions } from '../data/questions'
import type { Answers } from '../types'

interface QuizPageProps {
  onFinish: (answers: Answers) => void
}

export function QuizPage({ onFinish }: QuizPageProps) {
  const [current, setCurrent] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [loading, setLoading] = useState(false)

  const q = questions[current]
  const total = questions.length
  const progress = ((current) / total) * 100
  const selected = answers[q.id]

  function handleSelect(value: number) {
    setAnswers(prev => ({ ...prev, [q.id]: value }))
  }

  function handleNext() {
    if (selected === undefined) return
    if (current === total - 1) {
      setLoading(true)
      setTimeout(() => {
        onFinish(answers)
      }, 1800)
      return
    }
    setCurrent(c => c + 1)
  }

  function handlePrev() {
    if (current > 0) setCurrent(c => c - 1)
  }

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-6"></div>
          <h2 className="text-xl font-semibold text-slate-800 mb-2">正在分析你的创业数据</h2>
          <p className="text-slate-500">综合 6 个维度 + 行业模型，生成专属报告...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      <div className="w-full max-w-2xl">
        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-slate-500">题目进度</span>
            <span className="text-sm font-semibold text-slate-700">{current + 1} / {total}</span>
          </div>
          <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Question card */}
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 md:p-8 mb-6">
          <div className="text-xs font-semibold text-blue-500 uppercase tracking-wider mb-3">
            第 {current + 1} 题
          </div>
          <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-2 leading-snug">
            {q.text}
          </h2>
          {q.note && (
            <p className="text-sm text-slate-400 mb-5">{q.note}</p>
          )}

          <div className="space-y-3 mt-6">
            {q.options.map(opt => (
              <button
                key={opt.value}
                onClick={() => handleSelect(opt.value)}
                className={`w-full text-left px-5 py-4 rounded-2xl border-2 transition-all text-base leading-snug
                  ${selected === opt.value
                    ? 'border-blue-500 bg-blue-50 text-blue-900 font-medium'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-3">
          {current > 0 && (
            <button
              onClick={handlePrev}
              className="flex-1 py-4 rounded-2xl border-2 border-slate-200 text-slate-600 font-semibold text-base hover:bg-slate-50 transition-colors"
            >
              上一题
            </button>
          )}
          <button
            onClick={handleNext}
            disabled={selected === undefined}
            className={`flex-1 py-4 rounded-2xl font-semibold text-base transition-colors
              ${selected !== undefined
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-200'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
              }`}
          >
            {current === total - 1 ? '查看结果' : '下一题'}
          </button>
        </div>
      </div>
    </div>
  )
}
