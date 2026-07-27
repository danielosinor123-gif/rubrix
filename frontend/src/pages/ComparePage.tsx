import { useState, useEffect } from 'react'
import { GitCompare, Loader2, Trophy, Plus, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../services/api'
import type { EvaluationResult } from '../types'

export default function ComparePage() {
  const [question, setQuestion] = useState('')
  const [referenceAnswer, setReferenceAnswer] = useState('')
  const [responses, setResponses] = useState<Record<string, string>>({ 'GPT-4': '', 'Claude 3': '' })
  const [rubrics, setRubrics] = useState<Array<{ id: number; name: string }>>([])
  const [selectedRubricId, setSelectedRubricId] = useState<number | undefined>(undefined)
  const [result, setResult] = useState<{ results: Record<string, EvaluationResult>; winner: string; winner_reasons: string[]; ranking: string[] } | null>(null)
  const [loading, setLoading] = useState(false)
  const [newModelName, setNewModelName] = useState('')

  useEffect(() => { api.listRubrics().then(setRubrics).catch(() => {}) }, [])

  const addModel = () => {
    if (!newModelName.trim()) return
    if (responses[newModelName.trim()]) { toast.error('Model already exists'); return }
    setResponses({ ...responses, [newModelName.trim()]: '' })
    setNewModelName('')
  }

  const removeModel = (name: string) => { const u = { ...responses }; delete u[name]; setResponses(u) }
  const updateResponse = (name: string, value: string) => setResponses({ ...responses, [name]: value })

  const handleCompare = async () => {
    if (!question.trim()) { toast.error('Please enter a question'); return }
    const filled = Object.entries(responses).filter(([, v]) => v.trim())
    if (filled.length < 2) { toast.error('At least 2 model responses are required'); return }
    setLoading(true)
    try {
      const res = await api.compare(question, referenceAnswer, Object.fromEntries(filled), selectedRubricId)
      setResult(res)
      toast.success('Comparison complete')
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Comparison failed') }
    finally { setLoading(false) }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-600 to-rose-400 flex items-center justify-center"><GitCompare size={20} className="text-white" /></div>
        <div>
          <h2 className="text-xl font-bold text-white">Compare Models</h2>
          <p className="text-sm text-gray-400">Compare GPT, Claude, Gemini, Llama and more</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="card space-y-3">
            <label className="text-sm font-medium text-gray-300">Question / Task</label>
            <textarea className="textarea-field min-h-[80px]" placeholder="What question do you want to ask?" value={question} onChange={(e) => setQuestion(e.target.value)} />
            <label className="text-sm font-medium text-gray-300">Reference Answer (optional)</label>
            <textarea className="textarea-field min-h-[80px]" placeholder="The ideal answer..." value={referenceAnswer} onChange={(e) => setReferenceAnswer(e.target.value)} />
            <select className="input-field" value={selectedRubricId || ''} onChange={(e) => setSelectedRubricId(e.target.value ? Number(e.target.value) : undefined)}>
              <option value="">Select a rubric (optional)</option>
              {rubrics.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
            </select>
          </div>

          <div className="card space-y-3">
            <h3 className="text-sm font-medium text-gray-300">Model Responses</h3>
            {Object.entries(responses).map(([name, answer]) => (
              <div key={name} className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs text-gray-500">{name}</label>
                  <button onClick={() => removeModel(name)} className="text-red-400 hover:text-red-300"><Trash2 size={12} /></button>
                </div>
                <textarea className="textarea-field min-h-[80px] text-sm" placeholder={`${name}'s response...`} value={answer} onChange={(e) => updateResponse(name, e.target.value)} />
              </div>
            ))}
            <div className="flex gap-2">
              <input className="input-field text-sm flex-1" placeholder="Add model name..." value={newModelName} onChange={(e) => setNewModelName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addModel()} />
              <button className="btn-secondary" onClick={addModel}><Plus size={16} /></button>
            </div>
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleCompare} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <GitCompare size={16} />}
              {loading ? 'Comparing...' : 'Compare'}
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {result ? (
            <>
              <div className="card border-2 border-amber-500/30 text-center">
                <Trophy size={32} className="text-amber-400 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-white mb-1">Winner: {result.winner}</h3>
                <ul className="space-y-1">{result.winner_reasons.map((r, i) => <li key={i} className="text-xs text-gray-400">{r}</li>)}</ul>
              </div>
              <div className="card space-y-2">
                <h3 className="text-sm font-medium text-gray-300">Ranking</h3>
                {result.ranking.map((name, i) => (
                  <div key={name} className={`flex items-center justify-between p-2 rounded-lg ${i === 0 ? 'bg-amber-900/20 border border-amber-600/30' : 'bg-gray-950'}`}>
                    <div className="flex items-center gap-2">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${i === 0 ? 'bg-amber-500 text-black' : i === 1 ? 'bg-gray-600 text-white' : i === 2 ? 'bg-amber-800 text-white' : 'bg-gray-800 text-gray-400'}`}>{i + 1}</span>
                      <span className="text-sm text-white">{name}</span>
                    </div>
                    <span className="text-sm font-bold text-white">{result.results[name]?.overall_score.toFixed(1) || '-'}</span>
                  </div>
                ))}
              </div>
              {Object.entries(result.results).map(([name, evalResult]) => (
                <div key={name} className="card">
                  <h3 className="text-sm font-semibold text-white mb-2">{name} — {evalResult.overall_score.toFixed(1)}</h3>
                  <div className="space-y-1">
                    {Object.entries(evalResult.scores).map(([key, val]) => (
                      <div key={key} className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 capitalize">{key.replace(/_/g, ' ')}</span>
                        <span className="font-bold text-white">{val.score}/5</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="card min-h-[300px] flex items-center justify-center">
              <div className="text-center">
                <GitCompare size={40} className="text-gray-700 mx-auto mb-3" />
                <p className="text-gray-600 text-sm">Compare models to see results</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
