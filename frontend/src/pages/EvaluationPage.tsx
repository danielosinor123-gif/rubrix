import { useState, useEffect } from 'react'
import { BarChart3, Loader2, Upload, Download } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

export default function EvaluationPage() {
  const [question, setQuestion] = useState('')
  const [referenceAnswer, setReferenceAnswer] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [selectedRubricId, setSelectedRubricId] = useState<number | undefined>(undefined)
  const [rubrics, setRubrics] = useState<Array<{ id: number; name: string }>>([])
  const [result, setResult] = useState<{
    scores: Record<string, { score: number; reason: string }>
    overall_score: number
    strengths: string[]
    weaknesses: string[]
    recommendations: string[]
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [evalId, setEvalId] = useState<number | null>(null)

  useEffect(() => { api.listRubrics().then(setRubrics).catch(() => {}) }, [])

  const handleEvaluate = async () => {
    if (!question.trim() || !aiAnswer.trim()) { toast.error('Question and AI answer are required'); return }
    setLoading(true)
    try {
      const res = await api.evaluate(question, referenceAnswer, aiAnswer, selectedRubricId)
      setResult({ scores: res.scores, overall_score: res.overall_score, strengths: res.strengths, weaknesses: res.weaknesses, recommendations: res.recommendations })
      setEvalId(res.id)
      toast.success('Evaluation complete')
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Evaluation failed') }
    finally { setLoading(false) }
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!question.trim()) { toast.error('Please enter a question first'); return }
    setLoading(true)
    try {
      const res = await api.evaluateFile(question, referenceAnswer, file, selectedRubricId)
      setResult({ scores: res.scores, overall_score: res.overall_score, strengths: res.strengths, weaknesses: res.weaknesses, recommendations: res.recommendations })
      setEvalId(res.id)
      setAiAnswer(res.extracted_text || '[File uploaded]')
      toast.success('File evaluated')
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'File evaluation failed') }
    finally { setLoading(false) }
  }

  const getScoreColor = (score: number) => score >= 4 ? 'text-emerald-400' : score >= 3 ? 'text-amber-400' : 'text-red-400'

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-400 flex items-center justify-center">
          <BarChart3 size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">AI Evaluator</h2>
          <p className="text-sm text-gray-400">Score AI responses consistently with detailed reasoning</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="card space-y-3">
            <label className="text-sm font-medium text-gray-300">Question / Task</label>
            <textarea className="textarea-field min-h-[80px]" placeholder="What is your question?" value={question} onChange={(e) => setQuestion(e.target.value)} />
            <label className="text-sm font-medium text-gray-300">Reference Answer (optional)</label>
            <textarea className="textarea-field min-h-[100px]" placeholder="The ideal/correct answer..." value={referenceAnswer} onChange={(e) => setReferenceAnswer(e.target.value)} />
            <label className="text-sm font-medium text-gray-300">AI Answer to Evaluate</label>
            <textarea className="textarea-field min-h-[150px]" placeholder="The AI response to evaluate..." value={aiAnswer} onChange={(e) => setAiAnswer(e.target.value)} />
            <div className="flex gap-2">
              <select className="input-field flex-1" value={selectedRubricId || ''} onChange={(e) => setSelectedRubricId(e.target.value ? Number(e.target.value) : undefined)}>
                <option value="">Select a rubric (optional)</option>
                {rubrics.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <label className="btn-secondary flex items-center gap-2 cursor-pointer">
                <Upload size={16} /> File
                <input type="file" accept=".txt,.pdf,.docx" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleEvaluate} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <BarChart3 size={16} />}
              {loading ? 'Evaluating...' : 'Evaluate'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {result ? (
            <>
              <div className="card text-center">
                <p className="text-sm text-gray-400 mb-1">Overall Score</p>
                <div className="text-5xl font-bold text-white mb-2">{result.overall_score.toFixed(1)}</div>
                <div className="text-xs text-gray-500">/ 5.0</div>
              </div>
              <div className="card space-y-3">
                <h3 className="text-sm font-medium text-gray-300">Criteria Scores</h3>
                {Object.entries(result.scores).map(([key, val]) => (
                  <div key={key} className="bg-gray-950 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white capitalize">{key.replace(/_/g, ' ')}</span>
                      <span className={`text-lg font-bold ${getScoreColor(val.score)}`}>{val.score}</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-1.5">
                      <div className={`h-1.5 rounded-full transition-all duration-500 ${val.score >= 4 ? 'bg-emerald-500' : val.score >= 3 ? 'bg-amber-500' : 'bg-red-500'}`} style={{ width: `${(val.score / 5) * 100}%` }} />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">{val.reason}</p>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="card">
                  <h3 className="text-sm font-medium text-emerald-400 mb-2">Strengths</h3>
                  <ul className="space-y-1">{result.strengths.map((s, i) => <li key={i} className="text-xs text-gray-400 flex items-start gap-1"><span className="text-emerald-400 mt-0.5">+</span> {s}</li>)}</ul>
                </div>
                <div className="card">
                  <h3 className="text-sm font-medium text-red-400 mb-2">Weaknesses</h3>
                  <ul className="space-y-1">{result.weaknesses.map((w, i) => <li key={i} className="text-xs text-gray-400 flex items-start gap-1"><span className="text-red-400 mt-0.5">-</span> {w}</li>)}</ul>
                </div>
              </div>
              <div className="card">
                <h3 className="text-sm font-medium text-indigo-400 mb-2">Recommendations</h3>
                <ul className="space-y-1">{result.recommendations.map((r, i) => <li key={i} className="text-xs text-gray-400 flex items-start gap-1"><span className="text-indigo-400 mt-0.5">*</span> {r}</li>)}</ul>
              </div>
              {evalId && (
                <div className="flex gap-2">
                  {['json', 'csv', 'pdf'].map((fmt) => (
                    <a key={fmt} href={api.exportEvaluation(evalId, fmt)} className="btn-secondary flex items-center gap-2 text-xs"><Download size={14} /> Export {fmt.toUpperCase()}</a>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="card min-h-[300px] flex items-center justify-center">
              <div className="text-center">
                <BarChart3 size={40} className="text-gray-700 mx-auto mb-3" />
                <p className="text-gray-600 text-sm">Submit an evaluation to see results</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
