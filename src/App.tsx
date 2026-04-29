import { useState } from 'react'
import type { AppPage, Answers, AssessmentResult } from './types'
import { HomePage } from './components/HomePage'
import { QuizPage } from './components/QuizPage'
import { ResultPage } from './components/ResultPage'
import { calcResult } from './utils/scoring'

export default function App() {
  const [page, setPage] = useState<AppPage>('home')
  const [result, setResult] = useState<AssessmentResult | null>(null)

  function handleStart() {
    setPage('quiz')
  }

  function handleFinish(answers: Answers) {
    const r = calcResult(answers)
    setResult(r)
    setPage('result')
  }

  function handleRestart() {
    setResult(null)
    setPage('home')
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {page === 'home' && <HomePage onStart={handleStart} />}
      {page === 'quiz' && <QuizPage onFinish={handleFinish} />}
      {page === 'result' && result && (
        <ResultPage result={result} onRestart={handleRestart} />
      )}
    </div>
  )
}
