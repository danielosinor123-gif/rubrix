import { useState } from 'react'
import { CheckSquare, Copy, Check, Loader2, Shrink, Expand } from 'lucide-react'
import toast from 'react-hot-toast'
import { api } from '../services/api'

type Mode = 'validate' | 'schema' | 'format' | 'minify'

export default function JsonValidatorPage() {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState('')
  const [mode, setMode] = useState<Mode>('validate')
  const [loading, setLoading] = useState(false)
  const [validationResult, setValidationResult] = useState<{
    valid: boolean
    error?: string
    formatted?: string
    minified?: string
    parsed?: unknown
  } | null>(null)
  const [copied, setCopied] = useState(false)

  const handleAction = async () => {
    if (!input.trim()) {
      toast.error('Please enter JSON')
      return
    }
    setLoading(true)
    try {
      switch (mode) {
        case 'validate': {
          const res = await api.validateJson(input)
          setValidationResult(res)
          if (res.valid) toast.success('Valid JSON')
          else toast.error(res.error || 'Invalid JSON')
          break
        }
        case 'format': {
          const res = await api.formatJson(input)
          if (res.success) { setOutput(res.formatted || ''); toast.success('Formatted') }
          else toast.error(res.error || 'Format failed')
          break
        }
        case 'minify': {
          const res = await api.minifyJson(input)
          if (res.success) { setOutput(res.minified || ''); toast.success('Minified') }
          else toast.error(res.error || 'Minify failed')
          break
        }
        case 'schema': {
          const res = await api.generateSchema(input)
          if (res.success) { setOutput(JSON.stringify(res.schema, null, 2)); toast.success('Schema generated') }
          else toast.error(res.error || 'Schema generation failed')
          break
        }
      }
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Operation failed'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const modes: { id: Mode; label: string; icon: React.ReactNode }[] = [
    { id: 'validate', label: 'Validate', icon: <CheckSquare size={16} /> },
    { id: 'format', label: 'Format', icon: <Expand size={16} /> },
    { id: 'minify', label: 'Minify', icon: <Shrink size={16} /> },
    { id: 'schema', label: 'Schema', icon: <Loader2 size={16} /> },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-600 to-emerald-400 flex items-center justify-center">
          <CheckSquare size={20} className="text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">JSON Validator</h2>
          <p className="text-sm text-gray-400">Validate, format, minify, and generate schemas</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {modes.map((m) => (
          <button
            key={m.id}
            onClick={() => setMode(m.id)}
            className={`tab flex items-center gap-2 ${mode === m.id ? 'tab-active' : 'tab-inactive'}`}
          >
            {m.icon}
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card space-y-3">
          <label className="text-sm font-medium text-gray-300">Input JSON</label>
          <textarea
            className="textarea-field min-h-[250px] font-mono text-sm"
            placeholder='{"key": "value"}'
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={handleAction} disabled={loading}>
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {loading ? 'Processing...' : `${mode.charAt(0).toUpperCase() + mode.slice(1)}`}
          </button>
        </div>

        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-gray-300">
              {mode === 'validate' ? 'Result' : 'Output'}
            </label>
            {(output || validationResult) && (
              <button onClick={() => handleCopy(output || JSON.stringify(validationResult, null, 2))} className="text-gray-400 hover:text-white transition-colors">
                {copied ? <Check size={16} /> : <Copy size={16} />}
              </button>
            )}
          </div>

          {mode === 'validate' && validationResult && (
            <div className="space-y-3">
              <div className={`flex items-center gap-2 p-3 rounded-lg ${validationResult.valid ? 'bg-emerald-900/30 text-emerald-400' : 'bg-red-900/30 text-red-400'}`}>
                <div className={`w-2 h-2 rounded-full ${validationResult.valid ? 'bg-emerald-400' : 'bg-red-400'}`} />
                <span className="font-medium">{validationResult.valid ? 'Valid JSON' : 'Invalid JSON'}</span>
              </div>
              {validationResult.error && (
                <pre className="bg-gray-950 rounded-lg p-3 text-sm text-red-400 overflow-auto font-mono">{validationResult.error}</pre>
              )}
              {validationResult.valid && validationResult.formatted && (
                <>
                  <label className="text-xs text-gray-500">Formatted:</label>
                  <pre className="bg-gray-950 rounded-lg p-3 text-sm text-gray-300 overflow-auto font-mono">{validationResult.formatted}</pre>
                </>
              )}
            </div>
          )}

          {(mode !== 'validate' && output) && (
            <pre className="bg-gray-950 rounded-lg p-4 min-h-[250px] text-sm text-gray-300 overflow-auto whitespace-pre-wrap font-mono">{output}</pre>
          )}

          {!output && !validationResult && (
            <div className="bg-gray-950 rounded-lg p-4 min-h-[250px] flex items-center justify-center">
              <p className="text-gray-600 text-sm">Result will appear here...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
