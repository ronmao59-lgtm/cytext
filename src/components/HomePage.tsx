interface HomePageProps {
  onStart: () => void
}

export function HomePage({ onStart }: HomePageProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full text-center">
        <div className="inline-flex items-center gap-2 bg-blue-50 text-blue-700 text-sm font-medium px-4 py-1.5 rounded-full mb-8">
          <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
          创业决策辅助工具
        </div>

        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4 leading-tight">
          创业成功率测评
        </h1>
        <p className="text-xl text-slate-500 mb-6">
          创业前，先评估你和这个行业的匹配度
        </p>

        <p className="text-slate-600 mb-10 leading-relaxed max-w-lg mx-auto">
          通过 18 道专业问题，从六个维度评估你的创业准备度，
          结合行业数据给出客观的成功率分析和可执行建议。
        </p>

        <div className="grid grid-cols-3 gap-4 mb-10 max-w-md mx-auto">
          {[
            { label: '18 道题', desc: '专业评估' },
            { label: '6 个维度', desc: '全面分析' },
            { label: '3-5 分钟', desc: '快速完成' },
          ].map(item => (
            <div key={item.label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
              <div className="text-lg font-bold text-slate-900">{item.label}</div>
              <div className="text-sm text-slate-500">{item.desc}</div>
            </div>
          ))}
        </div>

        <button
          onClick={onStart}
          className="bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white text-lg font-semibold px-10 py-4 rounded-2xl transition-colors shadow-lg shadow-blue-200 w-full sm:w-auto"
        >
          开始测评
        </button>

        <p className="text-sm text-slate-400 mt-6">
          结果基于你的答案确定性计算，相同答案始终得到相同结果
        </p>
      </div>
    </div>
  )
}
