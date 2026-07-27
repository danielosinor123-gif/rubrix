import { useState, useEffect } from 'react'
import { Clock, BarChart3 } from 'lucide-react'
import { api } from '../services/api'

interface Props { onNavigate: (tab: string) => void }

export default function HistoryPage({ onNavigate }: Props) {
  const [evaluations, setEvaluations] = useState<Array<{ id: number; question: string; overall_score: number; created_at: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadHistory() }, [])

  const loadHistory = async () => {
    setLoading(true)
    try { setEvaluations(await api.getEvaluationHistory()) }
    catch { /* silent */ }
    finally { setLoading(false) }
  }

  const getScoreColor = (score: number) => score >= 4 ? 'text-emerald-400' : score >= 3 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-gray-600 to-gray-400 flex items-center justify-center"><Clock size={20} className="text-white" /></div>
        <div>
          <h2 className="text-xl font-bold text-white">History</h2>
          <p className="text-sm text-gray-400">Past evaluations and operations</p>
        </div>
      </div>
      <div className="card">
        <h3 className="text-sm font-medium text-gray-300 mb-3">Recent Evaluations</h3>
        {loading ? (
          <div className="text-center py-8"><div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" /></div>
        ) : evaluations.length === 0 ? (
          <div className="text-center py-8">
            <BarChart3 size={32} className="text-gray-700 mx-auto mb-2" />
            <p className="text-gray-600 text-sm">No evaluations yet</p>
            <button onClick={() => onNavigate('evaluation')} className="text-indigo-400 text-sm mt-2 hover:underline">Go to Evaluation</button>
          </div>
        ) : (
          <div className="space-y-2">
            {evaluations.map((ev) => (
              <div key={ev.id} className="bg-gray-950 rounded-lg p-3 flex items-center justify-between group hover:border hover:border-gray-800 cursor-pointer" onClick={() => onNavigate('evaluation')}>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-white truncate">{ev.question}</p>
                  <p className="text-xs text-gray-500">{new Date(ev.created_at).toLocaleString()}</p>
                </div>
                <span className={`text-lg font-bold ${getScoreColor(ev.overall_score)}`}>{ev.overall_score.toFixed(1)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
