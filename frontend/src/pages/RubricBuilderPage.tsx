import { useState, useEffect } from 'react'
import { ClipboardList, Loader2, Save, Trash2, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../services/api'
import type { Criterion } from '../types'

export default function RubricBuilderPage() {
  const [taskDescription, setTaskDescription] = useState('')
  const [rubricName, setRubricName] = useState('')
  const [criteria, setCriteria] = useState<Criterion[]>([])
  const [loading, setLoading] = useState(false)
  const [savedRubrics, setSavedRubrics] = useState<Array<{ id: number; name: string; task_description: string; created_at: string }>>([])

  useEffect(() => { loadRubrics() }, [])

  const loadRubrics = async () => {
    try { setSavedRubrics(await api.listRubrics()) }
    catch { /* silent */ }
  }

  const handleGenerate = async () => {
    if (!taskDescription.trim()) { toast.error('Please enter a task description'); return }
    setLoading(true)
    try {
      const res = await api.generateRubric(taskDescription, rubricName || 'Untitled Rubric')
      setCriteria(res.criteria)
      setRubricName(res.name)
      toast.success('Rubric generated')
      await loadRubrics()
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Generation failed')
    } finally { setLoading(false) }
  }

  const handleSave = async () => {
    if (criteria.length === 0) { toast.error('No criteria to save'); return }
    const weightSum = criteria.reduce((s, c) => s + c.weight, 0)
    if (Math.abs(weightSum - 100) > 1) { toast.error(`Weights sum to ${weightSum}, must be 100`); return }
    try {
      await api.saveRubric(rubricName || 'Untitled Rubric', taskDescription, { criteria })
      toast.success('Rubric saved')
      await loadRubrics()
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Save failed') }
  }

  const handleDelete = async (id: number) => {
    try { await api.deleteRubric(id); toast.success('Deleted'); await loadRubrics() }
    catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Delete failed') }
  }

  const updateCriterion = (index: number, field: keyof Criterion, value: string | number) => {
    const updated = [...criteria]
    ;(updated[index] as Record<string, unknown>)[field] = value
    setCriteria(updated)
  }

  const addCriterion = () => setCriteria([...criteria, { name: '', weight: 0, description: '', levels: [1, 2, 3, 4, 5] }])
  const removeCriterion = (index: number) => setCriteria(criteria.filter((_, i) => i !== index))

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-purple-400 flex items-center justify-center">
          <ClipboardList size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Rubric Builder</h2>
          <p className="text-sm text-gray-400">Generate professional evaluation rubrics</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="space-y-4">
          <div className="card space-y-3">
            <label className="text-sm font-medium text-gray-300">Task Description</label>
            <textarea className="textarea-field min-h-[120px]" placeholder="e.g. Evaluate an essay about climate change..." value={taskDescription} onChange={(e) => setTaskDescription(e.target.value)} />
            <input className="input-field" placeholder="Rubric name (optional)" value={rubricName} onChange={(e) => setRubricName(e.target.value)} />
            <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleGenerate} disabled={loading}>
              {loading ? <Loader2 size={16} className="animate-spin" /> : <ClipboardList size={16} />}
              {loading ? 'Generating...' : 'Generate Rubric'}
            </button>
          </div>

          {criteria.length > 0 && (
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-300">Criteria</h3>
                <button onClick={addCriterion} className="text-indigo-400 hover:text-indigo-300 text-sm flex items-center gap-1"><Plus size={14} /> Add</button>
              </div>
              {criteria.map((c, i) => (
                <div key={i} className="bg-gray-950 rounded-lg p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <input className="input-field text-sm flex-1 mr-2" value={c.name} onChange={(e) => updateCriterion(i, 'name', e.target.value)} placeholder="Criterion name" />
                    <button onClick={() => removeCriterion(i)} className="text-red-400 hover:text-red-300 p-1"><Trash2 size={14} /></button>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">Weight:</span>
                    <input type="number" className="input-field text-sm w-20" value={c.weight} onChange={(e) => updateCriterion(i, 'weight', Number(e.target.value))} min={0} max={100} />
                    <span className="text-xs text-gray-500">%</span>
                  </div>
                  <input className="input-field text-sm" value={c.description || ''} onChange={(e) => updateCriterion(i, 'description', e.target.value)} placeholder="Description (optional)" />
                </div>
              ))}
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-400">Total weight:</span>
                <span className={`font-bold ${Math.abs(criteria.reduce((s, c) => s + c.weight, 0) - 100) < 1 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {criteria.reduce((s, c) => s + c.weight, 0)}%
                </span>
              </div>
              <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleSave}><Save size={16} /> Save Rubric</button>
            </div>
          )}
        </div>

        <div className="card space-y-3">
          <h3 className="text-sm font-medium text-gray-300">Saved Rubrics</h3>
          {savedRubrics.length === 0 ? (
            <div className="bg-gray-950 rounded-lg p-8 text-center"><p className="text-gray-600 text-sm">No rubrics saved yet</p></div>
          ) : (
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {savedRubrics.map((r) => (
                <div key={r.id} className="bg-gray-950 rounded-lg p-3 flex items-center justify-between group hover:border hover:border-gray-800 cursor-pointer"
                  onClick={async () => {
                    try { const rubric = await api.getRubric(r.id); setRubricName(rubric.name); setTaskDescription(rubric.task_description); setCriteria(rubric.criteria); toast.success('Rubric loaded') }
                    catch { toast.error('Failed to load rubric') }
                  }}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-white truncate">{r.name}</p>
                    <p className="text-xs text-gray-500 truncate">{r.task_description}</p>
                  </div>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id) }} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all p-1"><Trash2 size={14} /></button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
